"use client";

import dynamic from "next/dynamic";
import { CSSProperties, useEffect, useMemo, useState } from "react";

const VisionLab = dynamic(
  () => import("./VisionLab").then((m) => ({ default: m.VisionLab })),
  { ssr: false, loading: () => <p style={{ color: "#8ab4ff" }}>Cargando Vision Lab...</p> }
);

type AnalyzeResult = {
  target: string;
  protocol: string;
  anomaly_score: number;
  severity: string;
  explanation: string;
  timestamp: string;
};

const API_BASE =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://localhost:8000";
const nodes = [
  { id: "SOC", x: 20, y: 140, type: "SOC" },
  { id: "Firewall", x: 220, y: 140, type: "Defense" },
  { id: "WebSrv", x: 430, y: 60, type: "Server" },
  { id: "DB", x: 430, y: 225, type: "Database" },
  { id: "Sandbox", x: 620, y: 140, type: "Lab" }
];

type DesktopAppId =
  | "topology"
  | "traffic"
  | "intel"
  | "forensics"
  | "labs"
  | "reports"
  | "audit"
  | "offline-search"
  | "controls"
  | "vision-lab";

type DesktopApp = {
  id: DesktopAppId;
  title: string;
  icon: string;
  description: string;
  tags: string[];
};

type IOC = { ioc: string; type: string; confidence: string; source: string };
type AttackChain = { phase: string; event: string };
type TimelineEvent = { time: string; event: string };

const apps: DesktopApp[] = [
  {
    id: "topology",
    title: "Network Topology 3D",
    icon: "🌐",
    description: "Visualizacion educativa de arquitectura de red y flujos.",
    tags: ["dashboard", "network", "visual"]
  },
  {
    id: "traffic",
    title: "Traffic Analyzer",
    icon: "📡",
    description: "Analisis simulado de trafico con score de anomalia.",
    tags: ["pcap", "protocols", "ml"]
  },
  {
    id: "intel",
    title: "Threat Intel Center",
    icon: "🧠",
    description: "Base IOC, correlacion y cadena de ataque ATT&CK.",
    tags: ["ioc", "ttp", "mitre"]
  },
  {
    id: "forensics",
    title: "Digital Forensics",
    icon: "🕵️",
    description: "Artefactos y timeline para reconstruccion de eventos.",
    tags: ["dfir", "timeline", "evidence"]
  },
  {
    id: "labs",
    title: "Ethical Labs",
    icon: "🧪",
    description: "Escenarios controlados para entrenamiento defensivo.",
    tags: ["lab", "training", "incident-response"]
  },
  {
    id: "reports",
    title: "Report Generator",
    icon: "📄",
    description: "Informes tecnicos con recomendaciones de mitigacion.",
    tags: ["report", "pdf", "compliance"]
  },
  {
    id: "audit",
    title: "Audit Vault",
    icon: "🧾",
    description: "Registro completo de actividades del laboratorio.",
    tags: ["logs", "compliance", "traceability"]
  },
  {
    id: "offline-search",
    title: "Offline Search",
    icon: "🔎",
    description: "Buscador local sin internet para docs y conocimiento.",
    tags: ["offline", "search", "knowledge"]
  },
  {
    id: "controls",
    title: "Legal Controls",
    icon: "🛡️",
    description: "Consentimiento, objetivos autorizados y politicas eticas.",
    tags: ["legal", "policy", "ethics"]
  },
  {
    id: "vision-lab",
    title: "Vision Lab (IA local)",
    icon: "📷",
    description:
      "Camara + deteccion de objetos en el navegador (personas, vehiculos, etc.). Procesamiento local.",
    tags: ["camera", "tfjs", "cv", "privacy"]
  }
];
const links = [
  { from: "SOC", to: "Firewall" },
  { from: "Firewall", to: "WebSrv" },
  { from: "Firewall", to: "DB" },
  { from: "WebSrv", to: "Sandbox" },
  { from: "DB", to: "Sandbox" }
];

export default function HomePage() {
  const [clock, setClock] = useState<string>("");
  const [userId, setUserId] = useState("mateo-analyst");
  const [consent, setConsent] = useState(false);
  const [desktopOpened, setDesktopOpened] = useState<DesktopAppId[]>(["controls", "topology"]);
  const [activeApp, setActiveApp] = useState<DesktopAppId>("controls");
  const [search, setSearch] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [overview, setOverview] = useState<Record<string, string | number> | null>(null);
  const [target, setTarget] = useState("lab.local");
  const [protocol, setProtocol] = useState("http");
  const [packetRate, setPacketRate] = useState(1500);
  const [avgSize, setAvgSize] = useState(700);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [iocs, setIocs] = useState<IOC[]>([]);
  const [attackChain, setAttackChain] = useState<AttackChain[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [auditLogs, setAuditLogs] = useState<Record<string, unknown>[]>([]);
  const [reportType, setReportType] = useState("traffic");
  const [reportTitle, setReportTitle] = useState("Reporte defensivo Fsociety");
  const [reportOutput, setReportOutput] = useState("");
  const [offlineQuery, setOfflineQuery] = useState("");
  const [offlineHits, setOfflineHits] = useState<string[]>([]);

  const knowledgeBase = useMemo(
    () => [
      "ATTACK chain phases: Initial Access, Execution, Persistence, Exfiltration",
      "Regla: nunca ejecutar sobre objetivos fuera de allowlist",
      "Playbook IR: detectar -> contener -> erradicar -> recuperar -> lecciones",
      "Forense: conservar evidencia con hash y cadena de custodia",
      "Traffic anomaly: comparar baseline por segmento y protocolo",
      "Hardening: minimo privilegio y segmentacion por zonas"
    ],
    []
  );

  const linkPaths = useMemo(() => {
    const map = new Map(nodes.map((n) => [n.id, n]));
    return links
      .map((l) => {
        const from = map.get(l.from);
        const to = map.get(l.to);
        if (!from || !to) return null;
        return `M ${from.x + 80} ${from.y + 25} L ${to.x} ${to.y + 25}`;
      })
      .filter(Boolean) as string[];
  }, []);

  const filteredApps = useMemo(() => {
    if (!search.trim()) return apps;
    const q = search.toLowerCase();
    return apps.filter(
      (app) =>
        app.title.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [search]);

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date().toLocaleTimeString("es-ES"));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    void loadOverview();
    void loadIntel();
    void loadForensics();
    void loadAudit();
  }, []);

  function playUiTone() {
    if (!soundEnabled || typeof window === "undefined") return;
    const AnyWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext || AnyWindow.webkitAudioContext;
    if (!Ctor) return;
    const audioContext = new Ctor();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 520;
    gain.gain.value = 0.02;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.08);
  }

  async function loadOverview() {
    const r = await fetch(`${API_BASE}/dashboard/overview`).catch(() => null);
    if (!r || !r.ok) return;
    setOverview(await r.json());
  }

  async function loadIntel() {
    const [riocs, rchain] = await Promise.all([
      fetch(`${API_BASE}/intel/iocs`).catch(() => null),
      fetch(`${API_BASE}/intel/attack-chain`).catch(() => null)
    ]);
    if (riocs && riocs.ok) {
      const data = await riocs.json();
      setIocs(data.items || []);
    }
    if (rchain && rchain.ok) {
      const data = await rchain.json();
      setAttackChain(data.chain || []);
    }
  }

  async function loadForensics() {
    const r = await fetch(`${API_BASE}/forensics/timeline`).catch(() => null);
    if (!r || !r.ok) return;
    const data = await r.json();
    setTimeline(data.events || []);
  }

  async function loadAudit() {
    const r = await fetch(`${API_BASE}/audit/logs?limit=25`).catch(() => null);
    if (!r || !r.ok) return;
    const data = await r.json();
    setAuditLogs(data.items || []);
  }

  function openApp(id: DesktopAppId) {
    if (!desktopOpened.includes(id)) {
      setDesktopOpened((prev) => [...prev, id]);
    }
    setActiveApp(id);
    playUiTone();
  }

  function closeApp(id: DesktopAppId) {
    setDesktopOpened((prev) => prev.filter((appId) => appId !== id));
    if (activeApp === id) {
      setActiveApp(desktopOpened.filter((appId) => appId !== id)[0] || "controls");
    }
  }

  async function registerConsent() {
    setMessage("");
    const r = await fetch(`${API_BASE}/legal/consent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        accepted: true,
        reason: "Entrenamiento defensivo en laboratorio aislado."
      })
    });
    if (!r.ok) {
      setMessage("No se pudo registrar el consentimiento.");
      return;
    }
    setConsent(true);
    setMessage("Consentimiento legal registrado.");
    playUiTone();
    await loadAudit();
  }

  async function analyzeTraffic() {
    setLoading(true);
    setMessage("");
    setResult(null);
    try {
      const r = await fetch(`${API_BASE}/traffic/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          target,
          protocol,
          packet_rate: Number(packetRate),
          avg_packet_size: Number(avgSize)
        })
      });

      if (!r.ok) {
        const data = await r.json().catch(() => ({ detail: "Error no identificado." }));
        setMessage(data.detail || "Fallo en analisis.");
      } else {
        const data = (await r.json()) as AnalyzeResult;
        setResult(data);
        playUiTone();
        await loadAudit();
      }
    } finally {
      setLoading(false);
    }
  }

  async function runLabScenario(scenarioId: "phishing-sim" | "lateral-movement-sim" | "ioc-hunt-sim") {
    setMessage("");
    const r = await fetch(`${API_BASE}/labs/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, target, scenario_id: scenarioId })
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({ detail: "Error en laboratorio." }));
      setMessage(data.detail);
      return;
    }
    const data = await r.json();
    setMessage(`Lab iniciado: ${data.scenario_id} en ${data.target}`);
    playUiTone();
    await loadAudit();
  }

  async function generateReport() {
    const r = await fetch(`${API_BASE}/reports/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        title: reportTitle,
        report_type: reportType,
        findings: [
          "Anomalia detectada por desviacion de baseline",
          "Escenario educativo ejecutado en segmento aislado"
        ]
      })
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({ detail: "Error al generar reporte." }));
      setMessage(data.detail);
      return;
    }
    const data = await r.json();
    setReportOutput(
      `Reporte: ${data.title} | Tipo: ${data.report_type} | Hallazgos: ${data.findings_count}`
    );
    playUiTone();
    await loadAudit();
  }

  function runOfflineSearch() {
    const q = offlineQuery.toLowerCase().trim();
    if (!q) {
      setOfflineHits([]);
      return;
    }
    setOfflineHits(knowledgeBase.filter((item) => item.toLowerCase().includes(q)));
    playUiTone();
  }

  function appWindowStyle(id: DesktopAppId): CSSProperties {
    const zIndex = 10 + desktopOpened.indexOf(id);
    return {
      border: activeApp === id ? "1px solid #8ea0fb" : "1px solid #2a3f88",
      borderRadius: 12,
      background: "rgba(8, 13, 28, 0.92)",
      boxShadow: activeApp === id ? "0 0 18px rgba(108, 137, 255, 0.55)" : "0 0 12px rgba(0,0,0,0.4)",
      zIndex,
      overflow: "hidden"
    };
  }

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        style={{
          padding: "10px 14px",
          borderBottom: "1px solid #2a3f88",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(3, 9, 26, 0.82)",
          backdropFilter: "blur(6px)"
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <strong>Fsociety OS</strong>
          <span style={{ color: "#9db1ff" }}>creado por: Mateo Romero</span>
          {overview && (
            <span style={{ color: "#88f1b8" }}>
              Alerts: {overview.active_alerts} | Labs: {overview.active_labs}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Buscar apps..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "7px 10px",
              borderRadius: 8,
              border: "1px solid #3b52aa",
              background: "#101b3b",
              color: "#fff",
              width: 220
            }}
          />
          <button onClick={() => setSoundEnabled((v) => !v)} style={{ borderRadius: 8, border: "1px solid #3b52aa", background: "#101b3b", color: "#d6e0ff", padding: "7px 10px" }}>
            {soundEnabled ? "Sonido ON" : "Sonido OFF"}
          </button>
          <span style={{ padding: "8px 6px", color: "#9ab0f2" }}>{clock}</span>
        </div>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 12, padding: 12, flex: 1 }}>
        <aside style={{ border: "1px solid #284192", borderRadius: 12, background: "rgba(4,10,24,0.85)", padding: 12 }}>
          <h3 style={{ marginTop: 0 }}>Launcher</h3>
          <div style={{ display: "grid", gap: 8 }}>
            {filteredApps.map((app) => (
              <button
                key={app.id}
                onClick={() => openApp(app.id)}
                style={{
                  textAlign: "left",
                  borderRadius: 10,
                  border: "1px solid #3553b0",
                  background: "linear-gradient(100deg, #111e44 0%, #0b1636 100%)",
                  color: "#e6ecff",
                  padding: "10px 12px",
                  cursor: "pointer"
                }}
              >
                <div>
                  <strong>{app.icon} {app.title}</strong>
                </div>
                <small style={{ color: "#a9b8ef" }}>{app.description}</small>
              </button>
            ))}
          </div>
        </aside>

        <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
          {desktopOpened.map((appId) => {
            const app = apps.find((a) => a.id === appId);
            if (!app) return null;
            return (
              <section key={app.id} style={appWindowStyle(app.id)} onClick={() => setActiveApp(app.id)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderBottom: "1px solid #2b428d", background: "rgba(19,32,76,0.8)" }}>
                  <strong>{app.icon} {app.title}</strong>
                  <button onClick={() => closeApp(app.id)} style={{ border: "1px solid #3f5dbc", borderRadius: 6, background: "#112053", color: "#dce5ff", cursor: "pointer" }}>
                    cerrar
                  </button>
                </div>
                <div style={{ padding: 12, animation: "fade .25s ease-in" }}>
                  {app.id === "controls" && (
                    <div style={{ display: "grid", gap: 10 }}>
                      <strong>Aviso legal obligatorio</strong>
                      <p style={{ margin: 0, color: "#c6d4ff" }}>
                        Uso exclusivo educativo y etico en entornos aislados o activos con autorizacion explicita.
                      </p>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                        <input value={userId} onChange={(e) => setUserId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }} />
                        <button onClick={registerConsent} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#173086", color: "#fff", cursor: "pointer" }}>
                          Registrar consentimiento
                        </button>
                        <span style={{ color: consent ? "#83f0a9" : "#ffcf87" }}>
                          {consent ? "Consentimiento activo" : "Consentimiento pendiente"}
                        </span>
                      </div>
                      <div style={{ color: "#9fb4ff" }}>
                        Objetivos autorizados: <code>lab.local</code>, <code>10.10.10.10</code>, <code>sandbox-segment-a</code>
                      </div>
                    </div>
                  )}

                  {app.id === "topology" && (
                    <div>
                      <h4 style={{ marginTop: 0 }}>Topologia educativa de red</h4>
                      <svg width="100%" height="290" viewBox="0 0 740 310" style={{ background: "#060d21", borderRadius: 10 }}>
                        {linkPaths.map((p, i) => (
                          <path key={i} d={p} stroke="#5d71c9" strokeWidth={2} fill="none" />
                        ))}
                        {nodes.map((n) => (
                          <g key={n.id}>
                            <rect x={n.x} y={n.y} width={80} height={50} rx={8} fill="#1e2f63" stroke="#8fa6ff" />
                            <text x={n.x + 40} y={n.y + 22} textAnchor="middle" fontSize="12" fill="#fff">{n.id}</text>
                            <text x={n.x + 40} y={n.y + 38} textAnchor="middle" fontSize="10" fill="#c8d3ff">{n.type}</text>
                          </g>
                        ))}
                      </svg>
                    </div>
                  )}

                  {app.id === "traffic" && (
                    <div style={{ display: "grid", gap: 10 }}>
                      <h4 style={{ margin: 0 }}>Analisis de trafico simulado</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 8 }}>
                        <label>
                          Objetivo
                          <select value={target} onChange={(e) => setTarget(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }}>
                            <option value="lab.local">lab.local</option>
                            <option value="10.10.10.10">10.10.10.10</option>
                            <option value="sandbox-segment-a">sandbox-segment-a</option>
                          </select>
                        </label>
                        <label>
                          Protocolo
                          <select value={protocol} onChange={(e) => setProtocol(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }}>
                            <option value="dns">DNS</option>
                            <option value="http">HTTP</option>
                            <option value="tls">TLS</option>
                            <option value="icmp">ICMP</option>
                          </select>
                        </label>
                        <label>
                          Rate
                          <input type="number" value={packetRate} onChange={(e) => setPacketRate(Number(e.target.value))} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }} />
                        </label>
                        <label>
                          Avg packet
                          <input type="number" value={avgSize} onChange={(e) => setAvgSize(Number(e.target.value))} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }} />
                        </label>
                      </div>
                      <button onClick={analyzeTraffic} disabled={loading} style={{ width: 260, padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#173086", color: "#fff", cursor: "pointer" }}>
                        {loading ? "Analizando..." : "Ejecutar analisis"}
                      </button>
                      {result && (
                        <div style={{ border: "1px solid #2f3d73", borderRadius: 10, padding: 10, background: "#09122c" }}>
                          <div>Objetivo: {result.target}</div>
                          <div>Protocolo: {result.protocol.toUpperCase()}</div>
                          <div>Anomaly score: {result.anomaly_score}</div>
                          <div>Severidad: {result.severity}</div>
                          <div>{result.explanation}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {app.id === "intel" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <h4 style={{ margin: 0 }}>Threat Intel Center</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div style={{ border: "1px solid #2f3d73", borderRadius: 10, padding: 8 }}>
                          <strong>IOC DB</strong>
                          {iocs.map((item) => (
                            <div key={`${item.type}-${item.ioc}`} style={{ marginTop: 6, color: "#bed0ff" }}>
                              {item.type}: {item.ioc} [{item.confidence}]
                            </div>
                          ))}
                        </div>
                        <div style={{ border: "1px solid #2f3d73", borderRadius: 10, padding: 8 }}>
                          <strong>Attack chain</strong>
                          {attackChain.map((step) => (
                            <div key={`${step.phase}-${step.event}`} style={{ marginTop: 6, color: "#bed0ff" }}>
                              {step.phase}: {step.event}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {app.id === "forensics" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <h4 style={{ margin: 0 }}>Forensics Timeline</h4>
                      <div style={{ border: "1px solid #2f3d73", borderRadius: 10, padding: 8 }}>
                        {timeline.map((event) => (
                          <div key={`${event.time}-${event.event}`} style={{ marginBottom: 6 }}>
                            <strong>{event.time}</strong> - <span style={{ color: "#bed0ff" }}>{event.event}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {app.id === "labs" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <h4 style={{ margin: 0 }}>Laboratorio de simulacion etica</h4>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button onClick={() => runLabScenario("phishing-sim")} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#112053", color: "#fff", cursor: "pointer" }}>
                          Iniciar phishing sim
                        </button>
                        <button onClick={() => runLabScenario("lateral-movement-sim")} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#112053", color: "#fff", cursor: "pointer" }}>
                          Iniciar lateral sim
                        </button>
                        <button onClick={() => runLabScenario("ioc-hunt-sim")} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#112053", color: "#fff", cursor: "pointer" }}>
                          Iniciar IOC hunt
                        </button>
                      </div>
                    </div>
                  )}

                  {app.id === "reports" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <h4 style={{ margin: 0 }}>Generador de informes</h4>
                      <input value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }} />
                      <select value={reportType} onChange={(e) => setReportType(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff", width: 260 }}>
                        <option value="traffic">Traffic</option>
                        <option value="intel">Intel</option>
                        <option value="forensics">Forensics</option>
                        <option value="compliance">Compliance</option>
                      </select>
                      <button onClick={generateReport} style={{ width: 240, padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#173086", color: "#fff", cursor: "pointer" }}>
                        Generar reporte
                      </button>
                      {reportOutput && <div style={{ color: "#9cefb5" }}>{reportOutput}</div>}
                    </div>
                  )}

                  {app.id === "audit" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <h4 style={{ margin: 0 }}>Audit Vault</h4>
                      <button onClick={() => void loadAudit()} style={{ width: 200, padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#112053", color: "#fff", cursor: "pointer" }}>
                        Refrescar logs
                      </button>
                      <div style={{ maxHeight: 220, overflow: "auto", border: "1px solid #2f3d73", borderRadius: 10, padding: 8 }}>
                        {auditLogs.map((log, index) => (
                          <div key={`log-${index}`} style={{ color: "#bed0ff", marginBottom: 6 }}>
                            {(log.timestamp as string) || "n/a"} · {(log.action as string) || "event"}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {app.id === "vision-lab" && (
                    <div>
                      <h4 style={{ marginTop: 0 }}>Vision Lab — simulador de analisis visual (local)</h4>
                      <VisionLab playUiTone={playUiTone} />
                    </div>
                  )}

                  {app.id === "offline-search" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <h4 style={{ margin: 0 }}>Buscador offline</h4>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          value={offlineQuery}
                          onChange={(e) => setOfflineQuery(e.target.value)}
                          placeholder="Ej: hardening, baseline, evidence"
                          style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #4b63b9", background: "#091130", color: "#fff" }}
                        />
                        <button onClick={runOfflineSearch} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #4b63b9", background: "#173086", color: "#fff", cursor: "pointer" }}>
                          Buscar
                        </button>
                      </div>
                      <div style={{ border: "1px solid #2f3d73", borderRadius: 10, padding: 8 }}>
                        {offlineHits.length === 0 && <span style={{ color: "#a8b7ea" }}>Sin resultados.</span>}
                        {offlineHits.map((hit) => (
                          <div key={hit} style={{ color: "#bed0ff", marginBottom: 6 }}>
                            {hit}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <footer style={{ borderTop: "1px solid #2a3f88", padding: "8px 12px", color: "#9db1ff", background: "rgba(3, 9, 26, 0.82)" }}>
        Uso exclusivo educativo y etico en sistemas autorizados. {message && ` · ${message}`}
      </footer>
    </main>
  );
}
