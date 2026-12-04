# Kine Urgencia Lactantes

Aplicación web progresiva de código abierto para kinesiólogos que atienden a lactantes con síntomas respiratorios en servicios de urgencia. Reúne algoritmos de evaluación, referencias clínicas y herramientas para documentar la atención. La desarrolló Nicolás Iván Larenas Bustamante para [NLarchive SpA](https://nlarchive.cl/).

[**Abrir la aplicación**](https://nlarchive.github.io/kinesiologist-algo/) · [Código fuente](source/) · [Contribuir](CONTRIBUTING.md) · [Referencias clínicas](REFERENCES.md) · [Apache-2.0](LICENSE)

## Qué incluye

- Ocho algoritmos para triage, signos vitales, Tal modificado, bronquiolitis, sibilancias, desobstrucción de vía aérea, oxígeno y alta.
- Guía ilustrada de signos clínicos, bibliografía y hoja imprimible para cuidadores.
- Resumen e informe de atención. Los datos clínicos de la sesión se mantienen en memoria. La app solo guarda la preferencia de tema.
- Funcionamiento sin conexión tras la primera carga y preparación de la caché.

La aplicación apoya la decisión clínica. El juicio profesional y los protocolos del centro siguen guiando la atención. Consulta el [diseño clínico y las fuentes](source/docs/ALGORITHMS.md), la [bibliografía](source/docs/BIBLIOGRAPHY.md) y el [protocolo de validación](source/docs/VALIDACION-PRELIBERACION.md).

## Desarrollo local

Requiere Node.js 20.12 o superior. La aplicación no tiene dependencias de ejecución externas.

```sh
git clone https://github.com/NLarchive/kinesiologist-algo.git
cd kinesiologist-algo/source
npm run serve
```

Abre [la PWA local](http://localhost:5173/src/ui/pwa/). `npm test` ejecuta las pruebas unitarias y de integración. `npm run build` genera el sitio en `source/dist/`. Para instalar Chromium y ejecutar la verificación completa, sigue la [guía de contribución](CONTRIBUTING.md).

## Autoría y licencia

Autor **Nicolás Iván Larenas Bustamante**. Copyright 2026 [NLarchive SpA](https://nlarchive.cl/). El proyecto se distribuye bajo [Apache License 2.0](LICENSE). Consulta los créditos en [NOTICE](NOTICE).
