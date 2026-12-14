# Banca del Valle

[Jugar Banca del Valle en GitHub Pages](https://isvant45.github.io/banco-nuevo/)

El proyecto inicia un único simulador. La portada, el servidor de desarrollo y el artefacto de producción usan el juego generado a partir de [banca-del-valle/src](banca-del-valle/src). El código histórico de React queda fuera de la entrada y del sitio compilado.

Con Node.js 22, ejecutá `npm ci` y luego `npm run dev`. Para generar el sitio usá `npm run build`. Se publica únicamente el contenido de `dist`. Para reconstruir el HTML autónomo sin instalar dependencias usá `node banca-del-valle/build.mjs`.

- [Guía de juego, partidas y verificación](banca-del-valle/README.md)
- [Matriz de las 36 secciones y resultados](banca-del-valle/MATRIZ.md)

Las comprobaciones del repositorio son `npm run valle:check`, `npm run lint` y `npm test`. La prueba visual y de interacción se ejecuta por separado con `python tests/bancaDelValle_browser.py`.
