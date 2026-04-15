# Fsociety Mobile (Base)

Base para app movil (Android/iOS) conectada a `services/api`.

## Crear app Expo

```powershell
cd d:\hacks\fsociety\apps
npx create-expo-app@latest mobile-app --template
```

Luego, dentro de `mobile-app`, configura:

- pantalla de login legal,
- dashboard de alertas,
- consumo de `GET /health`, `GET /targets` y `POST /traffic/analyze`.

## Nota legal

Mantener los mismos controles de consentimiento y objetivos autorizados.
