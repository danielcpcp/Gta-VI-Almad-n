const rooms=[
{
 title:'Renombrar sin fiarte de las etiquetas',badge:'MISIÓN 01 · ARCHIVO CENTRAL',skill:'Clasificación y nomenclatura',story:'Se han mezclado ocho documentos con nombres engañosos, metadatos contradictorios y un duplicado. No basta con buscar una palabra: hay que reconstruir un inventario fiable.',
 evidence:`ARCHIVO FICTICIO · Carpeta de entregables de Navidad
Política obligatoria: nombre nuevo AREA_TIPO_AAAAMMDD_PROYECTO_VN.EXT; todo en mayúsculas, sin tildes. Los tipos permitidos son ACTA, INFORME, PROPUESTA y PRESUPUESTO. El tipo lo determina la finalidad del texto; el área, fecha, proyecto y versión se leen del contenido, NO del nombre anterior. Mantén la extensión original. Si dos archivos tienen contenido exactamente idéntico, conserva el ID menor como ejemplar canónico y marca el otro «DUPLICADO_DE_[ID]», sin asignarle un nombre de archivo nuevo.

F01 · «final_bueno.docx». Contenido: Se registran asistentes, acuerdos y tareas de la reunión del proyecto AURORA, área Compras, realizada el 03/12/2026. Edición 2. Punto aprobado: tres pedidos. Texto íntegro A.
F02 · «notas.xlsx». Contenido: Informe de indicadores energéticos y sus desviaciones en BOREAL. Unidad responsable Energía. Fecha de emisión 28/11/2026. Versión 4. Se incluyen gráficos y KPIs.
F03 · «contrato_OK.pdf». Contenido: Documento que oferta un alcance y precio para HELIOS; NO es contrato firmado. Unidad Comercial. Fecha oficial de emisión 05/12/2026. Tercera versión. Incluye condiciones comerciales y entregables.
F04 · «acta_copia.docx». Contenido: Se registran asistentes, acuerdos y tareas de la reunión del proyecto AURORA, área Compras, realizada el 03/12/2026. Edición 2. Punto aprobado: tres pedidos. Texto íntegro A. [Contenido exactamente idéntico a F01, sin diferencias].
F05 · «propuesta_vieja.docx». Contenido: El documento analiza incidencias, exposición y controles de HELIOS. Área Operaciones. Emitido el 07/12/2026, versión 1. Su propósito es informar de riesgos, no ofertar.
F06 · «diciembre.xlsx». Contenido: Previsión de partidas presupuestarias del proyecto POLAR. Área Finanzas. Fecha de documento 08/12/2026. Edición 2. Hoja de costes aprobados.
F07 · «resultados_v9.pdf». Contenido: Informe de verificación de consumos del proyecto AURORA. Área Energía. Fecha oficial del documento 06/12/2026. Versión vigente del propio documento: 1; el 9 del nombre es una etiqueta antigua.
F08 · «borrador.docx». Contenido: Acuerdos tomados en reunión de compras para POLAR el 09/12/2026. Versión 1. Responsables, plazos y asistentes incluidos.`,
 mission:'Con Copilot crea una tabla con los ocho IDs, tipo real, nombre propuesto o marca de duplicado, motivo y cualquier riesgo de renombrado. Separa metadatos fiables de etiquetas engañosas; prepara un plan de renombrado sin sobrescrituras. Luego introduce tres comprobaciones.',
 prompt:'Actúa como responsable de gestión documental. A partir exclusivamente del contenido facilitado, clasifica los 8 documentos y propón el renombrado según la política. Detecta duplicados exactos, evita colisiones y explica cualquier discordancia con el nombre antiguo. Devuelve una tabla ID | tipo | área | fecha | proyecto | versión | nombre nuevo o marca de duplicado | justificación, y un procedimiento prudente para ejecutar el cambio, sin afirmar que hayas modificado archivos. No inventes metadatos.',
 checks:[{label:'Nombre exacto propuesto para F03',answer:'COMERCIAL_PROPUESTA_20261205_HELIOS_V3.PDF',points:4},{label:'Nombre exacto propuesto para F07',answer:'ENERGIA_INFORME_20261206_AURORA_V1.PDF',points:4},{label:'ID del archivo que se marca como duplicado',answer:'F04',points:2}],
 hint:'Clasifica por finalidad (oferta ≠ contrato; verificación ≈ informe) y utiliza el texto interno como autoridad. Un duplicado exacto no se renombra dos veces.'
},
{
 title:'El informe estadístico que sí sirve para decidir',badge:'MISIÓN 02 · DISTRITO KPI',skill:'Estadística aplicada',story:'Hay 25 registros, resultados mezclados, filas excluibles y una posible anomalía. La dirección necesita un informe reproducible, no una cifra aislada.',
 evidence:`CUADRO FICTICIO · Ahorro energético en kWh
Columnas: ID | región | previsto_kWh | verificado_kWh | estado
R01 | Norte | 1000 | 880 | confirmado
R02 | Norte | 1100 | 920 | confirmado
R03 | Norte | 1050 | 950 | confirmado
R04 | Norte | 1200 | 1020 | confirmado
R05 | Norte | 1150 | 980 | confirmado
R06 | Norte | 1250 | 1080 | confirmado
R07 | Sur | 800 | 760 | confirmado
R08 | Sur | 850 | 810 | confirmado
R09 | Sur | 900 | 840 | confirmado
R10 | Sur | 950 | 850 | confirmado
R11 | Sur | 970 | 890 | confirmado
R12 | Este | 700 | 690 | confirmado
R13 | Este | 720 | 710 | confirmado
R14 | Este | 740 | 770 | confirmado
R15 | Este | 760 | 740 | confirmado
R16 | Este | 780 | 750 | confirmado
R17 | Este | 800 | 760 | confirmado
R18 | Oeste | 600 | 550 | confirmado
R19 | Oeste | 620 | 570 | confirmado
R20 | Oeste | 640 | 590 | confirmado
R21 | Oeste | 660 | 600 | confirmado
R22 | Oeste | 680 | 620 | confirmado
R23 | Norte | 3000 | 3100 | provisional
R24 | Este | 4000 | 0 | anulado
R25 | Sur | 850 | 810 | duplicado_de_R08

Reglas: para KPIs oficiales se incluyen solo filas «confirmado» no duplicadas. Cumplimiento global ponderado = 100 × suma(verificado) / suma(previsto), redondeado a 2 decimales; NO promedies porcentajes de filas ni regiones. Una fila es «superación a investigar» cuando verificado supera previsto en más del 3% de su valor previsto. Las cifras se expresan en kWh.`,
 mission:'Pide a Copilot una nota ejecutiva con calidad de datos, totales, cumplimiento ponderado, desglose regional, diferencias y al menos dos acciones priorizadas. Señala anomalías, separa hechos e hipótesis y entrega cálculos auditables.',
 prompt:'Eres analista de datos. Limpia este registro según las reglas, documenta exclusiones y posibles anomalías, calcula total previsto y verificado, cumplimiento global ponderado (2 decimales) y KPIs por región. Prepara un reporte ejecutivo útil con tabla de cifras, explicación de qué NO se puede concluir, dos acciones prioritarias y fórmulas para reproducir el cálculo. Examina cualquier superación >3% sin asumir que es fraude o error.',
 checks:[{label:'Suma verificada oficial (kWh, número entero)',answer:'17330',kind:'number',points:4},{label:'Cumplimiento global ponderado (%)',answer:'91.60',kind:'number',points:4},{label:'ID con superación >3% respecto al previsto',answer:'R14',points:2}],
 hint:'Excluye R23, R24 y R25. Suma antes de dividir; el porcentaje global no es la media simple de porcentajes.'
},
{
 title:'Cuatro fallos en un informe aparentemente sólido',badge:'MISIÓN 03 · TORRE CONTROL',skill:'Contradicciones y reconciliación',story:'Una nota operativa combina tablas, un registro de movimientos y una cronología. Varias frases parecen razonables, pero chocan con sus propias fuentes.',
 evidence:`NOTA INTERNA FICTICIA · Control de paquetes · Corte 10/12/2026
Versión del documento: 3. Destinatarios: equipo de operaciones y comité del proyecto. Datos de cierre (las cantidades por almacén ya incorporan movimientos internos). Unidad: paquetes físicos.

ALMACÉN | RECIBIDOS NETOS | ENTREGADOS | PENDIENTES SEGÚN NOTA
ALFA | 1250 | 1090 | 160
BETA | 980 | 860 | 140
GAMMA | 750 | 730 | 20
TOTAL DE LA NOTA | 2980 | 2680 | 320

Párrafo 1. La diferencia entre paquetes recibidos netos y entregados es la cantidad pendiente. La nota asegura que cada cifra de la columna PENDIENTES se ha restado correctamente y que el total es 320. No hay paquetes en tránsito pendientes de incorporar.

Párrafo 2. El plan inicial quedó aprobado el 08/12/2026. La nota afirma que «la validación definitiva del reparto, efectuada el 07/12/2026, tuvo lugar después de esa aprobación». Las dos fechas están registradas en formato DD/MM/AAAA y son correctas; no se deben cambiar para resolver la frase.

Párrafo 3. En el sistema de movimientos constan transferencias internas; el registro del 09/12/2026 documenta el traslado de 40 paquetes de BETA a ALFA. El informe, sin embargo, afirma: «No se realizó ninguna transferencia entre almacenes durante este periodo». Los recibidos netos de la tabla son posteriores a la transferencia y el total agregado no cambia por ella.

Párrafo 4. El almacén se cierra al terminar la jornada. Los paquetes pendientes se atenderán en el siguiente turno. Este texto describe un plan futuro, no una entrega ya ejecutada.

Párrafo 5. El objetivo del informe es cuadrar existencias al cierre, no estimar costes ni anticipar satisfacción de destinatarios.

INSTRUCCIÓN DE AUDITORÍA: cuenta como fallo verificable cada afirmación falsa independiente: cifra de BETA, total agregado de pendientes, orden cronológico descrito y afirmación de ausencia de transferencias. No cuentes repeticiones de una misma afirmación.`,
 mission:'Revisa la nota como auditor: identifica y corrige todas las afirmaciones refutadas por sus fuentes internas, diferencia hechos de planes, crea una conciliación y presenta un resumen de riesgos para dirección.',
 prompt:'Audita este informe técnico. Construye una matriz afirmación | evidencia | comprobación | corrección | impacto. Reconcilia la tabla con operaciones explícitas, verifica la cronología, comprueba los movimientos y distingue riesgos de inferencias. Señala solamente fallos verificables independientes; no dupliques el mismo error en varias filas. Cierra con una versión corregida del párrafo de conclusiones.',
 checks:[{label:'Pendientes reales de BETA (paquetes)',answer:'120',kind:'number',points:4},{label:'Total real de paquetes pendientes',answer:'300',kind:'number',points:4},{label:'Número de afirmaciones falsas independientes',answer:'4',kind:'number',points:2}],
 hint:'Contrasta cada columna con recibidos menos entregados; después comprueba literalmente las expresiones «después» y «ninguna» frente a fechas y registros.'
},
{
 title:'Revisión documental para el comité',badge:'MISIÓN 04 · COMITÉ PLAZA',skill:'Revisión ejecutiva',story:'Una propuesta para comité está redactada con seguridad, pero varias decisiones que atribuye al mandato no están aprobadas. Debes generar una versión usable y trazable.',
 evidence:`PAQUETE DOCUMENTAL FICTICIO · Proyecto NIVAL
DOCUMENTO A — Mandato aprobado del comité (fuente prioritaria; aprobado 10/12/2026)
• La versión vigente del plan es V4. La V5 es un borrador NO aprobado.
• Inversión máxima autorizada para la fase piloto: 250000 EUR, IVA excluido.
• La fase piloto comienza el 15/01/2027, nunca antes.
• El piloto abarca dos edificios: Sede Norte y Centro Este. Sede Sur no está incluida.
• Para abrir la fase 2 hace falta validar ahorros medidos y evaluación de riesgos.
• No se ha emitido todavía ningún dictamen legal ni técnico que garantice ahorros futuros.

DOCUMENTO B — Borrador a revisar (sin aprobación; 12/12/2026)
«Proyecto NIVAL. Versión definitiva V5. El comité aprobó una inversión de 300000 EUR para comenzar el piloto el 05/01/2027 en Sede Norte, Centro Este y Sede Sur. En base a los datos disponibles, está garantizada una reducción del 20% en el consumo y la fase 2 comenzará automáticamente en febrero, sin condiciones adicionales. El dictamen técnico ya confirma estos ahorros. Por tanto, solicitamos publicar el borrador tal como está, evitando demoras en la implantación».

DOCUMENTO C — Nota de estilo
Escribir para dirección no técnica; separar «aprobado», «pendiente de validar» y «no acreditado». Incluir tabla de cambios con referencia precisa al Documento A. No inventar cifras de ahorro ni certificados ausentes.`,
 mission:'Haz una revisión editorial y sustantiva, con matriz de cambios y nueva nota para comité. Clasifica afirmaciones como aprobadas, pendientes o no acreditadas. Evita promesas no respaldadas y añade decisiones que faltan.',
 prompt:'Actúa como revisor documental. Contrasta el borrador B con el mandato A. Devuelve (1) tabla de afirmaciones y correcciones justificadas con citas internas, (2) texto ejecutivo corregido, apto para comité y sin afirmaciones no verificadas, (3) lista de aprobaciones o verificaciones pendientes. No trates el borrador V5 como aprobado. Conserva importes, fechas, alcance y condiciones exactas.',
 checks:[{label:'Versión vigente aprobada (ej.: V2)',answer:'V4',points:3},{label:'Techo de inversión autorizado (EUR)',answer:'250000',kind:'number',points:4},{label:'Fecha más temprana autorizada para el piloto (DD/MM/AAAA)',answer:'15/01/2027',points:3}],
 hint:'Da prioridad al Documento A sobre el B; no confundas «borrador» con «aprobado». La revisión debe respetar la fecha y las condiciones.'
},
{
 title:'Doce erratas, una edición impecable',badge:'MISIÓN 05 · ESTUDIO LETRAS',skill:'Detección de erratas',story:'Un resumen ejecutivo parece pulido a simple vista. Incluye doce erratas ortográficas deliberadas que no detecta una búsqueda superficial. El resultado debe poder publicarse.',
 evidence:`TEXTO FICTICIO · Comunicado para revisión editorial

El equipo presentó un analísis del desempeño energético durante el último trimestre. El documento compara medidas de energía renovalbe con los consumos observados en los centros incluidos en el alcance. La dirección destacó la responsavilidad de contrastar las hipótesis antes de convertirlas en compromisos. También pidió revisar la eficéncia de los controles de seguimiento.

La instalacción de nuevos sensores está sujeta a validaciones técnicas y presupuestarias. La nota de costes explica que todavía no se dispone de cotizaciones definitivas; por ello, los costés descritos no constituyen una aprobación de gasto. El procedimiento de trazavilidad exige documentar quién revisó los datos, qué versión utilizó y dónde se encuentra la fuente original.

El docummento separa el consumó estimado del medido y recuerda que una desviación no demuestra por sí sola un problema de ejecución. Antes de publicar el informe final, cada responsable debe comprobar los cálculos de su proyeto y confirmar que los datos recividos son comparables. El calcúlo global se actualizará cuando termine la conciliación de registros.

REGLA: hay exactamente 12 erratas ortográficas deliberadas. No se solicita cambiar tiempos verbales, estilo, terminología técnica correcta ni el sentido del mensaje.`,
 mission:'Entrega el texto corregido íntegramente, un registro de exactamente doce cambios «original → corrección» y un control final de que no se han alterado los hechos ni las cautelas del comunicado.',
 prompt:'Eres corrector editorial profesional. Detecta únicamente erratas ortográficas reales de este texto y construye una tabla con ubicación, palabra original, forma corregida y regla/categoría. Después entrega el comunicado íntegro listo para publicación. Conserva cifras, significado, cautelas y tono institucional; no presentes preferencias estilísticas como erratas. Cuenta las correcciones y verifica que cada una aparece en el original.',
 checks:[{label:'Número exacto de erratas deliberadas',answer:'12',kind:'number',points:4},{label:'Forma correcta de «trazavilidad»',answer:'TRAZABILIDAD',points:3},{label:'Forma correcta de «renovalbe»',answer:'RENOVABLE',points:3}],
 hint:'Haz dos pasadas: primero localizar la forma errónea, después comprobar que el texto corregido mantiene todos los mensajes sin reescrituras innecesarias.'
},
{
 title:'La decisión final: cartera y sensibilidad',badge:'MISIÓN 06 · MIRADOR ESTRATEGIA',skill:'Optimización y escenarios',story:'Recuperar los regalos exige elegir una cartera de proyectos con presupuesto, dependencias, exclusiones y riesgos. No vale escoger solo la rentabilidad de cada fila.',
 evidence:`COMITÉ FICTICIO · Proyectos posibles
Proyecto | coste (unidades de presupuesto) | beneficio bruto si tiene éxito | probabilidad de éxito | prioridad
P1 | 9 | 36 | 0,90 | alta
P2 | 8 | 31 | 0,95 | alta
P3 | 5 | 19 | 0,80 | media
P4 | 6 | 26 | 0,90 | alta
P5 | 4 | 14 | 0,70 | media
P6 | 7 | 30 | 0,60 | alta

Reglas del comité:
1. Presupuesto total máximo: 18 unidades. Se permiten entre uno y tres proyectos diferentes, sin fraccionar.
2. P6 queda excluido por una condición de seguridad aún no resuelta.
3. Si se selecciona P1, también se debe seleccionar P3 (dependencia obligatoria).
4. P2 y P4 no pueden seleccionarse conjuntamente (conflicto de recursos).
5. La cartera debe incluir al menos un proyecto de prioridad alta.
6. El objetivo es maximizar la suma de beneficios esperados = Σ(beneficio bruto × probabilidad). No restar el coste del beneficio: el coste es solamente restricción presupuestaria. Los éxitos se tratan como contribuciones aditivas esperadas; no se requiere independencia para calcular la esperanza de la suma.
7. Escenario de sensibilidad: únicamente la probabilidad de P1 baja a 0,75; lo demás no cambia. Se debe volver a optimizar desde cero.

Convenciones de respuesta: escribir los proyectos seleccionados como IDs separados por comas y el beneficio esperado en puntos, con hasta 2 decimales.`,
 mission:'Con Copilot enumera o verifica todas las carteras factibles, razona restricciones, recomienda una cartera base y otra para el escenario adverso, cuantifica el coste y explica en lenguaje ejecutivo el riesgo de esa decisión.',
 prompt:'Trabaja como analista de decisiones. A partir de estos datos, enumera todas las combinaciones factibles de 1 a 3 proyectos, descarta las que incumplen restricciones con motivo explícito y calcula el beneficio esperado de cada cartera admisible. Selecciona la mejor, muestra coste y justifica por qué ninguna otra la supera. Repite la optimización cuando la probabilidad de P1 baja a 0,75. Incluye una tabla comparativa y una recomendación ejecutiva que distinga resultado matemático de supuestos y riesgos.',
 checks:[{label:'Cartera óptima base (IDs separados por comas)',answer:'P1,P3,P5',kind:'codes',points:4},{label:'Beneficio esperado de la cartera base',answer:'57.40',kind:'number',points:3},{label:'Cartera óptima con P1 al 0,75 (IDs)',answer:'P2,P3,P5',kind:'codes',points:3}],
 hint:'No ordenes proyectos solo por rentabilidad individual. Primero aplica todas las restricciones; luego compara la esperanza conjunta. En sensibilidad vuelve a enumerar.'
}
];
/* CONFIGURACIÓN NARRATIVA PORTABLE (para futura adaptación con Opus).
   zoneId y missionId son claves estables, NO coordenadas ni estancias del plano.
   No se carga, recrea ni deduce aquí la topología de la oficina real. */
const world={id:'creara-city-caja23',version:'1.0',officePlan:null,locationMode:'narrative-only',audience:'todos-los-publicos',
 competition:{winBy:'totalScore',maximum:100,accuracyMax:60,qualityMax:20,utilityMax:20,timeWeight:0,tieBreak:['accuracy','quality','shared']},
 timing:{startsOn:'first-copy-button',limitSeconds:null,displayOnly:true},
 progression:{mode:'guided',attemptsPerMission:1,unlock:'submit',missions:6},
 qualitativeRubric:{quality:['coherencia','trazabilidad','cobertura-y-limitaciones','claridad'],utility:['aplicabilidad','reutilizacion','priorizacion','destinatario'],pointsPerCriterion:5},
 mapZones:[
 {id:'zone-files',title:'Archivo central',missionId:'mission-01',npc:'Lola la Archivista',role:'Guardiana de los nombres imposibles',avatar:'LA',line:'El archivo «final_final_ahora_si» lleva seis finales. Encuentra el verdadero.',objective:'Clasificar archivos y proponer nombres trazables.'},
 {id:'zone-data',title:'Distrito KPI',missionId:'mission-02',npc:'Teo Métricas',role:'Analista de gráficos sospechosamente optimistas',avatar:'TM',line:'Si hacemos la media de las medias, hasta la cafetera alcanza sus objetivos.',objective:'Crear un informe estadístico verificable.'},
 {id:'zone-audit',title:'Torre de control',missionId:'mission-03',npc:'Mara Control',role:'Auditora del «esto cuadra, creo»',avatar:'MC',line:'Una cifra puede equivocarse. Cuatro afirmaciones, también.',objective:'Encontrar contradicciones en contenido denso.'},
 {id:'zone-board',title:'Plaza comité',missionId:'mission-04',npc:'Vera Comité',role:'Revisora de borradores demasiado seguros',avatar:'VC',line:'Un documento que dice «aprobado» no consigue aprobarse a sí mismo.',objective:'Revisar una propuesta frente a fuentes autorizadas.'},
 {id:'zone-editorial',title:'Estudio de edición',missionId:'mission-05',npc:'Nico Tildes',role:'Detector humano de erratas camufladas',avatar:'NT',line:'Esa tilde no estaba invitada a la reunión.',objective:'Localizar y corregir erratas sin alterar el sentido.'},
 {id:'zone-strategy',title:'Mirador estrategia',missionId:'mission-06',npc:'Ada Escenarios',role:'Estratega del presupuesto limitado',avatar:'AE',line:'No puedes comprarlo todo. Tampoco convencer al presupuesto de que se estire.',objective:'Optimizar una cartera y comprobar sensibilidad.'}
 ]};
rooms.forEach((room,i)=>{const z=world.mapZones[i];room.missionId=z.missionId;room.zoneId=z.id;room.character=z.npc;room.objective=z.objective;room.maxAccuracy=room.checks.reduce((n,c)=>n+c.points,0)});
export {rooms,world};
