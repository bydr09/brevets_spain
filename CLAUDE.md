# Instrucciones de trabajo

## Proyecto y alcance

Este repositorio mantiene **Brevets España 2027**, una web estática e independiente
para consultar el calendario BRM español. No forma parte de una plataforma conjunta
con Vías Verdes o Cicloturismo.

Mantén el producto centrado en calendario, listado y directorio de clubes. No añadas
mapas, cuentas, favoritos, backend, analítica, scraping o formularios sin una
petición explícita.

## Arquitectura

- `web/`: HTML, CSS y JavaScript que se publica en GitHub Pages.
- `data/brevets_2027.json`: única fuente de verdad versionada para los eventos.
- `web/data/brevets_2027.json`: copia generada; está ignorada y nunca debe editarse
  ni confirmarse.
- `pyproject.toml` / `uv.lock`: dependencias Python del importador (gestionadas con `uv`).
- `scripts/calendar_rules.py`: temporada (`SEASON`, `EXPECTED_EVENTS`) y reglas de
  normalización compartidas por el importador y el validador.
- `scripts/import_official_calendar.py`: importador del PDF oficial al JSON canónico.
- `scripts/validate_data.py`: validación del dataset y de las invariantes de la web.
- `tests/`: tests con pytest.
- `web/js/`: módulos ES de la aplicación; la temporada de la web está en `config.js`.
- `sources/calendario_brevets_2027_oficial.pdf`: fuente primaria preservada.
- `docs/calendario_brevets.md`: documentación funcional, de datos y procedencia.
- `.github/workflows/ci.yml`: comprobaciones en cada PR y antes de desplegar.
- `.github/workflows/deploy-pages.yml`: despliegue automático de `main`.

La web no tiene proceso de compilación ni dependencias JavaScript. `pdfplumber`,
declarado en `pyproject.toml` (bloqueado en `uv.lock` y gestionado con `uv`),
solo se usa para regenerar los datos.

## Reglas para datos y contenido

- No inventes eventos, horarios, desniveles, homologaciones, responsables o enlaces.
- Conserva la fuente, página, fecha de comprobación y estado de verificación.
- Mantén identificadores únicos y orden cronológico.
- Inserta contenido del dataset mediante `textContent` o nodos de texto; no uses
  `innerHTML` con datos.
- Las URL importadas o mostradas deben limitarse a HTTP(S), sin credenciales.
- No edites el PDF fuente ni guardes secretos, tokens o credenciales en el repo.
- Si cambia el dataset, actualiza también `docs/calendario_brevets.md` y las cifras
  visibles de la interfaz cuando corresponda.

## Trabajo local

Desde la raíz, instala las dependencias Python (importador, tests y ruff):

```powershell
uv sync
```

Para servir la web:

```powershell
.\web\serve-local.ps1
```

El script sincroniza automáticamente el JSON canónico y sirve únicamente en
`127.0.0.1:5173`.

Para regenerar el calendario:

```powershell
uv run python scripts\import_official_calendar.py sources\calendario_brevets_2027_oficial.pdf data\brevets_2027.json
```

## Validación mínima

Antes de confirmar cambios relevantes:

```powershell
uv sync
uv run python scripts\validate_data.py
uv run pytest
uv run ruff check scripts tests
uv run ruff format --check scripts tests
git diff --check
```

El validador cubre recuento, tipos, identificadores únicos, orden cronológico,
provincia y comunidad, URL seguras, la temporada de `web/js/config.js` y la CSP de
las tres páginas. CI repite todo esto y `node --check` sobre `web/js/`.

Comprueba además, a mano, que:

- la página carga las 159 pruebas y los 28 clubes sin errores de consola
  (usa `?hoy=AAAA-MM-DD` para revisar otros momentos de la temporada);
- si tocas el importador, regenerar el JSON produce un archivo idéntico al canónico;
- el repositorio queda sin archivos temporales ni cambios ajenos a la tarea.

## Git y despliegue

- Trabaja en local y no hagas `push` ni despliegues salvo petición explícita.
- No reescribas historial, fuerces actualizaciones ni descartes cambios del usuario.
- Usa commits breves y descriptivos.
- Un `push` a `main` ejecuta CI y, si pasa, publica GitHub Pages; después de subir,
  verifica que el workflow termine correctamente.
- Mantén las GitHub Actions fijadas a SHA completos y deja que Dependabot proponga
  actualizaciones revisables.

## Seguridad y privacidad

Preserva la CSP, `rel="noopener noreferrer"` en enlaces externos abiertos en otra
pestaña, la política `no-referrer` y la construcción segura del DOM. La web no debe
incorporar cookies, seguimiento ni servicios externos sin actualizar primero el
análisis de privacidad y solicitar autorización.
