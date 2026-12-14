# Banca del Valle · edición portátil

Abrí **Banca-del-Valle.html** (en el repositorio, **banca-del-valle/index.html**) en un navegador moderno con JavaScript. Ese archivo contiene la aplicación y su código fuente. Funciona sin servidor ni instalación. No envía dinero ni se conecta a bancos reales. Las tasas, el riesgo y las decisiones regulatorias son supuestos educativos.

## Conservar una partida

1. Antes de cambiar de dispositivo, navegador o ubicación del HTML, exportá la partida desde **Mi partida**. El navegador puede separar el almacenamiento por dirección e incluso por archivo.
2. Abrí la versión nueva. Si la partida no aparece, elegí **Mi partida → Importar** y seleccioná el JSON anterior o una copia JSON comprimida con gzip.
3. Revisá los saldos y las tasas. El libro comienza con los saldos recibidos. Conserva los informes anteriores sin inventar asientos retroactivos.
4. Usá **Tiempo y partidas** para guardar tres copias locales. Al restaurar, importar o fundar otra entidad se guarda una copia de respaldo rotativa. Conservá también un archivo externo. El almacenamiento local tiene una cuota y se pierde al borrar datos del navegador.

## Recorrido sugerido

- Desde **Tiempo y partidas**, continuá con el banco actual o fundá otra entidad con capital, sede, participación accionaria, modelo y semilla configurables. La opción de fundación abre una partida nueva previa confirmación.
- En **Depósitos**, abrí dos cuentas. En **Pagos y divisas**, elegí origen y destino para una transferencia o una compra POS. El ACH saliente utiliza una sola cuenta. Una referencia opcional evita duplicados entre los últimos 500 recibos.
- En **Créditos** se conservan la cartera original, la delegación y el programa educativo. **Cartera y mora** permite abrir contratos de cuota nivelada, consultar su cronograma, abonar, refinanciar, reestructurar y recuperar castigos. Un crédito vencido de esta mesa suspende los cobros hasta regularizarse o llegar al sexto cierre en mora.
- En **Estrategia y seguros** se configuran asesores, presupuesto, meta de liquidez, competencia y seguro externo de deuda. En **Pruebas de estrés** se puede comparar sin aplicar cambios o activar un escenario por un plazo.
- En **Contabilidad**, seleccioná una cuenta para consultar el mayor o exportá el diario CSV en HNL. **Análisis financiero** acumula cierres y exporta informes JSON. Para PDF usá la impresión del navegador.
- Las partidas heredadas conservan meses de 30 días. Al fundar podés elegir el calendario civil. Los cobros ordinarios se liquidan al cierre. El avance continuo se detiene al cambiar de sección. La junta puede destituir al gerente y ofrecerle otra entidad.

## Criterios del modelo

El diario registra cambios de saldos en centavos con débitos positivos y créditos negativos. Las operaciones manuales se registran al confirmar. Los cierres agrupan los movimientos por cuenta. Las diferencias de redondeo de hasta diez centavos van a una línea identificada. Las superiores se muestran como diferencias por investigar. El mayor conserva 1,000 asientos detallados y acumula el saldo anterior. Los reportes mensuales conservan 240 cierres. Las operaciones heredadas siguen calculándose con números de JavaScript.

La provisión de los nuevos créditos aumenta cada mes de mora en un sexto de la exposición sin cubrir por el 70 % del avalúo. En el sexto mes se aplica primero la garantía y después el seguro vigente. Solo el saldo restante se castiga. La pérdida del mes descuenta lo provisionado. El fideicomiso educativo permanece fuera de los activos propios.


## Controles del simulador

- Buscá **Registro de clientes** en el menú para dar de alta un titular, abrir una cuenta y solicitar un crédito. En **Delegación de crédito**, configurá la política o resolvé la solicitud. Si elegís autorización separada, disponés de 30 días para desembolsar.
- En **Comercios y POS** se gestionan terminales, débito y compras autorizadas. En **Tarjetas** se editan el importe de membresía, su consumo mínimo y los dos parámetros de puntos. El primer año es gratuito.
- **Dinero e inversiones** muestra la escalera de vencimientos. **Banca internacional** comparte el saldo de dólares con la mesa de pagos. Las monedas ajenas al HNL se revalúan al avanzar.
- En **Automatización** podés establecer decisiones sujetas a presupuesto, periodicidad y autorización. En **Tiempo y partidas** configurá las pausas antes del avance continuo o de más de 90 días. El informe queda allí al detenerse el reloj.
- **Indicadores e informes** permite agrupar la cartera, consultar las fórmulas y comparar contingencias. La simulación de pérdidas usa 10,000 escenarios independientes en un trabajador web y una copia de los datos de riesgo. No altera los préstamos ni la semilla de la partida.
- Usá los controles encima de cada tabla para seleccionar columnas, buscar, ordenar o exportar. Excel recibe un archivo XML de hoja de cálculo. Desde informes podés descargar gráficos PNG y el historial archivado por este navegador.

El guardado principal usa localStorage. El historial complementario se guarda en IndexedDB y se descarga por separado. El JSON de la partida lleva el estado para continuar y las ventanas recientes de detalle. Conservá el archivo histórico si vas a cambiar de navegador. Evitá editar la misma partida en dos pestañas. Si la copia ha cambiado, el juego suspende el guardado y permite exportar.

## Desarrollo y verificación

Desde la raíz del repositorio o del paquete de fuentes, con Node 22, ejecutá:

```sh
node banca-del-valle/build.mjs
node banca-del-valle/build.mjs --check
python -m http.server 8080 --directory banca-del-valle
```

Abrí http://localhost:8080/ si el navegador restringe los archivos locales. El HTML contiene la interfaz y toda la lógica de juego. No requiere un servicio bancario externo.

En el repositorio usá `npm ci`. En el paquete de fuentes basta instalar `npm install --no-save tsx` para probar el motor. Ejecutá `node --import tsx --test tests/bancaDelValle.test.ts`. Para probar la interfaz usá `python tests/bancaDelValle_browser.py` con Playwright para Python y Chromium en /usr/bin/chromium. La prueba abre una copia en un perfil temporal. La variable VALLE_HTML permite indicar la ruta de otro artefacto de la misma compilación.

Consultá la [matriz de las 36 secciones](MATRIZ.md) para revisar los supuestos y los límites de verificación.
