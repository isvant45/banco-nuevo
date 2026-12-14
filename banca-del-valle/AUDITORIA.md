> Documento histórico de la versión pública anterior. La rama de facultades usa exoneración estricta y su informe de pruebas propio.

# Banca del Valle · informe de auditoría del simulador

## Integración posterior del Laboratorio Core

La actualización conserva la base auditada `41a9a5a`. Se ejecutaron 293 pruebas del repositorio, incluidas 79 del simulador. Las ocho nuevas cubren topes y cotización, cupo y vencimiento, revisión crediticia, pagos, reclamos y recomendaciones, encaje y presupuesto al recargar, 24 cierres conciliados y límites de autoridad. La huella SHA-256 del HTML de producción es `1190a574dea35a6b903658d17d3a9251cff3cbb7f8d8268000b84a938d0ee928`. El informe siguiente corresponde a la versión anterior.

## Auditoría de la base

14 de diciembre de 2026. Referencia anterior f79c4d6. La huella SHA-256 del HTML de producción probado es `e6d6d0eac4115d6ca4e5f66ac2738929cc18c8b290a25514c69e67fabf9b689c`. El despliegue de GitHub Actions identifica el commit publicado.

## Resultado y alcance

En la [matriz de aceptación](ACEPTACION.md) hay evidencia de motor o navegador para **97 de los 100 controles locales**. Esta cifra mide la cobertura de escenarios seleccionados. **El dictamen de fidelidad ≥90 % queda abierto**. La auditoría exige además demostrar las condiciones críticas en todas las rutas. Persisten asientos agregados en operaciones heredadas, permisos de un solo jugador y excepciones sin una prueba independiente de interfaz por operación. El protocolo lo preparé a partir de los mínimos propuestos en la auditoría. No es una certificación externa.

- **Contabilidad H01.** La prueba de L 500 sin origen rechaza el asiento. Las transacciones nuevas identifican contrapartida, referencia, actor y fecha valor. Se verifica el auxiliar y se deshace el cambio si falla. Los cierres heredados permiten una línea identificada de redondeo hasta diez centavos. No hay reapertura autorizada de períodos anteriores.
- **Transferencias H02 y H08.** Una orden por L 1,000 queda en tránsito. La confirmación retira L 1,000 de caja. La solicitud de devolución deja esa caja intacta hasta el segundo folio. Se probaron la repetición, las ventanas, el día inhábil, el rechazo, el lote de importes diferentes y la ausencia de fondos. Las confirmaciones son manuales dentro del juego.
- **Divisas H03.** Se probaron ingresos de USD 1,000 en efectivo y L 2,700 equivalentes a USD 100. Con el cambio de 27 a 28, el descalce produce L 100 de pérdida. La cuenta mantiene sus unidades y equivalente. La separación completa entre ganancia realizada y no realizada por lote sigue pendiente.
- **Reloj y clientes H04, H05 y H12.** Una semana iguala siete días incluso recargando entre pasos. Desactivar autonomía suprime el flujo personal. Alta y edición rechazan identificaciones repetidas. Hay revisión sensible y caducidad. Los perfiles de operador son simulados y no autentican a varias personas.
- **Tarjetas H06 y H07.** L 9,999.99 generan L 600 de membresía. L 10,000 y L 10,000.01 exoneran. Se conserva el umbral inclusivo indicado por la usuaria. Se probaron la prima por cobrar de L 200, su contrapartida, cobro, remisión y anulación. La provisión y caducidad de puntos por lote no están completas.
- **Comercios H09.** Para L 2,200 se registraron L 2,048.20 por entregar, L 107.80 de reserva y L 44 de comisión. La red solo incrementa caja al confirmar. Se probó el contracargo previo al abono.
- **Grupo H10.** La incorporación elimina L 10.2 millones de acciones sin crear caja. Incluye auxiliares agregados de la adquirida y participación de terceros. La fusión exige un balance disponible. Faltan contratos individuales completos y eliminaciones de todas las relaciones intragrupo.
- **Liquidez H11.** El faltante queda como obligación vencida. La línea explícita de L 30,000 requiere L 40,000 de colateral. Se probó el bloqueo del segundo uso y el pago posterior de obligaciones. El saldo vencido se agrupa al cierre.
- **Crédito.** Se ejercitó la secuencia de L 100,000 depositados, L 20,000 abonados, L 1,000 de transferencia y L 941.47 de cuota. El depósito quedó en L 118,058.53 y la cartera en L 19,258.53. La cuota incluyó L 200 de intereses y no creó caja. La garantía de un expediente nuevo se adjudica antes de realizarse. La mora y las provisiones siguen un modelo mensual simplificado. Falta una prelación configurable para todos los pagos parciales.

## Evidencia reproducible

Con Node 22, ejecutar `npm ci`, `npm run lint`, `npm test`, `npm run build -- --base=/banco-nuevo/` y `npm run valle:check`. Pasaron 285 pruebas del repositorio, incluidas 71 del motor. Para obtener la numeración de abajo, ejecutar `node --import tsx --test --test-reporter=tap tests/bancaDelValle.test.ts` por separado.

**N** corresponde a `VALLE_HTML=dist/index.html python tests/bancaDelValle_browser.py`. Chromium recorrió 45 pantallas en dos anchos, hizo la prueba de oro y comparó la partida y todos los registros de la copia restaurada. Solo cambia el identificador de almacenamiento. El navegador usó HTTP local con perfil temporal. No se utilizaron datos personales ni se comprobó un teléfono físico.

Cada posición de la última columna se corresponde con el control en el mismo orden en ACEPTACION.md. Una prueba integral puede contener varias aserciones. Cada control cuenta como máximo una vez. La raya identifica los controles sin evidencia suficiente.

| Dominio | Con evidencia | Peso | Pruebas por orden de control |
|---|---:|---:|---|
| Libro | 19 | 20 | 71 41 42 42 40 71 71 41 33 67 43 54 54 71 16 41 42 - 41 16 |
| Crédito | 18 | 18 | 41 69 33 57 57 41 67 65 25 41 41 12 12 66 13 56 13 13 |
| Pagos | 15 | 15 | 41 41 44 41 44 43 63 70 43 41 43 43 52 53 54 |
| Captación | 11 | 12 | 41 41 - 23 55 55 55 64 55 69 22 22 |
| Tesorería | 10 | 10 | 51 51 51 51 36 45 68 45 27 31 |
| Tarjetas | 8 | 8 | 62 62 7 9 10 48 49 49 |
| Gobierno | 7 | 7 | 47 47 47 47 47 2 5 |
| Continuidad | 5 | 5 | 32 20 43 N 59 |
| Mercado | 4 | 5 | 46 15 50 67 - |


Quedan sin puntuar la reapertura autorizada, el bloqueo de cuenta por sí solo con todas las vías de retiro y el estado consolidado completo. El control 20 de pruebas valida un saldo manipulado antes de admitir la partida. La prueba 61 también migró una copia de la publicación anterior con una orden en tránsito.

## Índice de pruebas ejecutadas

1. Educación con promedio 69.999
2. Educación con promedio 69.9999
3. Educación con promedio 70
4. Educación con promedio 70.001
5. Desembolso atómico y comisión mensual separada
6. Renovación anual con consumo 9999.99
7. Renovación anual con consumo 10000
8. Renovación anual con consumo 10000.01
9. Cancelar antes de renovar
10. Copia v4, puntos e Incrementa
11. Renovación en cuotas conserva el saldo tras recargar
12. Cuota nivelada, gracia, prepago y refinanciamiento
13. Provisión, ejecución al 70 %, castigo y recuperación sin duplicación
14. Pagos internos, POS, ACH y divisas concilian sin ingresos ficticios
15. Tiempo, reproducción tras recarga y escenarios
16. Horizontes mensuales hasta veinte años, integridad del libro
17. Fundación sin cartera, competencia, presupuesto y tesorería
18. Seguro de deuda cubre solo el saldo sin garantía al sexto mes
19. Mercado fijo, alza y baja, diferencial negativo, contratos variables y estrés
20. Fórmulas financieras y alteración de saldos en el archivo
21. Aportes y dividendos explican las variaciones patrimoniales
22. Tasa vinculada conserva el diferencial al tocar el piso y el techo
23. Plazo de siete días, bloqueo, retención, renovación y vencimiento
24. Transferencia reservada, reversión única y rechazo de referencia duplicada
25. Crédito delegado, consentimiento manual, ponderaciones y cobro de cuota
26. Métodos de amortización y gracia total extinguen el saldo
27. Mercado de dinero, moneda extranjera, encaje, liquidación y venta
28. Reglas condicionales, límites de presupuesto y prioridades
29. Bisiesto, efectos de nómina, oficina, tecnología, publicidad y competencia
30. Grupo, seguro y fideicomiso mantienen separados los fondos
31. Simulación de estrés aislada y cartera agregada de un millón
32. Una partida guardada por la edición v4 conserva cada campo tras dos cargas
33. Desembolso interno de L 100,000 aumenta crédito y depósitos por igual
34. Distribución de pérdidas con exposición cierta, nula y condicional
35. El reloj detiene un avance prolongado ante solicitudes y guarda su informe
36. La mesa de divisas y banca internacional comparten los USD y su reserva
37. Recesión, inflación, corrida, devaluación y expansión alteran el cierre
38. Pérdida extrema termina el mandato y el cierre rentable eleva capital
39. Quiebra de un competidor y mora total en la cartera nueva
40. Una orden fallida revierte también las partidas del diario
41. Oro 1 · depósito, desembolso, ACH confirmado y pago propio con recarga
42. H01 · el libro rechaza operaciones incompletas incluso sin formulario
43. Oro 2 · H02 y H08 · tránsito, ventanas, recarga y devolución confirmada
44. Receptor bloqueado devuelve tránsito y cancelar libera la retención
45. H03 · USD efectivo y equivalente HNL tienen contrapartidas diferentes
46. H04 · misma semana, siete días independientes y una recarga intermedia
47. H05 y H12 · identidad única, autorización sensible y autonomía apagada
48. H07 · primas pendientes, cobro, remisión y anulación sin doble pago
49. H09 · POS reconoce red, comercio y retención antes de cobrar
50. H10 · fusión elimina la inversión e incorpora balance sin crear efectivo
51. H11 · déficit, deuda garantizada con recorte del 25 % y pago efectivo
52. Planilla con importes individuales, repetición y conflicto de lote
53. Calendario civil, fin de semana y feriado trasladan órdenes a día hábil
54. Arqueo con diferencia espera segunda firma, conserva fecha y autor
55. Bases 360 y 365, pignoración y tasa de contrato protegida
56. Adjudicación de expediente nuevo conserva el bien hasta la subasta
57. Expediente autorizado caduca y el límite de concentración impide el desembolso
58. Corte congelado, captura parcial y expiración del remanente
59. Conflicto de almacenamiento entre pestañas conserva la escritura ajena
60. Contracargo de lote sin abono elimina obligaciones y no genera caja
61. Actualización f79c4d6 · conserva saldo, tarifas y ACH pendiente sin autoliquidar
62. H06 · exoneración inclusiva en centavos con membresía de L 600
63. BCH-TR liquida en bruto y el rechazo reintegra sin retirar efectivo
64. Plazo contratado en día hábil vence el lunes tras fin de semana
65. Cartera colocada en efectivo sin liquidez queda pendiente
66. Mora identifica la primera cuota vencida y separa estimación de provisión
67. Cartera sintética diferenciada y trazabilidad de principal recuperado
68. Saldos por divisa, posición corta y variación al revaluar el pasivo
69. Vencimiento variable, precio contratado y expediente sin ingresos suficientes
70. Orden sin liquidez y confirmación fuera de secuencia no afectan el depósito
71. Diario de apertura, cierres y comprobantes conservan numeración y referencias
