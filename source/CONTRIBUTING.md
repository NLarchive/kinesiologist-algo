# Contribuir a Kine Urgencia Lactantes

Agradecemos correcciones, mejoras de accesibilidad y propuestas respaldadas por evidencia. Para empezar, [abre un issue](https://github.com/NLarchive/kinesiologist-algo/issues/new) con el problema, el resultado esperado y los pasos para reproducirlo. Usa casos ficticios y evita incluir datos identificables de pacientes.

## Desarrollo local

1. Haz un fork del repositorio y crea una rama de trabajo.
2. En el repositorio de GitHub, el proyecto editable está en `source/`. Ejecuta los comandos desde esa carpeta.
3. Con Node.js 20.12 o superior, ejecuta `npm run serve` y abre [la PWA local](http://localhost:5173/src/ui/pwa/).
4. Instala Playwright solo para las pruebas de navegador y ejecuta la verificación.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium
npm run verify
```

Abre un pull request con la motivación, el alcance y el resultado de las pruebas. Para cambios de interfaz, indica los tamaños de pantalla comprobados. Edita los archivos de `source/`. El equipo mantiene la compilación publicada a partir de ese código.

## Cambios clínicos

Consulta las [referencias clínicas y la guía de trazabilidad](REFERENCES.md) antes de proponer un cambio de algoritmo.

Para modificar una regla o un umbral, incluye la fuente original y su localizador, actualiza la entrada en `claims.json` y su marcador `@claim`, agrega pruebas de borde y deja `clinical_review` en `pending` hasta que se revise. Ejecuta `npm run claims:index` antes de `npm run verify`. Las ilustraciones se revisan según el protocolo de validación del proyecto.

Las contribuciones se distribuyen bajo Apache License 2.0. Incluye solo material que tengas derecho a aportar bajo esa licencia.
