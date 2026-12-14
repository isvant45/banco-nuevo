# Banca del Valle · edición portátil

Abrí **Banca-del-Valle.html** (en el repositorio, **banca-del-valle/index.html**) en un navegador moderno con JavaScript. Ese archivo contiene la aplicación y su código fuente. Funciona sin servidor ni instalación. No envía dinero ni se conecta a bancos reales. Las tasas, el riesgo y las decisiones regulatorias son supuestos educativos.

## Facultades y continuidad de partidas

[GitHub Pages](https://isvant45.github.io/banco-nuevo/) usa las mismas claves de guardado y archivo histórico de la versión anterior, `valle-gestion-4` y `valle-archivo`. Abrí el juego en el mismo navegador y perfil para continuar. El HTML portátil sigue usando almacenamiento independiente. Para trasladar una partida, exportá la copia completa con historial en el origen e importala en el destino.

En **Delegación de crédito** abrí Nueva regla, elegí responsable, moneda, vigencia, modo, límites y agenda. Probar simula la cola pendiente sin escribir. Guardar borrador no autoriza. Activar comienza una nueva versión. Las políticas heredadas ambiguas requieren revisión. La mesa rápida registra el expediente y deja la decisión en la bandeja. Una firma de Dirección y una segunda firma de Operaciones representan roles de una sola persona en el navegador.

El reloj simulado usa UTC−6. Al cerrar el navegador no se ejecutan trabajos. En **Automatización** se pueden probar las cinco mesas sobre una copia temporal. La meta de liquidez genera una propuesta. Para desembolsar una línea se requiere autorización explícita y garantía suficiente. Los horarios de ACH y BCH-TR son supuestos didácticos.

## Conservar una partida

1. Antes de cambiar de dispositivo, navegador o ubicación del HTML, exportá la partida desde **Mi partida**. El navegador puede separar el almacenamiento por dirección e incluso por archivo.
2. Abrí la versión nueva. Si la partida no aparece, elegí **Mi partida → Importar** y seleccioná el JSON anterior o una copia JSON comprimida con gzip.
3. Revisá los saldos y las tasas. El libro comienza con los saldos recibidos. Conserva los informes anteriores sin inventar asientos retroactivos.
4. Usá **Tiempo y partidas** para guardar tres copias locales. Al restaurar, importar o fundar otra entidad se guarda una copia de respaldo rotativa. Conservá también un archivo externo. El almacenamiento local tiene una cuota y se pierde al borrar datos del navegador.

## Centro de mando

Los accesos del inicio abren cuatro secciones de la misma partida. Se conserva la clave de guardado anterior.

- **Responsables** permite ejecutar una mesa o activar su programación. Crédito y Riesgos revisa solicitudes según la política vigente. Las decisiones de comité o del jugador se escalan. Las contrapropuestas dejan intacto el importe solicitado. Un crédito con autorización separada se desembolsa desde Delegación de crédito.
- **Finanzas** usa solo el excedente de caja sobre el encaje. Si hay obligaciones vencidas, el tiempo se detiene. Recuperá liquidez y ejecutá Finanzas o reanudá con esa mesa activa. El tope diario persiste al recargar. Podés pagar el resto manualmente en Control de operaciones.
- **Operaciones** procesa órdenes internas autorizadas y revisa las externas cada día. Una orden externa requiere confirmación manual de la red simulada. **Mercadeo** recomienda sin cambiar tasas y **Asesoría** asigna prioridad y vencimiento a reclamos abiertos.
- **Control de operaciones** reúne conciliación, reservas, compensación, devoluciones, saldos POS, primas y obligaciones. Los pagos de primas conservan el circuito de cobro y remisión de la auditoría.
- **Transferencias** muestra el total por lote y el saldo previsto antes de reservar. El máximo por operación es el equivalente a USD 200 millones inclusive. Las órdenes conservan el cambio de registro. Pueden aplicarse límites menores por canal, producto, cupo o saldo.
- **Tarjetas y cupos** muestra las retenciones y el disponible previsto. El primer año sigue gratis y solo superar el umbral de renovación exonera la membresía. Igualarlo genera el cargo configurado.

## Recorrido sugerido

- Desde **Tiempo y partidas**, continuá con el banco actual o fundá otra entidad con capital, sede, participación accionaria, modelo y semilla configurables. La opción de fundación abre una partida nueva previa confirmación.
- En **Depósitos**, abrí dos cuentas. En **Pagos y divisas**, elegí origen y destino para una transferencia o una compra POS. El ACH saliente utiliza una sola cuenta. Una referencia opcional evita duplicados entre los últimos 500 recibos.
- En **Créditos** se conservan la cartera original, la delegación y el programa educativo. **Cartera y mora** permite abrir contratos de cuota nivelada, consultar su cronograma, abonar, refinanciar, reestructurar y recuperar castigos. Un crédito vencido de esta mesa suspende los cobros hasta regularizarse o llegar al sexto cierre en mora.
- En **Estrategia y seguros** se configuran asesores, presupuesto, meta de liquidez, competencia y seguro externo de deuda. En **Pruebas de estrés** se puede comparar sin aplicar cambios o activar un escenario por un plazo.
- En **Contabilidad**, seleccioná una cuenta para consultar el mayor o exportá el diario CSV en HNL. **Análisis financiero** acumula cierres y exporta informes JSON. Para PDF usá la impresión del navegador.
- Las partidas heredadas conservan meses de 30 días. Al fundar podés elegir el calendario civil. Los cobros ordinarios se liquidan al cierre. El avance continuo se detiene al cambiar de sección. La junta puede destituir al gerente y ofrecerle otra entidad.

## Cambios de la auditoría

- **Caja y transferencias** muestra las órdenes reservadas y en tránsito. Para un ACH externo, avanzá hasta la ventana indicada y registrá la respuesta de la red simulada con un folio ficticio único. Si ya se liquidó, solicitá la devolución y registrá otro folio al confirmarla. El banco no recibe efectivo por la mera solicitud.
- **Cobranza y garantías** permite pagar la cuota desde un depósito del titular. La cuota pagada no se cobra de nuevo al cierre. En la mesa rápida enviá a evaluación una solicitud con destino a caja o elegí una cuenta existente con el nombre exacto del titular.
- **Comercios y POS** permite conciliar cada lote, solicitar el contracargo antes del abono y liquidar las primas de tarjeta. Los lotes quedan pendientes mientras la red no confirme. La reserva se libera pasado su plazo.
- **Registro de clientes** usa datos ficticios. No ingresés documentos, cuentas ni datos personales reales. Si aparece revisión pendiente, verificá la identidad mediante el rol simulado de cumplimiento antes de contratar.
- **Dinero e inversiones** muestra las obligaciones que quedaron sin fondos. Podés obtener financiación o pedir una línea garantizada y luego pagar esas obligaciones. Los horarios, recortes, límites y permisos son supuestos del juego.

Ver [informe de la auditoría](AUDITORIA.md) y [protocolo de aceptación](ACEPTACION.md).

## Criterios del modelo

El diario registra cambios de saldos en centavos con débitos positivos y créditos negativos. Las operaciones manuales se registran al confirmar. Los cierres agrupan los movimientos por cuenta. Las diferencias de redondeo de hasta diez centavos van a una línea identificada. Las superiores bloquean el asiento. Un comprobante explícito exige igualdad exacta entre debe y haber. Un período cerrado queda bloqueado. El mayor conserva 1,000 asientos detallados y acumula el saldo anterior. Los reportes mensuales conservan 240 cierres. Las operaciones heredadas siguen calculándose con números de JavaScript.

En la cartera anterior se conserva la regla de seis meses y recuperación del 70 %. Los expedientes nuevos admiten plazos de ejecución, porcentaje de realización, gravámenes y costes. Un bien adjudicado entra en inventario. El efectivo llega al subastarlo. Solo el saldo restante se castiga. La pérdida del mes descuenta lo provisionado. El fideicomiso educativo permanece fuera de los activos propios.


## Controles del simulador

- Buscá **Registro de clientes** en el menú para dar de alta un titular, abrir una cuenta y solicitar un crédito. En **Delegación de crédito**, configurá la política o resolvé la solicitud. Si elegís autorización separada, disponés de 30 días para desembolsar.
- En **Comercios y POS** se gestionan terminales, débito y compras autorizadas. En **Tarjetas** se editan el importe de membresía, su consumo mínimo y los dos parámetros de puntos. El primer año es gratuito.
- **Dinero e inversiones** muestra la escalera de vencimientos. **Banca internacional** comparte el saldo de dólares con la mesa de pagos. Las monedas ajenas al HNL se revalúan al avanzar.
- En **Automatización** podés establecer decisiones sujetas a presupuesto, periodicidad y autorización. En **Tiempo y partidas** configurá las pausas antes del avance continuo o de más de 90 días. El informe queda allí al detenerse el reloj.
- **Indicadores e informes** permite agrupar la cartera, consultar las fórmulas y comparar contingencias. La simulación de pérdidas usa 10,000 escenarios independientes en un trabajador web y una copia de los datos de riesgo. No altera los préstamos ni la semilla de la partida.
- Usá los controles encima de cada tabla para seleccionar columnas, buscar, ordenar o exportar. Excel recibe un archivo XML de hoja de cálculo. Desde informes podés descargar gráficos PNG y el historial archivado por este navegador.

El guardado principal usa localStorage. El historial complementario usa IndexedDB. En Tiempo y partidas, la opción Copia completa con historial reúne la partida y ese archivo con una suma de verificación SHA-256. Usá Importar para restaurar la copia en un espacio nuevo. El JSON de la partida lleva el estado para continuar y las ventanas recientes de detalle. Conservá el archivo histórico si vas a cambiar de navegador. Evitá editar la misma partida en dos pestañas. Si la copia ha cambiado, el juego suspende el guardado y permite exportar.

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
