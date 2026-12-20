import type { Lesson } from './study-types'

export const technicalLessons: Record<number, Lesson> = {
  22: {
    lead: 'El Reglamento de instalaciones de protección contra incendios, aprobado por el Real Decreto 513/2017, organiza requisitos de diseño, instalación, puesta en servicio, mantenimiento e inspección.',
    sections: [
      ['Ámbito y agentes', 'El RIPCI establece el marco de las instalaciones de protección contra incendios. Distingue al fabricante, la empresa instaladora, la empresa mantenedora y el titular. Cada uno tiene obligaciones propias. El titular conserva la documentación y asegura que se cumplan las revisiones aplicables.'],
      ['Instalación y puesta en servicio', 'El capítulo IV reúne las condiciones de instalación, puesta en servicio y mantenimiento. La puesta en servicio exige acreditar el cumplimiento de los requisitos aplicables y disponer de la documentación correspondiente. La clasificación de los sistemas y sus características se desarrolla en el anexo I.'],
      ['Mantenimiento', 'El anexo II recoge el mantenimiento mínimo. Las tareas y periodicidades dependen del sistema y del agente habilitado para realizarlas. Los registros permiten acreditar qué se ha comprobado y cuándo. Una revisión periódica debe diferenciarse de la inspección reglamentaria.'],
      ['Inspecciones', 'El capítulo V regula las inspecciones periódicas cuando resultan exigibles. La inspección verifica el cumplimiento reglamentario y puede detectar deficiencias. Para estudiar una pregunta, identifica la instalación, la obligación y el sujeto responsable antes de comparar opciones.']
    ],
    check: ['¿Dónde se recoge el mantenimiento mínimo del RIPCI?', 'Anexo II', 'Anexo I', 'Título preliminar de la Constitución', 'DB-SI 2']
  },
  23: {
    lead: 'El Documento Básico SI del Código Técnico de la Edificación organiza las exigencias de seguridad en caso de incendio de los edificios. Las bases de Bizkaia seleccionan SI 1, SI 2, SI 4, SI 5 y la terminología.',
    sections: [
      ['Propagación interior, SI 1', 'La compartimentación limita la propagación del incendio dentro del edificio. Un sector de incendio es una zona delimitada por elementos con resistencia al fuego definida. La clasificación de locales de riesgo especial y los pasos de instalaciones forman parte de esta sección.'],
      ['Propagación exterior, SI 2', 'La sección estudia el paso del fuego al exterior y entre edificios mediante fachadas, medianerías y cubiertas. Las condiciones dependen de la geometría, los usos y las características constructivas. La distancia y la resistencia son conceptos diferentes.'],
      ['Instalaciones, SI 4', 'La dotación de instalaciones se relaciona con el uso, la superficie y otras condiciones del edificio. El documento básico remite al RIPCI para los requisitos de las instalaciones. La exigencia de dotación y los requisitos de mantenimiento pertenecen a marcos relacionados.'],
      ['Accesibilidad, SI 5', 'La sección se refiere a las condiciones de aproximación y entorno de los edificios y a la accesibilidad por fachada. El anejo SI A define términos. Para resolver un caso, identifica el uso y la sección aplicable antes de buscar un valor en sus tablas.']
    ],
    check: ['¿Qué sección del DB-SI trata la propagación exterior?', 'SI 2', 'SI 1', 'SI 4', 'SI 5']
  },
  24: {
    lead: 'El Real Decreto 164/2025 aprueba el Reglamento de seguridad contra incendios en los establecimientos industriales. Sustituye al reglamento de 2004 con su régimen transitorio.',
    sections: [
      ['Ámbito industrial', 'El reglamento establece condiciones de seguridad en caso de incendio para los establecimientos incluidos en su ámbito. El uso del edificio y las características de la actividad determinan qué disposiciones se aplican. Los usos mixtos requieren comprobar la relación con otras normas.'],
      ['Configuración y riesgo', 'La configuración del establecimiento y su nivel de riesgo intrínseco permiten clasificarlo a efectos reglamentarios. El anexo I contiene criterios de caracterización. Una clasificación requiere utilizar las magnitudes y excepciones de la norma aplicable.'],
      ['Construcción y funcionamiento', 'El capítulo III reúne condiciones relativas a construcción, puesta en servicio, funcionamiento y mantenimiento. El anexo III trata los sistemas de protección. Distingue las condiciones constructivas de la dotación de instalaciones y sus controles.'],
      ['Régimen temporal', 'El capítulo V trata la actuación en caso de incendio. Las disposiciones transitorias determinan la aplicación a situaciones previas. En un ejercicio, la fecha del establecimiento y el tipo de actuación pueden cambiar el régimen aplicable.']
    ],
    check: ['¿Qué norma aprueba el reglamento industrial de 2025?', 'Real Decreto 164/2025', 'Real Decreto 513/2017', 'Ley 39/2015', 'Decreto 277/2010']
  },
  25: {
    lead: 'Las tácticas operativas del sistema vasco son instrumentos de coordinación para distintos tipos de emergencia. Esta parte del anexo agrupa desapariciones, medio rural y acuático, incendios, transporte e industria.',
    sections: [
      ['Función de las tácticas', 'Una táctica relaciona una tipología de incidente con los servicios que pueden intervenir y sus mecanismos de coordinación. La información inicial permite clasificar el aviso. La clasificación puede revisarse si cambian las circunstancias.'],
      ['Familias del tema', 'El anexo incluye persona desaparecida, montaña y zona rural o periurbana, medio acuático, incendios, transporte de mercancías peligrosas e industria. Cada familia agrupa situaciones con necesidades de coordinación distintas.'],
      ['Lectura de una ficha', 'Una ficha debe estudiarse identificando el supuesto, los recursos previstos, la dirección y las comunicaciones. Las abreviaturas son códigos de clasificación. Relaciona cada código con su familia sin atribuirle funciones que no aparezcan en la ficha aplicable.'],
      ['Relación con los planes', 'Un plan organiza de manera más amplia la respuesta y su dirección. Las tácticas sirven para coordinar incidentes concretos dentro del sistema. Las bases señalan las fichas y versiones que deben estudiarse.']
    ],
    check: ['¿Qué función general tienen las tácticas operativas?', 'Coordinar servicios ante tipos de incidente', 'Sustituir toda la normativa de protección civil', 'Fijar las retribuciones públicas', 'Aprobar presupuestos forales']
  },
  26: {
    lead: 'La segunda parte de las tácticas operativas comprende incidentes urbanos, meteorológicos, de tráfico y otras emergencias con necesidades específicas de coordinación.',
    sections: [
      ['Tipos de incidentes', 'El anexo incluye medio urbano, ámbito NRBQ, gas, meteorología adversa, tráfico, múltiples víctimas, estructuras colapsadas, incidentes de conducta autolítica, accidentes laborales y accidentes en vía pública. Identifica la familia antes de estudiar sus códigos.'],
      ['Clasificación y comunicación', 'La clasificación organiza información sobre la naturaleza y alcance del incidente. Las comunicaciones deben distinguir hechos confirmados, datos pendientes y cambios de situación. La terminología común reduce confusiones entre servicios.'],
      ['Coordinación', 'Los servicios sanitarios, de seguridad, protección civil y emergencias mantienen funciones propias. La coordinación permite compartir información y ordenar la respuesta conjunta. La dirección y los recursos concretos dependen de la ficha y de la situación declarada.'],
      ['Comparación de casos', 'Un accidente laboral y un accidente de tráfico pueden exigir recursos diferentes aunque ambos ocurran en un espacio público. Para estudiar una ficha, compara su supuesto de aplicación con los de las familias próximas y revisa sus límites.']
    ],
    check: ['¿Qué dato conviene identificar primero al comparar tácticas?', 'La tipología y el alcance del incidente', 'La antigüedad de quien recibe el aviso', 'El número de temas del programa', 'El nombre de la convocatoria']
  },
  27: {
    lead: 'La combustión es una reacción química que libera energía. El estudio del fuego relaciona combustible, comburente, energía de activación y reacción en cadena.',
    sections: [
      ['Elementos de la combustión', 'El triángulo del fuego representa combustible, comburente y energía. El tetraedro incorpora la reacción en cadena. La energía de activación inicia determinadas reacciones y la energía liberada puede sostenerlas. Las condiciones físicas influyen en la combustión.'],
      ['Materia y calor', 'Los materiales pueden reaccionar de forma diferente según su estado, composición y temperatura. La pirólisis es la descomposición de materiales por calor. La transferencia térmica se estudia mediante conducción, convección y radiación.'],
      ['Productos y comportamiento', 'La combustión puede producir gases, partículas y calor. La composición de los productos depende del material y de las condiciones. La combustión incompleta puede generar monóxido de carbono, un gas tóxico. El humo constituye un peligro incluso sin llama visible.'],
      ['Extinción y límites', 'Los principios generales incluyen reducir el aporte de calor, separar combustible, limitar el comburente o interrumpir la reacción. El comportamiento de un agente depende del tipo de fuego y de las condiciones. La clasificación de fuegos ayuda a distinguir situaciones.']
    ],
    check: ['¿Qué añade el tetraedro al triángulo del fuego?', 'La reacción en cadena', 'La presión hidráulica', 'La humedad relativa', 'La densidad de ocupación']
  },
  28: {
    lead: 'La construcción se estudia mediante cargas, materiales, elementos estructurales y no estructurales. El calor y los daños pueden modificar el comportamiento de un edificio.',
    sections: [
      ['Lectura de un edificio', 'Los planos de planta representan cortes horizontales y los alzados muestran fachadas. Las secciones permiten observar relaciones verticales. La escala expresa la relación entre dimensiones dibujadas y reales. Diferencia estructura, cerramientos y acabados.'],
      ['Cargas y estructura', 'Los elementos estructurales transmiten acciones hacia la cimentación y el terreno. Las acciones permanentes incluyen el peso propio y las variables dependen del uso o del ambiente. Vigas, pilares, muros y forjados tienen funciones resistentes distintas.'],
      ['Materiales y fuego', 'La reacción al fuego describe la contribución de un producto al desarrollo del incendio. La resistencia al fuego se refiere a la capacidad de un elemento para mantener prestaciones durante un tiempo bajo condiciones definidas. Son propiedades diferentes.'],
      ['Daños y estabilidad', 'Fisuras, deformaciones y desprendimientos pueden indicar mecanismos de daño distintos. Su interpretación requiere conocer la estructura, el material y las acciones. Una observación aislada no demuestra por sí sola la estabilidad de un edificio.']
    ],
    check: ['¿Qué diferencia reacción y resistencia al fuego?', 'La reacción describe la contribución al fuego y la resistencia la prestación del elemento', 'Ambas expresan solo la temperatura ambiente', 'La resistencia mide el color del material', 'La reacción se aplica exclusivamente al terreno']
  },
  29: {
    lead: 'Las redes de electricidad y gas son infraestructuras de suministro con distintas configuraciones y riesgos. El tema reúne sus conceptos físicos y la organización de las instalaciones.',
    sections: [
      ['Electricidad', 'La tensión expresa diferencia de potencial, la corriente representa carga por unidad de tiempo y la resistencia se opone al paso de corriente en un modelo simple. La ley de Ohm relaciona estas magnitudes mediante V = I × R. La potencia eléctrica puede expresarse como P = V × I en condiciones adecuadas.'],
      ['Redes eléctricas', 'La generación, transporte, distribución y consumo forman etapas del sistema eléctrico. Las redes y sus instalaciones se diferencian por nivel de tensión y función. Una instalación puede conservar riesgos aunque no se observe actividad, por lo que su valoración corresponde a personal competente.'],
      ['Gases y distribución', 'El gas natural licuado y los gases licuados del petróleo tienen composiciones y condiciones de almacenamiento diferentes. Las propiedades físicas, como densidad y temperatura, influyen en su comportamiento. Las redes se organizan por tipos de suministro y distribución.'],
      ['Seguridad y coordinación', 'La presencia de energía o gas requiere reconocer el riesgo general y coordinar con los responsables de la instalación. Una red no puede considerarse segura solo por ausencia de señales visibles. El examen suele distinguir conceptos de suministro y responsabilidades.']
    ],
    check: ['¿Qué relación expresa la ley de Ohm en un circuito resistivo simple?', 'V = I × R', 'P = V + I', 'Q = V × R', 'R = V × I']
  },
  30: {
    lead: 'El ADR regula el transporte internacional de mercancías peligrosas por carretera. El tema de Bizkaia se centra en marcado, etiquetado y documentación de los capítulos indicados.',
    sections: [
      ['Marco del transporte', 'El ADR organiza condiciones de transporte y obligaciones de los participantes. La clasificación de una mercancía y su presentación determinan los requisitos aplicables. El texto distingue bultos, contenedores, cisternas y vehículos.'],
      ['Marcado y etiquetado', 'El capítulo 5.2 se refiere al marcado y etiquetado de bultos. Las etiquetas comunican clases de peligro mediante símbolos normalizados. La información exigida depende de la mercancía y de las disposiciones aplicables.'],
      ['Placas y paneles', 'El capítulo 5.3 regula determinados marcados y paneles de unidades de transporte y contenedores. Una placa-etiqueta y un panel naranja tienen funciones distintas. Su presencia y contenido dependen del supuesto regulado.'],
      ['Documentación', 'El capítulo 5.4 establece documentación de transporte y otros documentos exigibles según el caso. Las bases excluyen el apartado 5.4.4. Para una pregunta, identifica primero el tipo de unidad y el capítulo citado.']
    ],
    check: ['¿Qué capítulo del ADR trata la documentación?', '5.4', '5.2', '5.3', '1.1']
  },
  31: {
    lead: 'La guía operativa sobre accidentes en vehículos cisterna organiza información y coordinación ante incidentes con mercancías peligrosas. Se estudia junto con su anexo 1.',
    sections: [
      ['Objeto de la guía', 'Una guía operativa delimita responsabilidades y flujos de información ante un tipo de incidente. En accidentes con cisternas, el contexto incluye la vía, la unidad de transporte, las personas expuestas y el entorno.'],
      ['Información inicial', 'La valoración profesional requiere distinguir hechos confirmados de datos pendientes. La identificación documental y la información transmitida por los responsables competentes permiten clasificar el incidente. La ausencia de información aumenta la incertidumbre.'],
      ['Coordinación', 'La respuesta integra servicios de emergencia, responsables del transporte y otras autoridades según el territorio. La dirección y las comunicaciones se ajustan a los planes y procedimientos aplicables. Cada servicio actúa dentro de su competencia.'],
      ['Alcance de estudio', 'Las bases remiten a la guía y su anexo 1. Compara los apartados de información, coordinación y cierre del incidente. La formación práctica y los procedimientos vigentes son necesarios para cualquier actuación real.']
    ],
    check: ['¿Qué información debe distinguirse al valorar un aviso?', 'Los hechos confirmados y los datos pendientes', 'Solo la duración prevista', 'Únicamente la matrícula', 'Solo la fecha de publicación de la guía']
  },
  32: {
    lead: 'Las urgencias sanitarias requieren reconocer conceptos de anatomía, valoración y soporte vital. Esta lectura es de estudio y debe acompañarse de formación sanitaria práctica acreditada.',
    sections: [
      ['Anatomía y fisiología', 'Los sistemas respiratorio y circulatorio participan en el aporte de oxígeno a los tejidos. El sistema nervioso coordina funciones y respuestas. En la valoración se observan signos como nivel de conciencia, respiración y circulación, interpretados en su contexto.'],
      ['Valoración', 'La valoración primaria busca amenazas inmediatas para la vida. La secundaria reúne una exploración más detallada cuando la situación lo permite. Los signos vitales ayudan a seguir cambios, pero una cifra aislada no sustituye la evaluación clínica.'],
      ['Lesiones y temperatura', 'Los traumatismos de columna, tórax, pelvis y extremidades pueden asociarse a daños de gravedad variable. Las lesiones por calor o frío alteran la regulación térmica. La sospecha de lesión grave requiere atención sanitaria y procedimientos acreditados.'],
      ['Soporte vital y DEA', 'La reanimación cardiopulmonar y la desfibrilación externa automatizada forman parte del soporte vital básico. El DEA analiza el ritmo y emite indicaciones según su diseño. Las recomendaciones clínicas se actualizan, y la práctica debe realizarse con formación supervisada.']
    ],
    check: ['¿Cuál es la finalidad de la valoración primaria?', 'Identificar amenazas inmediatas para la vida', 'Completar toda la historia clínica', 'Determinar la identidad administrativa', 'Sustituir la evaluación sanitaria posterior']
  },
  33: {
    lead: 'Los equipos de protección respiratoria forman parte de los recursos de protección personal frente a atmósferas peligrosas. Sus límites dependen del tipo de equipo y del entorno.',
    sections: [
      ['Tipos de protección', 'Los equipos filtrantes dependen de las características del aire y del filtro. Los equipos con suministro de aire proporcionan una fuente respirable independiente del ambiente en las condiciones previstas. La selección exige evaluar el riesgo y las limitaciones.'],
      ['Componentes generales', 'Un equipo autónomo incluye una fuente de aire, elementos de regulación y una pieza facial. Los indicadores y avisos informan sobre su estado. La configuración y las prestaciones varían según el modelo y su certificación.'],
      ['Limitaciones', 'La duración efectiva depende del suministro disponible y del consumo. El ajuste y el estado del equipo influyen en la protección. La presencia de un equipo no elimina la necesidad de evaluación, formación y supervisión.'],
      ['Gestión del material', 'La trazabilidad documenta controles y revisiones conforme a las instrucciones del fabricante y las normas aplicables. Los equipos con incidencias deben gestionarse según los procedimientos del servicio. El examen puede diferenciar uso previsto, componentes y responsabilidad de revisión.']
    ],
    check: ['¿De qué depende la autonomía efectiva de un equipo autónomo?', 'Del suministro y del consumo en las condiciones reales', 'Solo del color de la botella', 'Únicamente de la hora del día', 'Solo del tamaño de la máscara']
  },
  34: {
    lead: 'La hidráulica estudia los líquidos en reposo y movimiento. Presión, caudal y pérdidas permiten describir sistemas de bombeo de forma académica.',
    sections: [
      ['Magnitudes', 'La presión es fuerza por unidad de superficie. En el sistema internacional se expresa en pascales. El caudal volumétrico es el volumen que atraviesa una sección por unidad de tiempo. Un litro por segundo equivale a 0,001 metros cúbicos por segundo.'],
      ['Continuidad', 'Para un líquido prácticamente incompresible en régimen estacionario, el caudal se conserva a lo largo de un conducto sin aportes ni salidas. Se expresa Q = A × v. Si disminuye el área y el caudal permanece constante, aumenta la velocidad media.'],
      ['Pérdidas y altura', 'El movimiento del líquido produce pérdidas asociadas al rozamiento y a cambios de geometría. La altura de presión, la altura geométrica y otros términos permiten estudiar balances de energía. Las pérdidas dependen de condiciones que deben especificarse.'],
      ['Bombas y unidades', 'Una bomba aporta energía al líquido. Su comportamiento se representa mediante curvas relacionadas con el caudal y la altura. Ejemplo académico: 120 litros en 60 segundos equivalen a 2 litros por segundo. Comprueba siempre las unidades antes de comparar resultados.']
    ],
    check: ['Si pasan 120 litros en 60 segundos, ¿cuál es el caudal medio?', '2 L/s', '0,5 L/s', '60 L/s', '180 L/s']
  },
  35: {
    lead: 'Los medios de extinción se estudian según el fenómeno que modifican y las características del fuego. Las bases excluyen determinados apartados de instalaciones y operaciones con mangueras.',
    sections: [
      ['Clasificación del fuego', 'Las clases de fuego se relacionan con el combustible implicado. Los combustibles sólidos, líquidos, gases, metales y aceites de cocina presentan comportamientos diferentes. La clasificación normalizada ayuda a valorar la compatibilidad de los agentes.'],
      ['Mecanismos generales', 'El enfriamiento reduce la energía térmica disponible. La sofocación limita el contacto con el comburente y la separación reduce la disponibilidad de combustible. La inhibición afecta a la reacción química. Un agente puede combinar varios mecanismos.'],
      ['Familias de agentes', 'Agua, espumas, polvos y gases presentan propiedades y limitaciones distintas. La elección depende del fuego, del entorno y de los riesgos asociados. Las características de un medio no justifican su empleo fuera de las condiciones de formación y seguridad.'],
      ['Alcance del tema', 'Estudia las definiciones, propiedades y limitaciones del manual señalado en las bases. Los puntos 5 y 6 indicados en el anexo quedan excluidos de este tema. Diferencia la teoría de extinción de las operaciones prácticas con equipos.']
    ],
    check: ['¿Qué mecanismo reduce el aporte térmico?', 'Enfriamiento', 'Inhibición química', 'Separación de combustible', 'Clasificación administrativa']
  },
  36: {
    lead: 'El rescate en accidentes de tráfico combina la comprensión del entorno, la estabilidad, la coordinación sanitaria y las características de los vehículos.',
    sections: [
      ['Entorno del accidente', 'El escenario puede incluir tráfico, superficies inestables, energía almacenada y diversos tipos de vehículos. La evaluación profesional considera riesgos para las personas afectadas y los equipos. La información inicial condiciona la coordinación.'],
      ['Vehículos y estructura', 'La carrocería integra zonas con diferentes funciones estructurales. Las tecnologías de propulsión y los sistemas de seguridad varían según el vehículo. La documentación del fabricante ayuda a identificar características específicas en un contexto profesional.'],
      ['Atención a las personas', 'La situación sanitaria influye en las prioridades asistenciales. La coordinación entre servicios permite compartir información sobre el estado de la persona y las limitaciones del entorno. Las decisiones clínicas corresponden al personal competente.'],
      ['Estudio de escenarios', 'Distingue accidentes de turismos, motocicletas y vehículos pesados por sus riesgos generales. La práctica real exige formación acreditada y procedimientos del servicio. En el examen, identifica qué riesgo o responsabilidad describe el supuesto.']
    ],
    check: ['¿Qué aspecto puede variar sustancialmente entre vehículos?', 'La tecnología de propulsión y seguridad', 'La definición de presión atmosférica', 'La finalidad general de la coordinación', 'La existencia de una administración pública']
  },
  37: {
    lead: 'La guía operativa de incendios reúne criterios de coordinación y organización del servicio ante diferentes incendios. Su versión concreta es la referencia de la convocatoria.',
    sections: [
      ['Estructura de la guía', 'Las guías de servicio suelen distinguir información inicial, organización de recursos, responsabilidades y comunicación. La clasificación del incidente ayuda a aplicar el marco apropiado. Los criterios exactos dependen de la guía designada.'],
      ['Factores del incendio', 'El combustible, la ventilación, la geometría y la transferencia de calor influyen en la evolución. El humo y los productos de combustión pueden afectar a la visibilidad y a la salud. La evolución puede cambiar con rapidez.'],
      ['Coordinación', 'La dirección del incidente integra la información y coordina las funciones de los equipos. La comunicación permite transmitir cambios y mantener una visión compartida. Las decisiones deben ajustarse a las competencias y procedimientos del servicio.'],
      ['Cómo estudiar la guía', 'Organiza cada apartado por tipo de incidente, objetivos, responsables y límites. Compara un incendio en edificio con uno en espacio abierto en términos de contexto y coordinación. La práctica operativa requiere instrucción supervisada.']
    ],
    check: ['¿Qué factores influyen en la evolución de un incendio interior?', 'Combustible, ventilación y geometría', 'Solo la hora del aviso', 'Únicamente la superficie exterior', 'Solo la antigüedad del edificio']
  },
  38: {
    lead: 'La cartografía representa el terreno mediante escalas, símbolos, coordenadas y curvas de nivel. La orientación relaciona esa representación con el espacio real.',
    sections: [
      ['Escala', 'Una escala 1:25.000 significa que una unidad del mapa corresponde a 25.000 unidades reales. Un centímetro equivale a 250 metros. Para comparar distancias, convierte las unidades antes de aplicar la escala.'],
      ['Relieve', 'Las curvas de nivel unen puntos de igual altitud. Cuando aparecen próximas, la pendiente suele ser mayor. La equidistancia es la diferencia de altitud entre curvas consecutivas y se indica en la leyenda del mapa.'],
      ['Coordenadas', 'Las coordenadas geográficas utilizan latitud y longitud. UTM expresa posiciones mediante coordenadas métricas dentro de husos y zonas. Una posición completa debe identificar el sistema de referencia y los datos necesarios.'],
      ['Orientación y referencias', 'El norte geográfico y el magnético pueden diferir. Los sistemas de posicionamiento por satélite estiman una posición a partir de señales. La referencia catastral identifica un inmueble según el sistema catastral y tiene una finalidad distinta.']
    ],
    check: ['En un mapa 1:25.000, ¿cuánto representa 1 cm?', '250 m', '25 m', '2,5 km', '25 km']
  },
  39: {
    lead: 'La geografía física de Bizkaia comprende relieve, hidrología y litoral. Para el examen son importantes las relaciones entre nombres, ubicación y cuenca.',
    sections: [
      ['Relieve', 'La orografía estudia montañas, sierras y formas del terreno. Una cima se identifica por su nombre, altitud y sierra. Para evitar confusiones, sitúa cada cumbre en un mapa topográfico y relaciona su entorno con los municipios próximos.'],
      ['Cuencas y ríos', 'Una cuenca hidrográfica recoge el agua que drena hacia un punto o curso principal. Distingue nacimiento, afluente, cauce y desembocadura. Los ríos Ibaizabal y Nervión se relacionan con la ría de Bilbao en su tramo final.'],
      ['Aguas interiores', 'Embalses, presas, humedales y lagunas son elementos diferentes. Una presa es una infraestructura de contención y un embalse es el volumen de agua retenido. Relaciona cada elemento con su ubicación y su cuenca.'],
      ['Litoral', 'El litoral incluye playas, acantilados, estuarios y puertos. La costa de Bizkaia se estudia por tramos y municipios. Para memorizar nombres, contrasta una cartografía oficial fechada y practica localizar cada elemento sin mirar la respuesta.']
    ],
    check: ['¿Qué es una cuenca hidrográfica?', 'El territorio que drena hacia un punto o curso común', 'Una sierra situada junto al mar', 'Una presa de hormigón', 'La longitud de un río']
  },
  40: {
    lead: 'La geografía administrativa de Bizkaia relaciona comarcas, municipios, límites, población, polígonos y áreas de influencia de los parques.',
    sections: [
      ['Municipio y comarca', 'El municipio es una entidad local con término administrativo propio. Una comarca agrupa municipios según criterios territoriales o funcionales. Los límites de una comarca no equivalen necesariamente a los de otras divisiones utilizadas en estadísticas.'],
      ['Localización', 'Para estudiar un municipio, relaciona su nombre con la comarca, los municipios colindantes y las vías principales. Los nombres oficiales pueden aparecer en euskera y castellano. La cartografía administrativa permite verificar los límites.'],
      ['Población e industria', 'La población municipal cambia con el tiempo. Las comparaciones deben usar la misma fecha y fuente estadística. Los polígonos industriales se localizan mediante su denominación y municipio, y pueden extenderse por más de un término.'],
      ['Parques y cobertura', 'Las áreas de influencia describen la distribución de cobertura del servicio según sus criterios oficiales. Un parque puede atender varios municipios. Para memorizar estas relaciones, utiliza el mapa vigente del SPEIS y distingue cobertura de proximidad geográfica.']
    ],
    check: ['¿Qué fuente permite comprobar límites municipales?', 'La cartografía administrativa oficial', 'Una clasificación de agentes extintores', 'Una curva de una bomba', 'Un índice de leyes estatales']
  },
  41: {
    lead: 'La red viaria de Bizkaia se estudia mediante la denominación de las carreteras, su trazado y los municipios que comunican.',
    sections: [
      ['Tipos de vías', 'Las carreteras se clasifican según su titularidad y función. Una denominación identifica una vía en el catálogo correspondiente. Las autopistas, autovías y carreteras convencionales presentan características distintas. Consulta la leyenda de la red oficial.'],
      ['Trazado', 'El recorrido se comprende relacionando origen, destinos, enlaces y municipios. Los cambios de denominación y las variantes pueden modificar la lectura de un mapa antiguo. Estudia cada vía sobre una cartografía fechada.'],
      ['Relaciones territoriales', 'Una carretera puede atravesar varios términos municipales y conectar con otras vías. Distingue atravesar un municipio de dar acceso a su núcleo urbano. Los puntos kilométricos sirven para localizar posiciones a lo largo del trazado.'],
      ['Método de repaso', 'Agrupa las vías por corredores territoriales. Para cada una, practica su código, recorrido y conexiones sobre el mapa oficial. En las preguntas de límites o recorridos, comprueba los municipios reales que aparecen en la fuente.']
    ],
    check: ['¿Qué expresa un punto kilométrico?', 'Una posición a lo largo de una vía', 'La población de un municipio', 'La altitud de una cumbre', 'El caudal de un río']
  }
}

