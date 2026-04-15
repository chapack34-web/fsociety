# Guia desde cero: cuentas, codigo y publicar Fsociety

**Fsociety** — creado por Mateo Romero. Esta guia va desde **no tener nada** hasta tener la app **en la web** y poder compartirla. Los nombres de sitios pueden cambiar ligeramente; sigue lo que veas en pantalla.

---

## Parte 0 — Que necesitas

1. Un **ordenador** con Windows 10 (o superior).
2. **Correo electronico** propio (Gmail u otro) para registrar cuentas.
3. **Node.js 20+** desde [nodejs.org](https://nodejs.org) (instalador LTS, marca “Add to PATH”).
4. **Python 3.11+** desde [python.org](https://www.python.org/downloads/) (marca “Add Python to PATH”).
5. **Git** desde [git-scm.com](https://git-scm.com/download/win) (opciones por defecto estan bien).
6. Opcional: **Cursor** o **VS Code** para editar el proyecto.

Comprueba en PowerShell:

```powershell
node -v
npm -v
python --version
git --version
```

Si `python` no funciona, prueba `py --version`.

---

## Parte 1 — Crear cuenta en GitHub (guardar tu codigo en la nube)

1. Abre [github.com](https://github.com) y pulsa **Sign up**.
2. Elige correo, contrasena y nombre de usuario (ej. `mateo-romero-fsociety`).
3. Verifica el correo cuando te lo pida.
4. Crea un **repositorio nuevo**:
   - **Repository name**: `fsociety` (o el nombre que quieras).
   - **Public** o **Private** (si no quieres que sea visible, elige Private).
   - **No marques** “Add a README” si ya tienes carpeta local con archivos (evita conflictos).
5. GitHub te mostrara comandos; los usaras en la Parte 3.

---

## Parte 2 — Probar Fsociety en tu PC (antes de publicar)

1. Abre PowerShell y ve al proyecto:

   ```powershell
   cd d:\hacks\fsociety
   ```

2. Arranque automatico (si tienes Python y Node bien instalados):

   ```powershell
   .\start-fsociety.ps1
   ```

   O manual:
   - Terminal 1 — API:

     ```powershell
     cd d:\hacks\fsociety\services\api
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     pip install -r requirements.txt
     uvicorn main:app --reload --port 8000
     ```

   - Terminal 2 — Web:

     ```powershell
     cd d:\hacks\fsociety\apps\web
     npm install
     npm run dev
     ```

3. Abre el navegador: **http://localhost:3000**
4. En la app, abre **Vision Lab (IA local)**:
   - Pulsa **Iniciar camara + IA local** y acepta permisos del navegador.
   - La deteccion corre **en tu PC**; no subimos video a servidores de Fsociety.

Si algo falla, revisa firewall, que los puertos 3000 y 8000 no esten ocupados y que la API este levantada.

---

## Parte 3 — Subir el codigo a GitHub (primera vez)

En PowerShell (ajusta URL y usuario):

```powershell
cd d:\hacks\fsociety
git init
git add .
git commit -m "Fsociety: Web OS + API + Vision Lab"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/fsociety.git
git push -u origin main
```

GitHub te pedira **iniciar sesion**: puedes usar **HTTPS** con un **Personal Access Token** (Settings → Developer settings → Personal access tokens) en lugar de la contrasena.

---

## Parte 4 — Crear cuentas para publicar (gratis o con prueba)

### A) Vercel (frontend web)

1. Entra en [vercel.com](https://vercel.com) → **Sign up** → **Continue with GitHub**.
2. Autoriza a Vercel a ver tus repos.
3. **Add New Project** → importa `fsociety`.
4. Configura:
   - **Root Directory**: `apps/web`
   - **Environment Variables**:
     - `NEXT_PUBLIC_API_URL` = la URL de tu API cuando exista (Parte B), por ejemplo `https://fsociety-api.railway.app`
5. **Deploy**.

### B) Railway o Render (API Python)

**Railway** ([railway.app](https://railway.app)):

1. **Sign up** con GitHub.
2. **New Project** → **Deploy from GitHub repo** → elige `fsociety`.
3. Ajusta el servicio para usar la carpeta `services/api` o un **Dockerfile** (`Dockerfile.api` en la raiz del repo).
4. Variable de entorno:
   - `FSOCIETY_CORS_ORIGINS` = `https://TU-PROYECTO.vercel.app` (sin barra final) o tu dominio custom.
5. Anota la URL publica HTTPS de la API (ej. `https://xxxx.up.railway.app`).

Luego vuelve a **Vercel** → **Settings → Environment Variables** → pon `NEXT_PUBLIC_API_URL` igual a esa URL → **Redeploy** el frontend.

---

## Parte 5 — Dominio propio (opcional)

1. Compra un dominio (Cloudflare, Namecheap, DonDominio, etc.).
2. En **Vercel**: Project → **Domains** → anade `app.tudominio.com` y sigue las instrucciones DNS (CNAME).
3. Para la API, en **Railway** (o tu VPS) anade dominio `api.tudominio.com` y el certificado TLS (muchas plataformas lo hacen solas).

---

## Parte 6 — Vision Lab en produccion

- La camara y TensorFlow.js necesitan **HTTPS** (Vercel ya lo da).
- El **primer uso** descarga el modelo COCO-SSD (varios MB); conexion a internet solo para esa descarga, no para subir tu video.
- **Edificios**: el modelo no detecta “edificio” como clase; el HUD urbano es **decorativo** y esta etiquetado en la app.

---

## Parte 7 — Checklist legal y etico antes de compartir

- [ ] Aviso visible de uso educativo y consentimiento donde aplique.
- [ ] No grabar a terceros sin permiso donde la ley lo exija.
- [ ] `FSOCIETY_CORS_ORIGINS` coincide con la URL real del front.
- [ ] Reconstruir el front si cambias `NEXT_PUBLIC_API_URL`.

---

## Donde seguir

- Publicacion detallada (Docker, VPS, Nginx): **[DEPLOY.md](DEPLOY.md)**
- Progreso del proyecto: **BUILD_PROGRESS.txt**

---

*Fsociety — creado por Mateo Romero.*
