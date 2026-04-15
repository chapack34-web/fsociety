from datetime import datetime, timezone
from pathlib import Path
import json
import os
from typing import Literal

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI(
    title="Fsociety API",
    description="API educativa de ciberseguridad con controles legales y eticos.",
    version="0.1.0",
)

_cors_raw = os.environ.get(
    "FSOCIETY_CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
)
_cors_origins = [o.strip() for o in _cors_raw.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)
AUDIT_FILE = DATA_DIR / "audit_log.jsonl"
CONSENT_FILE = DATA_DIR / "consents.json"


class ConsentRequest(BaseModel):
    user_id: str = Field(min_length=3, max_length=64)
    accepted: bool
    reason: str = Field(
        default="Uso educativo en entorno aislado o autorizado.",
        min_length=10,
        max_length=300,
    )


class TrafficAnalyzeRequest(BaseModel):
    user_id: str = Field(min_length=3, max_length=64)
    target: str = Field(min_length=3, max_length=128)
    protocol: Literal["dns", "http", "tls", "icmp"]
    packet_rate: int = Field(ge=1, le=250000)
    avg_packet_size: int = Field(ge=64, le=9000)


class ReportRequest(BaseModel):
    user_id: str = Field(min_length=3, max_length=64)
    title: str = Field(min_length=5, max_length=120)
    report_type: Literal["traffic", "intel", "forensics", "compliance"]
    findings: list[str] = Field(default_factory=list, max_length=200)


class LabScenarioRequest(BaseModel):
    user_id: str = Field(min_length=3, max_length=64)
    scenario_id: Literal["phishing-sim", "lateral-movement-sim", "ioc-hunt-sim"]
    target: str = Field(min_length=3, max_length=128)


AUDIT_LOG: list[dict] = []
CONSENT_REGISTRY: set[str] = set()
AUTHORIZED_TARGETS = {
    "lab.local",
    "10.10.10.10",
    "sandbox-segment-a",
}
THREAT_INTEL = [
    {"ioc": "8.8.8.8", "type": "ip", "confidence": "medium", "source": "training-feed"},
    {
        "ioc": "44d88612fea8a8f36de82e1278abb02f",
        "type": "md5",
        "confidence": "high",
        "source": "malware-training-set",
    },
    {"ioc": "suspicious-login-pattern", "type": "behavior", "confidence": "medium", "source": "soc-lab"},
]
FORENSIC_ARTIFACTS = [
    {"name": "browser-history", "status": "available"},
    {"name": "event-logs", "status": "available"},
    {"name": "process-tree-snapshot", "status": "available"},
]


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def audit(action: str, user_id: str, details: dict, source_ip: str) -> None:
    entry = {
        "timestamp": utc_now(),
        "action": action,
        "user_id": user_id,
        "source_ip": source_ip,
        "details": details,
    }
    AUDIT_LOG.append(entry)
    with AUDIT_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=True) + "\n")


def _load_persisted_consents() -> set[str]:
    if not CONSENT_FILE.exists():
        return set()
    with CONSENT_FILE.open("r", encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        return set()
    return set([x for x in data if isinstance(x, str)])


def _persist_consents() -> None:
    with CONSENT_FILE.open("w", encoding="utf-8") as f:
        json.dump(sorted(list(CONSENT_REGISTRY)), f, ensure_ascii=True, indent=2)


CONSENT_REGISTRY = _load_persisted_consents()


@app.middleware("http")
async def legal_banner_header(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Fsociety-Legal"] = (
        "Solo uso educativo y etico en sistemas autorizados"
    )
    return response


@app.get("/health")
def health():
    return {
        "status": "ok",
        "platform": "Fsociety",
        "created_by": "Mateo Romero",
        "mode": "educational-defense",
    }


@app.post("/legal/consent")
def register_consent(payload: ConsentRequest, x_forwarded_for: str | None = Header(default=None)):
    if not payload.accepted:
        raise HTTPException(
            status_code=400,
            detail="Debes aceptar los terminos legales para usar modulos sensibles.",
        )

    source_ip = x_forwarded_for or "unknown"
    CONSENT_REGISTRY.add(payload.user_id)
    _persist_consents()
    audit(
        action="legal_consent_accepted",
        user_id=payload.user_id,
        details={"reason": payload.reason},
        source_ip=source_ip,
    )
    return {"message": "Consentimiento registrado.", "user_id": payload.user_id}


@app.get("/targets")
def get_authorized_targets():
    return {
        "authorized_targets": sorted(list(AUTHORIZED_TARGETS)),
        "note": "Solo estos objetivos pueden usarse en simulaciones del MVP.",
    }


@app.get("/dashboard/overview")
def dashboard_overview():
    return {
        "apps": 12,
        "active_alerts": 4,
        "active_labs": 3,
        "threat_iocs": len(THREAT_INTEL),
        "last_update": utc_now(),
    }


@app.post("/traffic/analyze")
def analyze_traffic(
    payload: TrafficAnalyzeRequest, x_forwarded_for: str | None = Header(default=None)
):
    source_ip = x_forwarded_for or "unknown"

    if payload.user_id not in CONSENT_REGISTRY:
        raise HTTPException(
            status_code=403,
            detail="Usuario sin consentimiento legal registrado.",
        )
    if payload.target not in AUTHORIZED_TARGETS:
        raise HTTPException(
            status_code=403,
            detail="Objetivo no autorizado por la politica legal del laboratorio.",
        )

    baseline_rate = 1200
    baseline_size = 600
    anomaly_score = (
        abs(payload.packet_rate - baseline_rate) / baseline_rate
        + abs(payload.avg_packet_size - baseline_size) / baseline_size
    ) / 2

    severity = "low"
    if anomaly_score > 1.2:
        severity = "high"
    elif anomaly_score > 0.45:
        severity = "medium"

    result = {
        "target": payload.target,
        "protocol": payload.protocol,
        "anomaly_score": round(anomaly_score, 4),
        "severity": severity,
        "explanation": (
            "Comparacion educativa contra baseline simulado. "
            "No se ejecutan acciones ofensivas."
        ),
        "timestamp": utc_now(),
    }

    audit(
        action="traffic_analyze_simulated",
        user_id=payload.user_id,
        details=result,
        source_ip=source_ip,
    )
    return result


@app.get("/intel/iocs")
def list_iocs():
    return {"items": THREAT_INTEL, "count": len(THREAT_INTEL)}


@app.get("/intel/attack-chain")
def attack_chain():
    return {
        "chain": [
            {"phase": "Initial Access", "event": "Credential harvesting simulation"},
            {"phase": "Execution", "event": "Suspicious process tree replay"},
            {"phase": "Persistence", "event": "Registry autorun artifact"},
            {"phase": "Exfiltration", "event": "Anomalous outbound DNS volume"},
        ],
        "mode": "educational-replay",
    }


@app.get("/forensics/artifacts")
def list_artifacts():
    return {"items": FORENSIC_ARTIFACTS, "timeline_ready": True}


@app.get("/forensics/timeline")
def forensics_timeline():
    return {
        "events": [
            {"time": "2026-04-10T10:00:00Z", "event": "User login from lab workstation"},
            {"time": "2026-04-10T10:08:00Z", "event": "Unexpected script execution alert"},
            {"time": "2026-04-10T10:15:00Z", "event": "SOC containment playbook triggered"},
        ]
    }


@app.post("/labs/run")
def run_lab(payload: LabScenarioRequest, x_forwarded_for: str | None = Header(default=None)):
    source_ip = x_forwarded_for or "unknown"
    if payload.user_id not in CONSENT_REGISTRY:
        raise HTTPException(status_code=403, detail="Consentimiento legal requerido.")
    if payload.target not in AUTHORIZED_TARGETS:
        raise HTTPException(status_code=403, detail="Objetivo no autorizado.")
    response = {
        "scenario_id": payload.scenario_id,
        "target": payload.target,
        "status": "started",
        "isolation": "strict-lab-network",
        "timestamp": utc_now(),
    }
    audit("lab_scenario_started", payload.user_id, response, source_ip)
    return response


@app.post("/reports/generate")
def generate_report(payload: ReportRequest, x_forwarded_for: str | None = Header(default=None)):
    source_ip = x_forwarded_for or "unknown"
    if payload.user_id not in CONSENT_REGISTRY:
        raise HTTPException(status_code=403, detail="Consentimiento legal requerido.")

    report = {
        "title": payload.title,
        "report_type": payload.report_type,
        "findings_count": len(payload.findings),
        "recommendations": [
            "Aplicar segmentacion por zonas de confianza.",
            "Fortalecer monitoreo continuo y retencion de logs.",
            "Actualizar hardening en servicios expuestos del laboratorio.",
        ],
        "generated_at": utc_now(),
    }
    audit("report_generated", payload.user_id, report, source_ip)
    return report


@app.get("/audit/logs")
def get_audit_logs(limit: int = 100):
    if limit < 1 or limit > 1000:
        raise HTTPException(status_code=400, detail="El limite debe estar entre 1 y 1000.")
    return {"count": min(limit, len(AUDIT_LOG)), "items": AUDIT_LOG[-limit:]}


@app.get("/catalog/modules")
def catalog_modules():
    return {
        "platform": "Fsociety",
        "created_by": "Mateo Romero",
        "modules": [
            {"id": "web-os", "name": "Web OS defensivo", "layer": "presentation"},
            {"id": "traffic-ml", "name": "Analisis de trafico simulado", "layer": "analytics"},
            {"id": "threat-intel", "name": "Centro de inteligencia defensiva", "layer": "intel"},
            {"id": "forensics", "name": "Forense y timeline", "layer": "dfir"},
            {"id": "labs", "name": "Laboratorios eticos aislados", "layer": "training"},
            {"id": "reports", "name": "Informes y cumplimiento", "layer": "governance"},
            {"id": "audit", "name": "Auditoria inmutable", "layer": "compliance"},
        ],
    }

