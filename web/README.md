# Web estática — Brevets España 2027

Esta carpeta contiene los archivos que publica GitHub Pages. La aplicación es HTML,
CSS y JavaScript sin compilación, backend, analítica ni dependencias de ejecución.

El JavaScript son módulos ES nativos en `js/`: `main.js` (arranque, filtros y
navegación), `config.js` (temporada y rutas), `data.js` (carga y agregación por
club), `state.js`, `dom.js`, `utils.js` y una vista por sección en `js/views/`.

## Verla en local

Desde PowerShell:

```powershell
.\serve-local.ps1
```

Después, abre `http://127.0.0.1:5173`. Con `?hoy=AAAA-MM-DD` puedes simular otra
fecha para revisar las pruebas pasadas y las próximas.

El script copia automáticamente el dataset canónico de
`../data/brevets_*.json` a `data/` antes de iniciar el servidor. La copia generada
está ignorada por Git y no debe editarse. No abras `index.html` directamente porque
el navegador puede bloquear la carga del JSON local.

## Publicación

Cada `push` a `main` ejecuta `.github/workflows/deploy-pages.yml`. El workflow copia
el dataset canónico a esta carpeta y despliega el artefacto en:

<https://bydr09.github.io/brevets_spain/>

No hagas una segunda copia manual del JSON ni la añadas al repositorio.
