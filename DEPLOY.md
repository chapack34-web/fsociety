# Publicar Fsociety en internet — guia paso a paso

**Fsociety** (creado por Mateo Romero) tiene tres formas de uso: **web en el navegador**, **instalable como PWA**, **aplicacion de escritorio (Electron)** y **Docker**. En produccion debes configurar **HTTPS**, **CORS** y la variable **`NEXT_PUBLIC_API_URL`** para que el front apunte a tu API publica.

---

## 1) Preparar el repositorio

1. Instala **Git** y **Node.js 20+**.
2. En la carpeta del proyecto:
   ```powershell
   cd d:\hacks\fsociety
   git init
   git add .
   git commit -m "Fsociety base"
   ```
3. Crea un repositorio vacio en **GitHub**, **GitLab** o **Gitea** y sube el codigo:
   ```powershell
   git remote add origin https://github.com/TU_USUARIO/fsociety.git
   git branch -M main
   git push -u origin main
   ```

---

## 2) Opcion A — Frontend en Vercel (recomendado para la web)

Vercel despliega bien **Next.js**.

1. Entra en [vercel.com](https://vercel.com) e inicia sesion con GitHub.
2. **Import Project** → selecciona el repo `fsociety`.
3. **Root Directory**: `apps/web`.
4. **Environment Variables**:
   - `NEXT_PUBLIC_API_URL` = `https://api.TU-DOMINIO.com` (la URL publica de tu API, sin barra final).
5. **Build Command**: `npm run build` (por defecto).
6. **Output**: Next.js detecta automaticamente.
7. Deploy. Obtendras una URL tipo `https://fsociety-xxx.vercel.app`.

**API en Vercel**: FastAPI no corre nativo en Vercel como worker persistente; usa **Railway/Render/Fly.io/Docker VPS** para la API (seccion 4).

---

## 3) Opcion B — Frontend en Netlify

1. [netlify.com](https://www.netlify.com) → **Add new site** → **Import from Git**.
2. Base directory: `apps/web`.
3. Build: `npm run build`, Publish: `apps/web/.next` no aplica igual que static; **Netlify** tiene soporte Next con plugin. Mas simple: usa **Vercel** para Next o despliega **solo Docker** (seccion 6).

Si usas Netlify con adaptador, revisa la documentacion actual de Next on Netlify.

---

## 4) API en Railway, Render o Fly.io

### Railway (ejemplo)

1. Cuenta en [railway.app](https://railway.app).
2. **New Project** → **Deploy from GitHub** → repo `fsociety`.
3. **Root**: `services/api` o usa **Dockerfile** con `Dockerfile.api` desde la raiz del monorepo.
4. Variables:
   - `FSOCIETY_CORS_ORIGINS` = `https://TU-FRONT.vercel.app,https://app.tu-dominio.com`
5. Puerto interno **8000**; Railway asigna URL publica HTTPS.
6. Copia la URL final, por ejemplo `https://fsociety-api.up.railway.app`.

### Render

1. **New Web Service** → conecta el repo.
2. Environment: **Docker** o **Python**, comando: `uvicorn main:app --host 0.0.0.0 --port 8000`.
3. Anade `FSOCIETY_CORS_ORIGINS` como arriba.

Luego vuelve al front (Vercel) y pon `NEXT_PUBLIC_API_URL` igual a la URL de la API.

---

## 5) Dominio propio y HTTPS

1. Compra dominio (Cloudflare, Namecheap, etc.).
2. En **Vercel**: **Settings → Domains** → anade `app.tu-dominio.com`.
3. En **Cloudflare DNS** (o tu proveedor): CNAME de `app` a `cname.vercel-dns.com` segun indique Vercel.
4. Para la API: CNAME `api` → tu servicio Railway/Render o IP del VPS.
5. Certificados: Vercel y Railway suelen gestionar TLS automaticamente.

---

## 6) Todo en un VPS con Docker (una maquina)

1. Servidor Ubuntu 22.04+, instala **Docker** y **Docker Compose**.
2. Copia el proyecto al servidor (`git clone`).
3. Crea `.env` o exporta variables antes del build:

   ```bash
   export NEXT_PUBLIC_API_URL=https://api.tu-dominio.com
   export FSOCIETY_CORS_ORIGINS=https://app.tu-dominio.com
   ```

4. Build y arranque:

   ```bash
   docker compose build --build-arg NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
   FSOCIETY_CORS_ORIGINS=$FSOCIETY_CORS_ORIGINS docker compose up -d
   ```

5. Coloca **Nginx** delante con el archivo de ejemplo `nginx.example.conf` (ajusta rutas SSL con **Certbot**).

**Importante**: `NEXT_PUBLIC_API_URL` se incrusta en el **build** del front. Si cambias el dominio de la API, **reconstruye** la imagen web.

---

## 7) PWA — instalar desde el navegador

1. Despliega el front con **HTTPS**.
2. Abre la URL en **Chrome** o **Edge** en escritorio o Android.
3. Menu → **Instalar aplicacion** / **Instalar Fsociety**.

El manifest esta en `apps/web/public/manifest.json` y el service worker en `public/sw.js`.

---

## 8) Escritorio — Electron (Windows instalable)

1. Arranca la web localmente o apunta a produccion:

   ```powershell
   cd d:\hacks\fsociety\apps\desktop
   npm install
   $env:FSOCIETY_URL="https://app.tu-dominio.com"
   npm start
   ```

2. Para generar instalador:

   ```powershell
   npm run pack:win
   ```

   Salida en `apps/desktop/dist/`.

---

## 9) Checklist antes de abrir al publico

- [ ] Aviso legal visible y flujo de **consentimiento** probado.
- [ ] `FSOCIETY_CORS_ORIGINS` incluye **exactamente** el origen del front (esquema + host + puerto si aplica).
- [ ] `NEXT_PUBLIC_API_URL` apunta a la API **HTTPS** publica.
- [ ] No exponer laboratorios sensibles sin autenticacion (el MVP es educativo; anade auth en produccion real).
- [ ] Backups del volumen `services/api/data` si usas Docker (auditoria y consentimientos).

---

## 10) Problemas frecuentes

| Sintoma | Causa probable | Solucion |
|--------|----------------|----------|
| CORS error en el navegador | Origen del front no esta en `FSOCIETY_CORS_ORIGINS` | Anade la URL exacta y reinicia la API |
| El front llama a `localhost:8000` en produccion | `NEXT_PUBLIC_API_URL` no se definio en build | Re-deploy del front con la variable correcta |
| PWA no ofrece instalar | Sin HTTPS o iconos/manifest incorrectos | Usa HTTPS; revisa `/manifest.json` |

---

**Fsociety** — creado por Mateo Romero. Uso educativo y etico unicamente.
