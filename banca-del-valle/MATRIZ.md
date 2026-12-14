> Documento histórico de la versión pública anterior. La rama de facultades usa exoneración estricta y su informe de pruebas propio.

# Banca del Valle · matriz e informe de verificación

Una sola aplicación integra las 36 áreas del diseño en 45 pantallas. Cada fila indica el alcance que se implementó y la evidencia disponible. «Probada» se refiere al recorrido indicado. «En desarrollo» identifica un modelo parcial o una verificación insuficiente. No se certifica que todas las combinaciones del diseño estén completas.

Consultá la [verificación posterior a la auditoría](AUDITORIA.md) para ver las limitaciones actuales y los resultados de cada grupo.

## Resultados reproducibles

- **M** · Motor. Node 22 ejecutó 71 pruebas del script real del HTML con un documento mínimo y almacenamiento aislado. Las 71 pasaron. Se verificaron asientos, mayores y auxiliares. Se llegó a los meses 1, 6, 12, 24, 60, 120 y 240 con una estrategia controlada que ajusta reputación. Una mala estrategia puede causar destitución.
- **N** · Navegador. Chromium con Playwright recorrió las 45 pantallas a 1280 y 390 píxeles en el HTML descargable y la compilación de producción. No detectó excepciones ni desbordamiento horizontal del documento. Se comprobó la sintaxis de las acciones en línea visibles en el DOM y se ejecutaron los recorridos de tests/bancaDelValle_browser.py. No se pulsó cada combinación posible. La prueba usó HTTP local. La política de Chromium bloqueó abrir file:// directamente.
- **V** · Compatibilidad. Se creó una copia con un cierre y una tarjeta personalizada mediante el HTML anterior de Git. Los valores de todos los campos originales se conservaron tras recargar. Se repitió la comparación en dos cargas con tests/fixtures/valle-v4.json. No se manipuló una partida personal.
- **R** · Repositorio. Las 285 pruebas de npm test, incluidas las 71 anteriores, pasaron sin omisiones. Pasaron la comprobación TypeScript, Vite para la ruta /banco-nuevo/, la comparación del HTML generado y git diff --check. El resultado de producción contiene un solo index.html.

## Reglas obligatorias

| Operación | Resultado comprobado |
|---|---|
| Educación | 69.999 y 69.9999 rechazados. 70.000 y 70.001 aprobados. La comparación decimal precede a la verificación de fondos. |
| Desembolso | Se probó la falta de recursos del fondo y de caja, el aviso por fuente, el reintento y la ausencia de duplicados. L 20,000 se separan en L 10,000 del fondo y L 10,000 de principal bancario. |
| Administración | Una comisión de L 66,600 sobre L 9,990,000 al 8 % anual dividido entre doce. No se repite al recargar. Se verificaron los intereses sobre la parte del banco. |
| Membresía | Año uno gratuito. Con mínimo L 10,000 se cobra a L 9,999.99 y se exonera a L 10,000 y L 10,000.01. Se probaron el año tres, cuotas, recarga y cancelación. |
| Puntos | Con USD 2 por punto y L 0.50 por punto, USD 20 producen 10 puntos por L 5. Los dos valores, la membresía y el mínimo se editaron y persistieron. |
| Incrementa | La caída del mercado de 6 % a 4 % mueve los topes de Básica de 6 % a 4 % y Élite de 9 % a 7 %. |

## Seguimiento por sección

Los archivos de la columna de implementación están en banca-del-valle/src. El núcleo común es core.js y la integración de los nuevos auxiliares está en platform.js.

| Sección | Estado | Implementación y dependencias | Prueba y resultado | Pendiente o límite |
|---|---|---|---|---|
| 1 Principios | Probada | Núcleo, saldos, diario y autorizaciones | M abono interno de L 100,000 aumenta préstamos y depósitos sin tocar caja ni patrimonio | Hay cierres agrupados |
| 2 Fundación | Probada | enterprise.js, licencia, socios, identidad, semilla y calendario | M apertura vacía, N fundación y recarga correctas | Validar cada combinación de modelo y régimen |
| 3 Economía | En desarrollo | economy.js, inflación, PIB, empleo, consumo y tipo de cambio | M cinco choques cambiaron indicadores en la dirección esperada | Series derivadas y parámetros educativos sin calibración histórica |
| 4 Banco central | En desarrollo | economy.js, política, reservas y financiación de emergencia | M tasas y línea automática conciliadas | Regla monetaria mensual simplificada |
| 5 Competencia | En desarrollo | economy.js, 24 balances rivales, precios, expansión y fusiones | M población y quiebra de un rival correctas | No se probó cada estrategia de absorción |
| 6 Clientes | En desarrollo | clients.js, personas, empresas, relaciones y cohortes | N alta y dos cuentas, M un millón agregado | No se simula un millón de expedientes completos |
| 7 Captación | Probada | clients.js, cuentas, plazos, saldos medios y tarifas | M plazo de 7 días, bloqueo, impuesto y vencimiento correctos | No se probaron todas las plantillas ni renovaciones |
| 8 Tasas | Probada | clients.js, referencia, margen, topes, desfase y revisión | M alza, baja, estabilidad y contratos fijos y variables correctos | Falta combinar cada frecuencia con cada producto |
| 9 Crédito | En desarrollo | credit.js, tarifario, desembolso, planes y garantías | M nueve métodos, gracia, tasa cero y prepagos correctos | Las familias comparten motor y periodicidad mensual |
| 10 Central de riesgos | En desarrollo | credit.js, pesos por producto, PD, LGD, exposición y deterioro | M pesos suman 100, mora grave da PD 1 | Historial externo modelado por variables del titular |
| 11 Delegación | Probada | credit.js, reglas, niveles, cola y autorización | M rechaza solapamiento y doble desembolso, N corrige documentación y desembolsa | Falta verificar cada nivel y excepción |
| 12 Tarjetas | Probada | Núcleo y operations.js, crédito, débito, cortes y puntos | M y V reglas obligatorias, N emisión y compra de débito | Falta ciclo completo de todos los tipos de fraude y reclamo |
| 13 POS | En desarrollo | operations.js, terminal, coste, reserva y liquidación | N afiliación y ventas tras el cierre correctas | Volumen diario agregado |
| 14 Tesorería | Probada | treasury.js, fondeo, plazos, encaje y escalera | M contratación, vencimiento y conciliación correctos | Falta verificar todas las contrapartes y garantías |
| 15 Inversiones | En desarrollo | Núcleo y treasury.js, bolsa, curva, descuento y venta | M instrumento a 7 días conciliado, N negociación | Instrumentos especializados comparten valoración de cupón único |
| 16 Internacional | En desarrollo | treasury.js, posiciones, conversión y cobertura | M dos mesas comparten USD y reserva, N segunda divisa | Permutas y contratos documentarios simplificados |
| 17 Caja | Probada | operations.js, bóveda, efectivo, órdenes y reservas | M referencia duplicada y reversión, N liquidación correctas | Los canales comparten compensación simulada |
| 18 Mora | Probada | Núcleo y credit.js, provisión, castigo, recupero y póliza | M ejecución al 70 % y recuperación sin pérdida doble | Verificar cada gestión judicial y adjudicación |
| 19 Contabilidad | En desarrollo | Núcleo, platform.js y reports.js, mayor y estados | M conciliación hasta 240 cierres, N diario CSV correcto | Asientos por variación agregada, consolidación y notas simplificadas |
| 20 Fórmulas | En desarrollo | Núcleo y reports.js, calculadora e indicadores | M cálculos financieros, N siete resultados de calculadora | Redondeo en centavos al contabilizar, cálculos intermedios en coma flotante. Duración y financiación aproximadas |
| 21 Riesgos | En desarrollo | reports.js, 17 contingencias y distribución de pérdidas | M escenarios sin mutación, N trabajador de 10,000 escenarios ejecutado | Impagos independientes, sin matriz de correlación sectorial |
| 22 Personal | En desarrollo | enterprise.js, selección, nómina, desempeño y gestión | M contratación y cierre conciliados | Falta verificar cada puesto y medida laboral |
| 23 Expansión | En desarrollo | enterprise.js, ubicaciones, contratos y operación | M apertura y N instalación correctas | Inmuebles y cobertura geográfica agregados |
| 24 Marketing | En desarrollo | enterprise.js, campañas, reputación y adquisición | M campaña generó altas, N lanzamiento correcto | Atribución de clientes estimada por campaña |
| 25 Tecnología | En desarrollo | enterprise.js, proyectos, disponibilidad y coste | M inversión entró en servicio, N alta correcta | Falta probar todas las contingencias de continuidad |
| 26 Regulación | En desarrollo | enterprise.js, límites, revisiones, multas y expedientes | M insolvencia terminó el mandato, N acceso al módulo | Reglamento ficticio, falta probar cada sanción |
| 27 Grupo | En desarrollo | Núcleo y enterprise.js, aportes, dividendos, compras y filiales | M patrimonio y ecuación de filial correctos, N constitución persistió | Consolidación sin eliminaciones intercompañía completas |
| 28 Seguros y fondos | Probada | Núcleo y enterprise.js, educación, pólizas y mandatos | M cobertura, comisiones y fondos separados, N emisión correcta | Ramos externos comparten intermediación |
| 29 Automatización | Probada | enterprise.js, condiciones, presupuestos, enfriamiento y propuestas | M límite y no repetición, N regla con decisión registrada | Falta prueba combinatoria de prioridades |
| 30 Sucesos | En desarrollo | economy.js, eventos con probabilidades, impacto y respuesta | M choques y quiebra correctos, N abre historial | Falta forzar cada evento y su respuesta |
| 31 Panel | Probada | layout.html, app.js y reports.js, navegación y análisis | N dos anchos, tema, búsqueda, XML para Excel y PNG correctos | Sin teléfono físico ni auditoría completa de accesibilidad |
| 32 Tiempo | Probada | Núcleo y platform.js, civil, 30/360, pausas e informe | M bisiesto y 240 meses, N pausa por autorización en avance de 24 meses | Feriados limitados y contratos mensuales. El ensayo largo usa cierres controlados |
| 33 Persistencia | Probada | Núcleo, app.js y platform.js, copias, gzip, JSON e IndexedDB | V migración, N restauración e importación correctas | La copia completa incluye IndexedDB. Persisten los límites de almacenamiento del navegador |
| 34 Arquitectura | En desarrollo | Once módulos, generación HTML, trabajador y control de escritura | M reversión y cohortes, R compilación correcta | Sin prueba de carga de un millón de contratos ni concurrencia distribuida |
| 35 Verificación | En desarrollo | tests/bancaDelValle.test.ts, fixture y prueba de navegador | M, N, V y R aprobadas en los entornos indicados | Pendientes todos los botones en cada estado, dispositivos físicos y apertura file:// |
| 36 Entrega | Probada | build.mjs, guía, matriz, código y pruebas | R compara el HTML con sus fuentes | Sin publicación externa. Los pendientes anteriores siguen vigentes |
