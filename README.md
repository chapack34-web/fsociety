# Fsociety - creado por: Mateo Romero

Plataforma educativa de ciberseguridad con enfoque **legal, etico y defensivo**.

## Alcance legal del MVP

Este proyecto solo debe usarse en:

- laboratorios aislados,
- sistemas propios, o
- sistemas con autorizacion explicita del propietario.

No incluye funcionalidades ofensivas para uso no autorizado. El sistema aplica:

- consentimiento obligatorio,
- allowlist de objetivos autorizados,
- trazabilidad de auditoria por accion.

## Arquitectura actual (Web OS defensivo)

- `apps/web`: Web OS de ciberseguridad defensiva (launcher + apps + buscador offline).
- `services/api`: API (FastAPI) con controles legales, auditoria e inteligencia defensiva.
- `apps/mobile`: base para app movil conectada al mismo backend.

## Requisitos

- Node.js 20+
- Python 3.11+

## Arranque rapido en Windows 10

```powershell
cd d:\hacks\fsociety
.\start-fsociety.ps1
```

## Arranque manual API

```powershell
cd d:\hacks\fsociety\services\api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Arranque manual Web

```powershell
cd d:\hacks\fsociety\apps\web
npm install
npm run dev
```

Web: http://localhost:3000  
API docs: http://localhost:8000/docs

## Modulos incluidos en el Web OS

- Legal Controls (consentimiento, identidad y politicas).
- Network Topology 3D (visualizacion educativa interactiva).
- Traffic Analyzer (simulacion con score de anomalia).
- Threat Intel Center (IOC DB + attack chain).
- Digital Forensics (timeline de eventos).
- Ethical Labs (escenarios controlados y aislados).
- Report Generator (resumen tecnico con recomendaciones).
- Audit Vault (registro de actividades).
- Offline Search (busqueda local sin internet).

## Flujo legal obligatorio

1. Aceptar aviso legal (`POST /legal/consent`).
2. Consultar objetivos permitidos (`GET /targets`).
3. Ejecutar operaciones solo en objetivos allowlist.
4. Revisar trazabilidad en `GET /audit/logs`.

## Instalacion y formatos de uso

| Formato | Descripcion |
|--------|-------------|
| **Web** | Navegador en `http://localhost:3000` (dev) o URL de produccion. |
| **PWA** | Con HTTPS, el navegador ofrece *Instalar aplicacion* (manifest + service worker). |
| **Escritorio** | Carpeta `apps/desktop`: Electron que abre la web (`npm start`). Ver `DEPLOY.md`. |
| **Docker** | `docker compose up --build` desde la raiz del repo (API + web). |

Variables importantes:

- Front: copia `apps/web/.env.example` a `apps/web/.env.local` y ajusta `NEXT_PUBLIC_API_URL`.
- API: copia `services/api/.env.example` o exporta `FSOCIETY_CORS_ORIGINS` con el origen exacto del front (incluye `https://` y dominio).

## Publicar en internet

- **Desde cero (crear cuentas GitHub, Vercel, Railway, probar en local)**: **[ONBOARDING.md](ONBOARDING.md)**
- **Despliegue avanzado** (Docker, VPS, Nginx, checklist): **[DEPLOY.md](DEPLOY.md)**

### Vision Lab (camara + IA en el navegador)

Abre la app **Vision Lab (IA local)** en el Web OS: usa **TensorFlow.js** y **COCO-SSD** para detectar personas, vehiculos y muchos objetos **solo en tu dispositivo**. El video **no** se envia a Fsociety. Requiere HTTPS en produccion. La rejilla “urbana” es un HUD **simulado** (no detecta edificios reales; COCO no tiene esa clase).

## Curriculum y documentacion extra

- `docs/curriculum/`: modulos de estudio defensivo (ampliables).
- `nginx.example.conf`: ejemplo de proxy inverso con dos subdominios (`app` y `api`).

## Catalogo de API

`GET /catalog/modules` lista modulos del sistema. Documentacion interactiva: `/docs` en la API.

