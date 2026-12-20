import { addBizkaia } from './bizkaia-seed'
import { addStudyChapters } from './study-seed'
import { defaultConfig, type AppData, type Call, type Topic, type Question } from './model'

const sources={
  joint:'https://ssl7.gipuzkoa.eus/convocatorias/seleccion/apuntes/ep005339-20221117075448.pdf',
  bilbao:'https://www.ivap.euskadi.eus/contenidos/empleo_publico/bilbao_bombero/es_def/adjuntos/Bases_Bilbao_Bombero.pdf',
  donostia:'https://donostia.eus/app/info/ofertadeempleo.nsf/frmOferta?ReadForm=&idioma=cas&ord=1&sf=1',
  bizkaia:'https://www.bizkaia.eus/es/web/udalzerbitzukatalogoa/noticias/-/news/detailView/bizkaia-aprueba-39-plazas-de-bomberos-y-bomberas-dentro-de-la-segunda-fase-de-la-oferta-de-empleo-publico-2025',
  navarra:'https://www.navarra.es/es/tramites/on/-/line/bombero-oposicion-2026',
  navExam:'https://www.navarra.es/documents/48192/58136846/Prueba%2Bmodelo%2BB.pdf/af6d492d-f482-33db-f6da-d7091d73221c?t=1782823046259',
  araba:'https://suhiltzaileak.araba.eus/es/portal-de-empleo'
}
const checked='2026-05-04'
type SeedCall={id:string;name:string;authority:string;places:string;status:string;source:string;bases:string;syllabus:string}
const calls:SeedCall[]=[
  {id:'joint',name:'Gipuzkoa · Araba — convocatoria conjunta 2022',authority:'Diputación Foral de Gipuzkoa / Arabako Foru Suhiltzaileak',places:'114 (conjunto)',status:'Histórica',source:sources.joint,bases:'Referencia bibliográfica oficial de la convocatoria conjunta. Consultar las bases completas en BOPV de 26/07/2022.',syllabus:'Bibliografía orientativa específica publicada en 2022.'},
  {id:'bilbao',name:'Bilbao — bases de bombero/a 2022',authority:'Ayuntamiento de Bilbao',places:'32',status:'Histórica',source:sources.bilbao,bases:'BOB de 28/01/2022. Anexo I con materias comunes y específicas.',syllabus:'Anexo I de las bases específicas.'},
  {id:'bizkaia',name:'Bizkaia — OPE 2025',authority:'Diputación Foral de Bizkaia',places:'39 anunciadas',status:'Bases aprobadas en noviembre de 2025; consultar BOB',source:sources.bizkaia,bases:'La nota oficial anuncia plazas. Consultar la publicación de bases en el BOB antes de fijar requisitos.',syllabus:'Pendiente de contrastar las bases específicas.'},
  {id:'donostia',name:'Donostia — bolsa y procesos de bombero/a',authority:'Ayuntamiento de Donostia',places:'',status:'Consultar portal oficial',source:sources.donostia,bases:'El portal municipal reúne procesos y documentos. Verificar cada ficha y sus correcciones.',syllabus:'Los anexos de cada proceso determinan el temario aplicable.'},
  {id:'araba',name:'Álava — portal de empleo de bomberos',authority:'Arabako Foru Suhiltzaileak',places:'',status:'Consultar portal oficial',source:sources.araba,bases:'Portal de procesos selectivos. Los borradores carecen de validez jurídica.',syllabus:'Consultar bases definitivas y convocatoria conjunta de 2022.'},
  {id:'navarra',name:'Navarra — oposición de bombero/a 2026',authority:'Gobierno de Navarra',places:'42',status:'Proceso 2026; inscripción histórica',source:sources.navarra,bases:'Resolución 762/2026, de 3 de marzo. BON 59 de 24/03/2026.',syllabus:'Legislación e instituciones; territorio; conocimientos específicos.'}
]
// Resúmenes propios de orientación. El alcance exacto se consulta en cada anexo.
const themes:[string,string,string,string[]][]=[
  ['Normativa','Gestión de emergencias en Euskadi','El texto refundido organiza derechos, deberes, protección civil y servicios de emergencia. Estudia el ámbito de cada título y distingue las competencias administrativas.',['joint','bilbao','donostia','araba']],
  ['Normativa','Servicios de prevención y salvamento','La Ley 12/2023 regula los servicios vascos de prevención, extinción y salvamento. Revisa objeto, organización y funciones en su texto vigente.',['donostia','araba']],
  ['Protección civil','Plan LABI','El plan territorial articula riesgos, recursos, dirección y coordinación. Distingue planificación, activación y fases según la edición exigida.',['joint','bilbao','donostia','araba']],
  ['Protección civil','Tácticas del sistema vasco','Identifica la clasificación y finalidad de las tácticas oficiales. Comprueba la orden y modificaciones aplicables a cada convocatoria.',['joint','bilbao','donostia','araba']],
  ['Normativa','Autoprotección en Euskadi','El Decreto 277/2010 establece obligaciones para determinadas actividades y centros. Repasa ámbito de aplicación, contenido y responsabilidades.',['donostia']],
  ['Normativa','Instalaciones de protección contra incendios','El RIPCI organiza requisitos de instalación, puesta en servicio, mantenimiento e inspección. Diferencia obligaciones de los agentes y documentación.',['donostia','bilbao','joint','araba']],
  ['Normativa','CTE y seguridad contra incendios','El documento DB-SI organiza exigencias relativas a propagación, evacuación, instalaciones, intervención y resistencia. Revisa los apartados citados en cada base.',['bilbao','donostia']],
  ['Normativa','Seguridad industrial contra incendios','El reglamento de establecimientos industriales establece un marco específico para estos edificios. Contrasta el RD 164/2025 con las referencias de bases anteriores.',['donostia']],
  ['Normativa','Constitución y autonomía vasca','La Constitución y el Estatuto describen instituciones, derechos y distribución competencial. Compara los niveles estatal y autonómico.',['bilbao','joint','araba']],
  ['Normativa','Prevención de riesgos e igualdad','La prevención se centra en obligaciones y derechos en el trabajo. Las normas de igualdad establecen principios y medidas públicas. Comprueba las normas concretas del anexo.',['bilbao','joint','araba']],
  ['Ciencia del fuego','Teoría de la combustión','La combustión requiere combustible, comburente y energía; el modelo del tetraedro incorpora la reacción en cadena. Distingue combustión e incendio y reconoce transferencia térmica.',['joint','bilbao','donostia','araba','navarra']],
  ['Ciencia del fuego','Evolución del incendio interior','La evolución depende del combustible, la ventilación y el recinto. Estudia las fases y los conceptos de transferencia de calor con el manual indicado.',['joint','bilbao','donostia','araba','navarra']],
  ['Ciencia del fuego','Agentes y mecanismos de extinción','Relaciona enfriamiento, sofocación y separación del combustible con las propiedades generales de los agentes. Compara limitaciones en el manual oficial.',['joint','bilbao','donostia','araba','navarra']],
  ['Ciencia del fuego','Incendios de vegetación','El combustible, la meteorología y la topografía influyen en la propagación. Distingue riesgos naturales y factores que modifican el comportamiento del fuego.',['joint','donostia','araba','navarra']],
  ['Ciencia del fuego','Incendios industriales y túneles','Estudia cómo el tipo de recinto y sus condiciones modifican el riesgo. Consulta los capítulos asignados en cada convocatoria.',['donostia','araba']],
  ['Hidráulica','Presión, caudal y pérdidas','Distingue presión de caudal. Revisa unidades, continuidad y pérdidas de carga con ejercicios académicos del manual de referencia.',['bilbao','donostia','araba','joint','navarra']],
  ['Recursos','Protección respiratoria y EPI','Diferencia funciones generales, limitaciones y responsabilidades de revisión conforme al manual y la normativa exigidos.',['bilbao','donostia','araba','joint','navarra']],
  ['Recursos','Vehículos y material','Reconoce categorías y funciones generales de los recursos del servicio. Estudia las fichas y denominaciones del manual de cada base.',['donostia','araba','joint','navarra']],
  ['Salvamento','Urgencias sanitarias y valoración','Organiza los conceptos de valoración, signos vitales y clasificación de incidentes. Utiliza guías sanitarias vigentes y formación acreditada para práctica clínica.',['bilbao','joint','donostia','araba','navarra']],
  ['Salvamento','Rescate en altura y estructuras','Identifica las categorías de riesgo, coordinación y limitaciones descritas en el manual oficial. La práctica requiere formación supervisada.',['donostia','araba','navarra']],
  ['Salvamento','Accidentes de tráfico y ferrocarril','Compara los riesgos generales de cada entorno y la coordinación entre servicios. Consulta la edición y capítulos exigidos.',['joint','donostia','araba','navarra']],
  ['Riesgos','Construcción y estabilidad','Distingue elementos estructurales y no estructurales, cargas y daños. Estudia su terminología y los límites de la evaluación visual.',['bilbao','donostia','araba','navarra']],
  ['Riesgos','Riesgo eléctrico y redes','Diferencia conceptos básicos de electricidad y tipos de redes. Revisa riesgos generales y responsabilidades según fuentes oficiales.',['bilbao','joint','donostia','araba','navarra']],
  ['Riesgos','Mercancías peligrosas y NRBQ','Estudia categorías de peligro, etiquetado y organización de emergencias desde la documentación oficial.',['bilbao','joint','donostia','araba','navarra']],
  ['Riesgos','Fenómenos naturales y meteorología','Relaciona peligros naturales con exposición y vulnerabilidad. Revisa cómo se estructuran los avisos y la planificación de protección civil.',['bilbao','joint','donostia','araba','navarra']],
  ['Territorio','Geografía de Bilbao','Localiza distritos, barrios, infraestructuras y red viaria en el callejero municipal oficial. Verifica los sentidos de circulación con cartografía actualizada.',['bilbao']],
  ['Territorio','Geografía de Donostia','Estudia relieve, costa, hidrografía, barrios, red viaria e infraestructuras con la cartografía municipal.',['donostia']],
  ['Territorio','Territorio de Navarra','Repasa municipios, vías y accidentes geográficos con cartografía oficial de Navarra. La convocatoria de 2026 contempla un bloque territorial.',['navarra']],
  ['Normativa','Instituciones y legislación de Navarra','Distingue instituciones forales, régimen administrativo y normas propias. Consulta el anexo vigente de Navarra para delimitar artículos.',['navarra']],
  ['Territorio','Territorios históricos de Euskadi','Como ampliación orientativa, organiza mapas de municipios, vías y relieve de Gipuzkoa, Bizkaia y Álava. Confirma su alcance en las bases concretas.',['joint','bizkaia','araba']]
]
// Preguntas originales de repaso conceptual. No son preguntas oficiales.
const practice:[string,string,string[],number][]=[
  ['Teoría de la combustión','¿Qué elemento añade el tetraedro al triángulo del fuego?',['La reacción en cadena','La presión atmosférica','La humedad relativa','La temperatura exterior'],0],
  ['Evolución del incendio interior','¿Qué factor influye en la evolución de un incendio interior?',['Solo el color de las paredes','La ventilación del recinto','Únicamente la hora del día','Solo el nombre del edificio'],1],
  ['Presión, caudal y pérdidas','¿Qué expresa el caudal volumétrico?',['Fuerza por unidad de superficie','Volumen por unidad de tiempo','Masa por unidad de volumen','Energía por unidad de masa'],1],
  ['Construcción y estabilidad','¿Qué caracteriza a un elemento estructural?',['Siempre es un acabado','Contribuye a transmitir cargas','Solo cumple una función estética','Nunca recibe esfuerzos'],1],
  ['Fenómenos naturales y meteorología','¿Qué distingue la vulnerabilidad del peligro?',['La vulnerabilidad describe la susceptibilidad al daño','Son siempre equivalentes','El peligro mide solo la población','La vulnerabilidad es una predicción exacta'],0],
  ['Incendios de vegetación','¿Qué conjunto influye en la propagación de un incendio forestal?',['Solo la altitud','Combustible, meteorología y relieve','Solo la humedad del suelo','Solo el tipo de vía cercana'],1],
  ['Plan LABI','¿Qué función general cumple un plan territorial de protección civil?',['Sustituir toda normativa municipal','Organizar recursos y coordinación ante emergencias','Fijar salarios del personal','Regular exclusivamente el tráfico'],1],
  ['CTE y seguridad contra incendios','¿A qué se refiere SI 1 del DB-SI?',['Propagación interior','Propagación exterior','Instalaciones de protección','Intervención de bomberos'],0],
  ['CTE y seguridad contra incendios','¿Qué apartado del DB-SI trata la evacuación de ocupantes?',['SI 2','SI 3','SI 4','SI 6'],1],
  ['Constitución y autonomía vasca','¿Qué norma aprueba el Estatuto de Autonomía del País Vasco?',['Ley Orgánica 3/1979','Ley 39/2015','Ley 31/1995','Real Decreto 513/2017'],0],
  ['Instalaciones de protección contra incendios','¿Qué regula con carácter general el RIPCI?',['La organización electoral','Las instalaciones de protección contra incendios','La clasificación de municipios','El régimen de contratación pública'],1],
  ['Geografía de Donostia','¿Qué recurso es adecuado para verificar el callejero municipal?',['Una noticia sin fecha','La cartografía oficial municipal','Un temario sin fuentes','Una lista de memoria sin contrastar'],1],
  ['Instituciones y legislación de Navarra','¿Qué institución ejerce la potestad legislativa foral?',['El Parlamento de Navarra','La Cámara de Comptos','El Defensor del Pueblo','La Delegación del Gobierno'],0],
  ['Seguridad industrial contra incendios','¿Qué ámbito aborda el reglamento de seguridad contra incendios industriales?',['Todos los usos sin distinción','Establecimientos industriales','Solo viviendas unifamiliares','Solo vías públicas'],1],
  ['Autoprotección en Euskadi','¿Qué conviene comprobar primero al estudiar una obligación de autoprotección?',['El ámbito de aplicación de la norma','Solo la fecha de impresión','El color del manual','La nota del último simulacro'],0]
]
export function withSeed(data:AppData):AppData {
  const d=structuredClone(data)
  if(d.seedVersion>=1)return addStudyChapters(addBizkaia(d))
  for(const c of calls) if(!d.calls.some(x=>x.id==='seed-'+c.id)) {
    const item:Call={...c,id:'seed-'+c.id,published:'',deadline:'',examDate:'',requirements:'Consultar bases oficiales.',
      licences:'Consultar bases oficiales.',evaluation:'Consultar bases oficiales.',updated:checked,checklist:[],config:defaultConfig()}
    d.calls.push(item)
  }
  for(const [block,title,summary,regions] of themes) for(const region of regions) {
    const id='seed-'+region+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
    if(d.topics.some(t=>t.id===id))continue
    const call=calls.find(c=>c.id===region)!
    const t:Topic={id,callId:'seed-'+region,block,parentId:'',title,notes:summary,summary,
      concepts:'Lee la fuente y contrasta el alcance exacto del anexo de esta convocatoria.',source:call.source,
      reviewed:'',read:false,annotation:'Material de orientación elaborado a partir de referencias. La inclusión futura no está garantizada.',updated:checked}
    d.topics.push(t)
  }
  for(const [title,text,options,correct] of practice) for(const t of d.topics.filter(t=>t.id.startsWith('seed-')&&t.title===title)) {
    const id='practice-'+t.id+'-'+text.toLowerCase().replace(/[^a-z0-9]+/g,'-')
    if(d.questions.some(q=>q.id===id))continue
    const q:Question={id,topicId:t.id,text,options,correct,explanation:options[correct]+'. Consulta la síntesis del tema y contrasta la fuente de la convocatoria.',
      reasons:[],difficulty:1,kind:'practice',source:t.source,page:'',reviewed:true,updated:checked}
    d.questions.push(q)
    d.cards.push({id:'card-'+id,topicId:t.id,front:text,back:options[correct],source:t.source,page:'',due:'',schedule:'',lastReview:'',updated:checked})
  }
  d.seedVersion=1
  return addStudyChapters(addBizkaia(d))
}

