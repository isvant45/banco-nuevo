# Banca del Valle · Carrera y Mercado

Entrega local basada en el commit 3f5fca4 de isvant45/banco-nuevo. La versión publicada permanece intacta. Usá únicamente datos ficticios.

## Empezar

Abrí Banca-del-Valle.html en un navegador moderno. Para usar la configuración probada de almacenamiento local, colocá el HTML en una carpeta vacía, ejecutá allí `python3 -m http.server 8765 --bind 127.0.0.1` y visitá http://127.0.0.1:8765/Banca-del-Valle.html. Conservá el mismo puerto y perfil de navegador.

Para probar la campaña entrá a **Carrera y Mercado → Campaña independiente**. Tendrás una titular con Planilla. La campaña usa su propio guardado, respaldo y archivo histórico. Para volver elegí **Volver a la partida**.

Para migrar, exportá **Mi partida → Copia completa con historial** desde el origen. Guardá ese archivo intacto y usá **Importar** en la copia local. La partida de mercado se guarda en valle-mercado-v1 y la campaña en valle-mercado-campana. Evitá importar esta versión sobre una más antigua.

## Qué cuenta el banco

- **Abrir cuenta** busca por ID. Podés elegir una ficha o registrar un titular simulado. Una vez elegido, la ficha muestra la principal y los productos ligados a su ID. **Agregar producto** solo crea un modelo.
- **Cambiar categoría** conserva el contrato operativo, número, antigüedad, movimientos, saldo y beneficios de planilla. Se registra la transición. **Contratar cuenta adicional** permite mantener dos productos operativos distintos para una persona. La cuenta adicional también entra al gráfico. Cada titular puede tener una sola principal.
- El contador de principales y el de cuentas operativas son distintos. Una tarjeta no agrega cuentas. El certificado aporta saldo una vez y se muestra separado de la disponibilidad. La captación simulada sin titulares permanece agregada.
- El resumen del banco sigue visible con los filtros. Pulsá una barra para ver su subtotal, cambiá de moneda y ordená tocando los encabezados. Si un cliente registrado aún no tiene división, se muestra en Personas. La asignación se puede cambiar desde la ficha. Una cuenta sin ID se muestra sin verificar.
- En datos antiguos con varias operativas, elegí la principal desde **Revisión de cuenta principal**. Las fichas duplicadas se integran solo al confirmar una identidad coincidente verificada y vigente. El nombre nunca basta. Se conserva una copia de la ficha anterior. El historial de cierres registra las bajas desde esta versión.

## Campaña y mercado

Desde la ficha de la titular elegí una tarjeta, contratá un plazo o revisá su progreso. La división del cliente, el nivel de la tarjeta y la categoría de cuenta se gestionan por separado. Los requisitos editados se aplican a contratos nuevos. Una oferta aceptada espera su fecha efectiva. La capacidad se comprueba de nuevo antes de un aumento. Elegir una categoría no modifica el cupo.

En la mesa solicitá fondeo de L 5,000 a seis meses, aceptá la oferta y liquidala al llegar la fecha valor. Para evaluar una adquisición, consultá los balances antes de ofertar y elegí Participación. Podés retirarte antes de aceptar. Una compra del 51 % puede dar control. La integración posterior se realiza desde la gestión de entidades. La reputación de las misiones se evalúa al cerrar el mes.

La mesa utiliza precios y límites simulados. Los saldos intragrupo se eliminan cuando hay una deuda identificada con la entidad adquirida. El balance agregado de rivales carece de concentración por depositante y detalle de contingencias. La pantalla lo indica. Las operaciones de compra de cartera se evalúan por un crédito individual, sin importar lotes externos. La línea PyME calcula disponibilidad con las disposiciones vigentes. No se modela un contrato marco de crédito independiente. La atribución trimestral conserva el residual del Modo Experto.

## Comprobaciones

La carpeta de entrega contiene los registros de salida. Las pruebas de navegador usaron Chromium contra HTML local. El ensayo de migración simuló el origen de Pages, sin acceder al guardado real. Las pruebas combinan interacción visible y llamadas al motor desde el navegador.

| Registro | Resultado |
|---|---|
| cuentas.txt | 100 Planilla y 260 Élite pasaron a 99 y 261. Permanecieron 360 cuentas y L 68,164,620. El filtro inicial devolvió 100 cuentas. La agrupación por división devolvió cinco grupos de 72. |
| motor.txt | 339 pruebas del repositorio aprobadas. Incluyen tres líderes distintos, repetición por ID, un cliente con dos cuentas y un préstamo, cierre, revisión de homónimos, límites del CFO, cashback, carta en USD y eliminación de L 5,000 de deuda intragrupo al fusionar. |
| campana.txt | Apertura, creación de modelo, ascenso con puntos, rechazo, capacidad insuficiente, devolución, límite menor, contraoferta vencida, garantía comprometida, sindicación, reintento, compra, filtro, recarga y restauración. |
| migracion.txt y navegador.txt | Estado previo íntegro, dos pestañas y restauración completa del archivo. |
| carrera.txt | 252 cierres y cinco cambios de entidad con conciliación. |
| tipos.txt y build.txt | Comprobación de tipos y compilación. |

No se ensayó cada combinación de producto, división, licitación o negociación. El resultado de una simulación no representa una decisión de crédito real.

## Repetir las pruebas

Desde la raíz del repositorio con Node 24, Python, Playwright y Chromium instalado en /usr/bin/chromium, extraé el HTML anterior del historial de Git.

```sh
git show 3f5fca4:banca-del-valle/index.html > /tmp/mercado-prev.html
npm ci
npm run build -- --base=/banco-nuevo/
npm run lint
npm test
node --import tsx tests/expertoMigracion.ts /tmp/mercado-prev.html
node tests/expertoCarrera.mjs
python3 tests/cuentas_browser.py
python3 tests/mercado_browser.py /tmp/mercado-prev.html
VALLE_HTML=dist/index.html python3 tests/bancaDelValle_browser.py
```
