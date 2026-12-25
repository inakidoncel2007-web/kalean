# Kalean · app para iPhone (App Store)

Esta rama (`app-ios`) contiene la app de iPhone hecha con Capacitor. La web es la misma de la rama `main`:
al compilar, se copia dentro de la app (`copiar-web.sh`).

- Identificador de la app: `es.kalean.app`
- Se compila en la nube (GitHub Actions, macOS) con el flujo **«App iPhone → TestFlight»** de la rama `main`.
- Secretos necesarios en GitHub (Settings → Secrets and variables → Actions):
  - `APPLE_TEAM_ID` · ID del equipo (10 caracteres) de developer.apple.com
  - `ASC_KEY_ID` · ID de la llave de App Store Connect
  - `ASC_ISSUER_ID` · Issuer ID de App Store Connect
  - `ASC_KEY_P8` · contenido del archivo .p8 de la llave (tal cual, con las líneas BEGIN/END)
- Nunca se suben llaves ni contraseñas a este repositorio.
