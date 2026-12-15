# Banca del Valle · Dirección bancaria

En [GitHub Pages](https://isvant45.github.io/banco-nuevo/) se conserva la partida del navegador y su archivo histórico. Abrí **Modo Experto → Activar en esta partida** para empezar. La copia local admite una partida activa independiente. Todo el dinero, las personas y las entidades son simulados. No se solicita acceso a cuentas ni se consulta un buró.

## Jugar y migrar

1. Guardá el HTML en una carpeta estable. Podés abrirlo en un navegador que permita almacenamiento local. Para reproducir la prueba de navegador, serví esa carpeta con `python3 -m http.server 8765 --bind 127.0.0.1` y abrí http://127.0.0.1:8765/Banca-del-Valle.html. Usá siempre el mismo navegador, dirección y puerto para volver al guardado.
2. Para traer una partida, en el simulador de origen elegí **Mi partida → Copia completa con historial**. Conservá intacto ese archivo. Un JSON simple solo contiene el estado activo. El archivo completo incluye el historial que ya pasó a IndexedDB.
3. En la copia local usá **Mi partida → Importar**. Comprobá caja, posición del diario, historial y configuración. Desde **Modo Experto → Activar en esta partida** se agregan las mediciones y el mandato asistido. El CFO comienza con cupo cero. No se asignan versiones de score retrospectivas.
4. Para probar el caso independiente elegí **Modo Experto → Caso de L 8 millones**. Al confirmar se reemplaza el respaldo 0 con la partida actual. Exportá antes cualquier respaldo que quieras conservar. **Restaurar respaldo 0** intercambia ambas partidas. Volver a abrir un caso reemplaza de nuevo el respaldo 0.
5. GitHub Pages conserva las claves históricas `valle-gestion-4` y `valle-archivo`. La copia local usa la clave local `valle-experto-v1` y el archivo `valle-archivo-experto`. La copia no lee ni escribe las claves antiguas. Para volver al original, usá el archivo anterior en la versión de origen. No importes una partida de Experto en una versión que desconozca las instrucciones pendientes.

## La primera decisión

Los días son desplazamientos desde hoy. El día +5 cae el 6 de enero si empezás el día 1. El gráfico representa caja libre neta del encaje. El comité compara escenarios sin ejecutar el reloj ni consumir la semilla. Abrí **No actuar** y el cálculo de la venta para ver qué folio mueve cada cierre.

| Decisión | Efecto observado |
|---|---|
| Ninguna | L 8 M iniciales, −L 4 M al vencer el pagaré de L 12 M en +5 y +L 2 M tras cobrar L 6 M en +10. En la partida real la deuda insoluta sigue vencida, no se crea un sobregiro. |
| Vencimiento a 12 meses | Sin déficit a 30 días. |
| Venta de Tesoro en +2 | Descuento de L 120,000 sobre L 6 M. La caja permanece en L 8 M en +1. En +2 pasa a L 13,880,000 y en +10 queda en L 7,880,000. |
| Venta en +6 | El día +5 sigue descubierto. |
| Línea a tres meses | En el caso inicial el límite de capital permite L 2 M. Es insuficiente por sí sola. El desembolso y la garantía quedan registrados. |

En **Mandato y pausas**, manual muestra las cifras, asistido añade recomendación y automático admite la firma del CFO con límite explícito cada siete días. El cupo se contrasta con capital, garantía, dificultad y techo general. El COO conserva las facultades y presupuestos de la mesa original. Ningún rol confirma una devolución externa por su cuenta. Al pausar por un déficit podés autorizar una medida o aceptar la alerta y volver a avanzar. Un reintento de cierre vuelve al último día confirmado.

Para ensayar una corrida, deterioro del sector 0 o alza de tasas con salida de depósitos, restaurá el mismo estado, elegí **Escenario con semilla**, fijá plazo y semilla y repetí las decisiones. Para ver un déficit USD emití un pagaré en esa divisa. El interés también se paga en USD. La compra programada liquida solo si se mantienen el cupo, el precio máximo y los fondos.

## Cambios frente a GitHub Pages

El despliegue anterior 8547332941 corresponde al commit `449c900fda7b78adef047636875d841ad71a95b9`, ejecución 49381006610, artefacto `github-pages` 16802753624 con digest informado por GitHub `sha256:614209fb66857bf005653bc9210ed0463895f77cca36f33546b30f511a5692ee`. La descarga directa dio HTTP 403. Para reproducir se extrajo el HTML de ese commit con SHA-256 `dfb75a31c0012e7278ed77dc53a311510a669aa25c61fe67993e296f9cda4145`. No se compararon los bytes remotos. El desarrollo se realizó en la rama `laboratorio/experto`.

- La prueba de estrés y la escalera usan vencimientos. La prueba incluye cierre, mínimo y primer déficit. Se integraron el libro, facultades, cola, línea garantizada y carrera. No se recrearon esos módulos.
- El nuevo calendario incluye 30 cierres diarios y nueve tramos semanales hasta +90. El último tiene cuatro días. Las filas separan contrato e hipótesis. Las renovaciones y salidas de depósitos son supuestos de liquidez. Las órdenes externas son compromisos proyectados y mantienen sus requisitos de confirmación. Las carteras sin calendario se señalan. Las filiales agregadas solo muestran información verificable y nunca prestan su efectivo automáticamente.
- Las obligaciones en USD y las compras programadas se liquidan en su moneda. Los títulos y préstamos indexados que el simulador cobra en HNL se proyectan al cambio actual. La venta bloquea el bono hasta liquidar. Como la garantía heredada se lleva de forma agregada, se bloquean conservadoramente las ventas mientras exista colateral sin identificar por título.
- El contrafactual usa el mismo calendario y factores por alternativa. Las tasas afectan el coste y se muestra separadamente la demanda estimada del mes siguiente. No se anticipa el alta de depósitos como caja contractual. Los choques de ±200 pb aproximan el ingreso neto a 12 meses y el valor presente de los flujos explícitos a 90 días, sin valor terminal.
- Las cohortes muestran saldos 30/60/90+, castigos, recuperaciones posteriores y rendimiento sobre principal original. Se compara incidencia con probabilidad acumulada a la misma edad. Los resultados simulados dependen de los supuestos de riesgo. El puente trimestral usa como base repetir el último resultado mensual. Estima cambios de coste, separa algunas intervenciones identificables y conserva las interacciones y el resto en el residual.
- Los mandatos puntúan cinco objetivos de 20 puntos. La junta utiliza evidencia de servicio, resultados, confianza y cumplimiento. En los cambios de institución se conserva la riqueza personal y la trayectoria. El límite de la línea sobre el capital es 25 % en bancos, 20 % en financieras y 15 % en cooperativas. Difícil aplica el 80 % de ese límite y multiplica la volatilidad de captación por 1.4.

## Evidencia y reproducción

Con Node 24, dependencias del repositorio, Playwright para Python y Chromium en /usr/bin/chromium, ejecutá desde la raíz del repositorio los siguientes comandos. El primero de los dos ensayos de regresión **debe fallar** con el HTML anterior. Para extraerlo se requiere el historial Git del repositorio.

```sh
npm ci
git show 449c900:banca-del-valle/index.html > /tmp/anterior.html
node --import tsx tests/expertoRegresion.ts /tmp/anterior.html
npm run build -- --base=/banco-nuevo/
node --import tsx tests/expertoRegresion.ts
node --import tsx tests/expertoMigracion.ts /tmp/anterior.html
npm run lint
npm test
node tests/expertoCarrera.mjs
VALLE_HTML=dist/index.html python3 tests/bancaDelValle_browser.py
```

| Archivo en la entrega | Resultado observado |
|---|---|
| antes.txt y despues.txt | A igual capital, pasar de 1 a 12 meses cambió 0 de 17 filas antes y 17 de 17 después. Primera fila nueva de L 10,088,231.32 a L 22,088,231.32. |
| migracion.txt | Igualdad completa al importar y restaurar una copia generada en el commit anterior con 61 días, tarifa 51, tasa 2.1 e historial de 26 puntos. La activación añade solo la sección Experto. |
| motor.txt y tipos.txt | 329 pruebas del repositorio aprobadas, incluidas 17 específicas de Experto. TypeScript sin errores. Se cubren educación, tarjetas, Incrementa, devoluciones y máximo de US$200 M. |
| motor.txt | La comparación conserva la partida byte por byte, una semana equivale a siete días, se rechaza la firma alterada y se recupera un cierre interrumpido. En cinco pares de semillas, +1 punto de tasa costó L 6,833.33 más en el primer mes. Saldo adicional cero ese mes y entre L 135,418.25 y L 137,826.18 el siguiente. Es una prueba de sensibilidad, sin calibración empírica. |
| carrera.txt | 252 cierres mensuales conciliados con semilla 3200, gestión de confianza y cinco cambios de entidad. No se infiere duración ilimitada de esta prueba. |
| navegador.txt | Chromium por HTTP local, 46 pantallas y controles de Experto en escritorio y móvil. Firma, recarga y liquidación, dos pestañas y restauración de archivo probadas. La política de Chromium de este entorno bloqueó la ruta file://. |
