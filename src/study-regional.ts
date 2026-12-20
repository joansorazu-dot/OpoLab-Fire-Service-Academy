import type { Lesson } from './study-types'

export const regionalLessons: Record<string, Lesson> = {
  'Evolución del incendio interior': {
    lead: 'Un incendio en un recinto cambia con el combustible disponible, el aporte de oxígeno, las aberturas y el intercambio de calor. Las fases son un modelo de estudio y no siempre se presentan de forma lineal.',
    sections: [
      ['Inicio y crecimiento', 'En la fase inicial arde una parte del combustible. La radiación y la convección calientan otros materiales y favorecen la liberación de gases combustibles. La potencia puede crecer mientras haya combustible y oxígeno suficientes.'],
      ['Incendio desarrollado', 'En un incendio plenamente desarrollado participa gran parte del combustible disponible. La temperatura y la producción de humo dependen de la ventilación y de los materiales. El término flashover describe una transición rápida hacia la participación generalizada de superficies combustibles.'],
      ['Ventilación y decaimiento', 'Un incendio controlado por ventilación dispone de oxígeno limitado. La reducción de las llamas puede coexistir con gases calientes. En la fase de decaimiento disminuye la potencia al agotarse recursos o producirse la extinción.'],
      ['Conceptos que se confunden', 'Flashover y backdraft describen fenómenos diferentes. El primero se asocia a la transición térmica del recinto. El segundo se relaciona con la combustión rápida de gases en un ambiente pobre en oxígeno al mezclarse con aire. La observación de señales aisladas no permite predecir su aparición.']
    ],
    check: ['¿Qué caracteriza a un incendio limitado por ventilación?', 'La disponibilidad de oxígeno limita la combustión', 'Solo arde material metálico', 'La potencia depende exclusivamente del tamaño del recinto', 'La temperatura permanece constante']
  },
  'Incendios de vegetación': {
    lead: 'El comportamiento de un incendio de vegetación depende de la interacción entre combustible, meteorología y relieve. La vegetación y el terreno varían incluso dentro de una misma zona.',
    sections: [
      ['Combustibles', 'La cantidad, continuidad, tamaño y humedad del combustible influyen en la combustión. Los materiales finos intercambian humedad con el ambiente más rápidamente que los gruesos. La continuidad puede ser horizontal o vertical.'],
      ['Meteorología', 'La temperatura, humedad relativa, viento y precipitaciones condicionan el estado del combustible. El viento modifica el transporte de calor y humo. Las condiciones locales pueden diferir de las observadas en una estación distante.'],
      ['Relieve', 'La pendiente, orientación y forma del terreno influyen en la exposición al sol y al viento. Las laderas y los valles modifican los flujos locales. La topografía se interpreta conjuntamente con las condiciones meteorológicas.'],
      ['Tipos y riesgo', 'Se distinguen incendios de subsuelo, superficiales y de copas según el estrato afectado. El peligro describe la posibilidad e intensidad del fenómeno. La exposición identifica personas y bienes presentes y la vulnerabilidad su susceptibilidad al daño.']
    ],
    check: ['¿Qué tres factores integran el triángulo de comportamiento de un incendio forestal?', 'Combustible, meteorología y relieve', 'Humedad, población y distancia', 'Relieve, edificios y presión hidráulica', 'Combustible, normativa y población']
  },
  'Incendios industriales y túneles': {
    lead: 'Los recintos industriales y los túneles presentan condiciones de ocupación, ventilación e infraestructuras que modifican el riesgo de incendio. El análisis parte del uso y las características del recinto.',
    sections: [
      ['Entorno industrial', 'La actividad condiciona la carga de fuego, entendida como energía potencial de los combustibles por superficie de referencia. Los almacenamientos y procesos pueden concentrar riesgos diferentes. La clasificación reglamentaria depende de las características del establecimiento.'],
      ['Túneles', 'Un túnel es un espacio lineal con accesos y condiciones de ventilación particulares. El humo afecta a la visibilidad y a la calidad del aire. Las salidas, instalaciones y condiciones de evacuación dependen del diseño concreto.'],
      ['Protección', 'La protección pasiva limita la propagación mediante elementos constructivos. La activa comprende instalaciones que detectan, alertan o actúan sobre el incendio. Ambas forman parte del diseño de seguridad.'],
      ['Coordinación', 'La gestión de una emergencia integra a responsables de la infraestructura y servicios públicos. En un ejercicio de examen, identifica si se pregunta por diseño, responsabilidad del titular o coordinación de la respuesta.']
    ],
    check: ['¿Qué magnitud describe la carga de fuego?', 'La energía potencial de los combustibles referida a una superficie', 'El número de salidas del edificio', 'La presión de la red de agua', 'El tiempo de llegada de los servicios']
  },
  'Vehículos y material': {
    lead: 'Los vehículos y equipos se clasifican por su función y por las prestaciones definidas en las fichas del servicio. Las denominaciones concretas pueden variar entre administraciones.',
    sections: [
      ['Familias de vehículos', 'Las autobombas transportan agua y disponen de sistemas de impulsión. Los vehículos de altura incorporan elementos de elevación para acceder a posiciones elevadas. Los vehículos de salvamento transportan recursos especializados.'],
      ['Capacidad y prestaciones', 'La capacidad de un depósito se expresa como volumen. El caudal de una bomba expresa volumen por unidad de tiempo y la presión es fuerza por unidad de superficie. Son magnitudes distintas y deben compararse con unidades compatibles.'],
      ['Material y trazabilidad', 'Un inventario identifica equipo, ubicación, estado y revisiones. El registro permite conocer su disponibilidad y las incidencias detectadas. Los equipos se usan según la formación, las instrucciones del fabricante y el procedimiento del servicio.'],
      ['Lectura de fichas', 'Una ficha técnica distingue prestaciones nominales, límites y condiciones de ensayo. Una prestación aislada no describe todas las posibilidades del vehículo. Compara unidades y condiciones antes de interpretar una pregunta.']
    ],
    check: ['¿Qué expresa la capacidad de un depósito?', 'Un volumen', 'Un caudal', 'Una presión', 'Una potencia']
  },
  'Rescate en altura y estructuras': {
    lead: 'El estudio del salvamento en altura comprende riesgos de caída, estabilidad, coordinación y límites de los equipos. La práctica requiere formación acreditada y procedimientos supervisados.',
    sections: [
      ['Riesgo de caída', 'La altura libre, los obstáculos y la exposición condicionan las consecuencias de una caída. El riesgo se evalúa junto con las características del entorno y de las personas. La protección colectiva reduce la exposición de varias personas.'],
      ['Sistemas de protección', 'Los sistemas de retención limitan el acceso a una zona de caída. Los sistemas anticaídas tienen la función de detener una caída cuando se cumplen sus condiciones de uso. La selección requiere evaluación competente y compatibilidad de componentes.'],
      ['Estructuras', 'El daño o la pérdida de estabilidad de un elemento puede afectar al conjunto. La inspección visual aporta indicios y tiene límites. La valoración estructural especializada puede ser necesaria para determinar las condiciones de seguridad.'],
      ['Organización', 'La coordinación establece responsabilidades, comunicación y seguimiento del incidente. La planificación del rescate debe contemplar a las personas afectadas y a los intervinientes. Los detalles operativos corresponden a formación supervisada.']
    ],
    check: ['¿Cuál es la finalidad de un sistema de retención?', 'Limitar el acceso a una zona de caída', 'Medir la resistencia del hormigón', 'Sustituir toda evaluación del riesgo', 'Aumentar la altura libre']
  },
  'Fenómenos naturales y meteorología': {
    lead: 'El riesgo natural resulta de combinar el peligro con la exposición y la vulnerabilidad. Un aviso meteorológico describe un fenómeno esperado en un área y periodo concretos.',
    sections: [
      ['Atmósfera', 'La presión atmosférica disminuye generalmente con la altitud. La humedad expresa el vapor de agua presente y la humedad relativa compara esa cantidad con la saturación a la temperatura considerada. El viento se describe por dirección y velocidad.'],
      ['Precipitación e inundación', 'La lluvia intensa puede generar escorrentía cuando supera la infiltración o la capacidad de drenaje. Una crecida es un aumento del caudal de un curso. Una inundación se produce cuando el agua ocupa terrenos habitualmente secos.'],
      ['Avisos', 'Los avisos se emiten para fenómenos, zonas y periodos definidos. La predicción tiene incertidumbre y puede actualizarse. Un nivel de aviso no determina por sí solo el daño que sufrirá cada municipio.'],
      ['Protección civil', 'La planificación identifica peligros, población expuesta, elementos vulnerables y recursos. La prevención reduce el riesgo antes del suceso. La respuesta y la recuperación se organizan según las competencias de cada administración.']
    ],
    check: ['¿Qué representa la vulnerabilidad?', 'La susceptibilidad al daño', 'La cantidad de lluvia prevista', 'La duración de un aviso', 'La velocidad del viento']
  },
  'Geografía de Bilbao': {
    lead: 'Bilbao se organiza en torno a la ría del Nervión-Ibaizabal. Su relieve, los distritos y las conexiones entre ambas márgenes son referencias básicas para el estudio municipal.',
    sections: [
      ['Distritos', 'Los ocho distritos son Deusto, Uribarri, Otxarkoaga-Txurdinaga, Begoña, Ibaiondo, Abando, Rekalde y Basurto-Zorrotza. Los consejos de distrito sirven como espacios de participación municipal. Un distrito agrupa barrios y no equivale a un barrio concreto.'],
      ['Ría y márgenes', 'La ría atraviesa el municipio y estructura sus comunicaciones. La margen se determina mirando aguas abajo. En el entorno de Bilbao destacan los puentes que conectan ambas orillas y los espacios de ribera de Abandoibarra y Zorrotzaurre.'],
      ['Relieve', 'Artxanda y el monte Avril se sitúan en el entorno norte. Al sur destacan Pagasarri y Arraiz. Kobetas forma parte de las elevaciones del entorno occidental. Relaciona los nombres con su posición respecto a la ría.'],
      ['Red urbana', 'La A-8 y la AP-8 forman parte de corredores de alta capacidad del entorno metropolitano. La BI-30 conecta zonas del corredor de Txorierri. Para distinguir vías, relaciona código, municipio y enlaces en un mapa fechado. El sentido de una calle puede cambiar.']
    ],
    check: ['¿Cuál de estos nombres corresponde a un distrito de Bilbao?', 'Ibaiondo', 'Getxo', 'Barakaldo', 'Basauri']
  },
  'Geografía de Donostia': {
    lead: 'Donostia se sitúa en la costa de Gipuzkoa. El Urumea, las bahías y los montes urbanos permiten organizar el estudio de barrios y vías.',
    sections: [
      ['Costa', 'La Concha y Ondarreta se encuentran en la bahía de La Concha, junto a la isla de Santa Clara. La Zurriola se sitúa en Gros, al este de la desembocadura del Urumea. La posición relativa ayuda a distinguir las tres playas.'],
      ['Río y barrios', 'El Urumea atraviesa la ciudad antes de desembocar en el Cantábrico. Egia se sitúa junto a la margen izquierda del río en su mayor parte. Loiola ocupa un tramo más al sur. Los puentes enlazan ambos lados del cauce.'],
      ['Montes', 'Urgull se eleva sobre la Parte Vieja y el puerto. Ulía conecta el entorno urbano con Pasaia. Igeldo queda al oeste de la bahía. El plan municipal de emergencia de 2016 recoge como referencias aproximadas Urgull 125 m, Ulía 234 m e Igeldo 279 m.'],
      ['Lectura del plano', 'Relaciona cada barrio con sus referencias físicas. Gros queda junto a Zurriola, mientras el Antiguo se sitúa al oeste de La Concha. Una calle puede atravesar varios barrios. El callejero y el mapa municipal permiten comprobar nombres y límites.']
    ],
    check: ['¿Qué playa se encuentra al este de la desembocadura del Urumea?', 'Zurriola', 'Ondarreta', 'La Concha', 'La Arena']
  },
  'Territorio de Navarra': {
    lead: 'La geografía navarra se comprende mediante el contraste entre el Pirineo, las cuencas interiores y la Ribera. La red hidrográfica vierte hacia el Mediterráneo o el Cantábrico.',
    sections: [
      ['Vertientes', 'La mayor parte del territorio pertenece a la cuenca del Ebro. En la vertiente cantábrica se encuentran el Bidasoa, el Oria y el Urumea, además de cauces que continúan hacia Francia. La divisoria separa direcciones de drenaje.'],
      ['Ríos principales', 'El Arga pasa por Pamplona y desemboca en el Aragón en Funes. El Aragón desemboca en el Ebro en Milagro. El Ega desemboca en el Ebro en San Adrián. El Bidasoa alcanza el Cantábrico tras pasar por el entorno de Endarlatza.'],
      ['Relieve', 'El Pirineo se extiende por el norte oriental. Las cuencas de Pamplona y de Lumbier-Aoiz forman parte del espacio interior. Hacia el sur se abre la Ribera del Ebro, con formas de relieve y condiciones climáticas diferentes.'],
      ['Relaciones territoriales', 'Pamplona/Iruña es la capital foral y Tudela se sitúa en la Ribera. Estella-Lizarra se relaciona con el valle del Ega. Al estudiar una localidad, vincula su posición con el río, la comarca geográfica y las comunicaciones.']
    ],
    check: ['¿Dónde desemboca el Arga?', 'En el Aragón, en Funes', 'En el Ebro, en Milagro', 'En el Cantábrico, en Endarlatza', 'En el Ega, en San Adrián']
  },
  'Instituciones y legislación de Navarra': {
    lead: 'La Ley Orgánica 13/1982, conocida como Amejoramiento del Fuero, establece el marco institucional de la Comunidad Foral de Navarra.',
    sections: [
      ['Instituciones forales', 'El artículo 10 identifica al Parlamento o Cortes de Navarra, al Gobierno de Navarra o Diputación Foral y a la Presidencia de la Comunidad Foral. Cada institución tiene funciones diferenciadas.'],
      ['Parlamento', 'El Parlamento representa al pueblo navarro. Ejerce la potestad legislativa, aprueba presupuestos y cuentas y controla e impulsa la acción del Gobierno. La ley foral regula la elección de sus miembros en el marco del Amejoramiento.'],
      ['Gobierno y Presidencia', 'El Gobierno ejerce funciones ejecutivas y administrativas. La Presidencia dirige su actuación y ostenta la más alta representación de Navarra. El procedimiento de elección de la Presidencia se regula en el artículo 29 del Amejoramiento.'],
      ['Normas y publicación', 'Las leyes forales se aprueban en el Parlamento. La Ley Foral 14/2004 regula el Gobierno y su Presidente. El Boletín Oficial de Navarra publica disposiciones y actos. Diferencia la ley foral del reglamento dictado en ejercicio de la potestad reglamentaria.']
    ],
    check: ['¿Qué institución aprueba los presupuestos de Navarra?', 'El Parlamento de Navarra', 'La Cámara de Comptos', 'El Defensor del Pueblo', 'La Delegación del Gobierno']
  },
  'Territorios históricos de Euskadi': {
    lead: 'Álava, Bizkaia y Gipuzkoa son los tres territorios históricos de Euskadi. Sus instituciones forales conviven con las instituciones comunes de la comunidad autónoma.',
    sections: [
      ['Territorios y capitales', 'Álava tiene como capital Vitoria-Gasteiz, Bizkaia Bilbao y Gipuzkoa Donostia-San Sebastián. La sede de las instituciones comunes vascas se encuentra en Vitoria-Gasteiz. Las capitales territoriales no equivalen a los órganos forales.'],
      ['Instituciones', 'Cada territorio cuenta con Juntas Generales y una Diputación Foral. Las Juntas ejercen funciones normativas y de control dentro de su ámbito. Las diputaciones son órganos ejecutivos. El Estatuto y la Ley de Territorios Históricos articulan la distribución competencial.'],
      ['Ríos y vertientes', 'El Ebro pertenece a la vertiente mediterránea y discurre por el entorno meridional de Álava. El Nervión-Ibaizabal se relaciona con la ría de Bilbao. El Oria y el Urumea pertenecen a la vertiente cantábrica.'],
      ['Lectura territorial', 'Los límites administrativos y las cuencas hidrográficas responden a criterios diferentes. Una cuenca puede atravesar varios municipios o territorios. Para estudiar una vía o un río, relaciona su recorrido con el mapa y las divisiones administrativas.']
    ],
    check: ['¿Cuáles son los tres territorios históricos de Euskadi?', 'Álava, Bizkaia y Gipuzkoa', 'Bizkaia, Navarra y Gipuzkoa', 'Álava, Navarra y La Rioja', 'Gipuzkoa, Navarra y Álava']
  }
}

