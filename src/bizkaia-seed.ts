import { type AppData, type Topic } from './model'

// Selección propia de estudio basada en el anexo V de las bases de 2025.
export const bizkaiaBases='https://www.bizkaia.eus/lehendakaritza/Bao_bob/2025/11/17/I-1220_cas.pdf?hash=709ab0d306568224d66ec27c9659cbd6'
type Entry=[number,string,string,string,string,string[]]
const entries:Entry[]=[
 [3,'Instituciones comunes y forales','La Ley 27/1983 distribuye competencias entre las instituciones comunes de Euskadi y los órganos forales. Distingue competencias exclusivas y funciones de desarrollo y ejecución.','¿Qué regula la Ley 27/1983?','Las relaciones entre instituciones comunes y órganos forales',['La organización de la Unión Europea','La protección civil estatal','La contratación privada']],
 [4,'Instituciones de Bizkaia','La Norma Foral 3/1987 regula la elección y funcionamiento de las instituciones forales. Las Juntas Generales ejercen funciones normativas y de control y la Diputación desarrolla la función ejecutiva.','¿Qué norma se refiere a las instituciones forales de Bizkaia?','Norma Foral 3/1987',['Ley 31/1995','Real Decreto 513/2017','Ley 39/2015']],
 [5,'Concierto Económico','La Ley 12/2002 regula el Concierto Económico. Distingue los tributos concertados y las relaciones financieras entre el Estado y el País Vasco.','¿Qué norma aprueba el Concierto Económico?','Ley 12/2002',['Ley 27/1983','Ley 11/2022','Ley 2/2016']],
 [6,'Hacienda Foral','El Decreto Foral Normativo 5/2013 recoge el texto refundido presupuestario de Bizkaia. Identifica el ámbito de aplicación y los derechos y obligaciones económicas.','¿A qué materia se refiere el texto refundido aprobado por el DFN 5/2013?','Régimen presupuestario de Bizkaia',['Seguridad industrial','Autoprotección vasca','Procedimiento electoral']],
 [7,'Régimen local','La Ley 7/1985 establece las bases del régimen local y la Ley 2/2016 regula las instituciones locales de Euskadi. Compara los ámbitos de ambas normas.','¿Qué norma trata las instituciones locales de Euskadi?','Ley 2/2016',['Ley 12/2023','Ley 12/2002','Ley 27/1983']],
 [8,'Actos administrativos','El título III de la Ley 39/2015 aborda los actos administrativos, incluidos sus requisitos, eficacia e invalidez. Distingue nulidad y anulabilidad.','¿Qué materia regula el título III de la Ley 39/2015?','Actos administrativos',['Concierto económico','Prevención laboral','Instituciones forales']],
 [9,'Procedimiento administrativo','El título IV de la Ley 39/2015 regula el procedimiento administrativo común. Estudia iniciación, ordenación, instrucción y finalización.','¿Qué título de la Ley 39/2015 trata el procedimiento administrativo común?','Título IV',['Título I','Título II','Título III']],
 [10,'Empleo público vasco','La Ley 11/2022 aborda el empleo público vasco. El anexo de Bizkaia señala el personal y sus derechos, deberes e incompatibilidades.','¿Qué ley corresponde al empleo público vasco?','Ley 11/2022',['Ley 10/1982','Ley 12/2002','Ley 31/1995']],
 [11,'Normalización del euskera','La Ley 10/1982 establece el marco básico de normalización del uso del euskera. Revisa los derechos lingüísticos y deberes de los poderes públicos.','¿Qué norma establece el marco básico de normalización del euskera?','Ley 10/1982',['Ley 39/2015','Ley 12/2023','Ley 12/2002']],
 [14,'Transparencia de Bizkaia','La Norma Foral 1/2016 distingue publicidad activa y derecho de acceso a la información pública. Revisa sus límites y la comisión de reclamaciones.','¿Qué distingue la publicidad activa?','La difusión de información por iniciativa de la entidad',['La solicitud individual de acceso','La aprobación de presupuestos','La publicación exclusiva de sentencias']],
 [15,'Seguridad de la información foral','El Decreto Foral 81/2023 aprueba la política de seguridad de la información y protección de datos personales del sector público foral. Revisa las responsabilidades y los artículos citados en las bases.','¿Qué materia aborda el Decreto Foral 81/2023?','Seguridad de la información y protección de datos',['Régimen presupuestario','Plan territorial LABI','Código Técnico de la Edificación']],
 [19,'Plan Foral de Emergencias','El Decreto Foral 90/2022 regula el Plan Foral de Emergencias de Bizkaia. El anexo V de las bases de 2025 delimita sus anexos excluidos. Contrasta su alcance con el plan territorial de Euskadi.','¿Qué plan regula el Decreto Foral 90/2022 de Bizkaia?','Plan Foral de Emergencias',['Plan LABI','Plan Nacional de Salvamento','Plan de Autoprotección de un edificio']],
 [38,'Cartografía y coordenadas','La escala relaciona distancias del mapa y del terreno. Las curvas de nivel unen puntos de igual altitud. Distingue coordenadas geográficas y UTM.','¿Qué representa una curva de nivel?','Puntos de igual altitud',['Puntos de igual longitud','Límites municipales','Rutas de carretera']],
 [39,'Relieve e hidrología de Bizkaia','El tema comprende sierras, cumbres, cuencas, ríos, embalses y litoral. Trabaja con cartografía oficial y registra la ubicación y altitud de cada cumbre.','¿Qué dato permite relacionar un río con su territorio de drenaje?','Su cuenca hidrográfica',['Su escala cartográfica','Su municipio más poblado','Su longitud exclusivamente']],
 [40,'Comarcas y municipios de Bizkaia','El tema incluye comarcas, municipios, límites, población, polígonos y áreas de influencia de los parques. Consulta los datos territoriales oficiales y su fecha.','¿Qué recurso ayuda a comprobar límites municipales?','La cartografía administrativa oficial',['Una lista de vehículos','Un manual de hidráulica','Un índice de legislación']],
 [41,'Red viaria de Bizkaia','Estudia la denominación y recorrido de las carreteras del territorio con cartografía oficial. Relaciona cada vía con los municipios que comunica.','¿Qué pide estudiar el tema 41 del anexo V de 2025?','Denominación y recorrido de la red viaria',['La composición de los edificios','Las cuencas hidrográficas','Los derechos constitucionales']]
]
export function addBizkaia(data:AppData):AppData {
  const d=structuredClone(data)
  if(d.seedVersion>=2)return d
  const call=d.calls.find(c=>c.id==='seed-bizkaia')
  if(call&&call.source.includes('bizkaia-aprueba-39')){
    call.source=bizkaiaBases
    call.name='Bizkaia · Bombero/a conductor/a 2025'
    call.status='Bases publicadas · BOB 220 de 17/11/2025'
    call.published='2025-11-17'
    call.bases='Decreto Foral 209/2025. Bases específicas y anexo V. Consulta correcciones oficiales.'
    call.syllabus='Anexo V: partes I, II y III. Consultar el alcance de cada tema.'
    call.evaluation='Base 6.1.1: dos test de 75 preguntas y 10 de reserva cada uno. Acierto +3, error −1. Ver bases y correcciones.'
  }
  for(const [n,title,notes,text,answer,wrong] of entries){
    const id='bizkaia-2025-topic-'+n
    const t:Topic={id,callId:'seed-bizkaia',block:n<16?'Normativa':n<22?'Protección civil':'Territorio',parentId:'',
      title:'B'+n+' · '+title,notes,summary:notes,concepts:'Anexo V, tema '+n+'. Comprueba la redacción y las exclusiones de las bases.',source:bizkaiaBases,reviewed:'',read:false,annotation:'Tema incluido en el anexo V de 2025. Resumen y pregunta de elaboración propia.',updated:'2026-05-04'}
    if(!d.topics.some(x=>x.id===id))d.topics.push(t)
    const qid=id+'-q'
    const correct=n%4, options=[...wrong];options.splice(correct,0,answer)
    if(!d.questions.some(q=>q.id===qid))d.questions.push({id:qid,topicId:id,text,options,correct,explanation:answer+'. '+notes,reasons:[],difficulty:1,kind:'practice',source:bizkaiaBases,page:'Anexo V, tema '+n,reviewed:true,updated:t.updated})
    if(!d.cards.some(c=>c.id===qid+'-card'))d.cards.push({id:qid+'-card',topicId:id,front:text,back:answer,source:bizkaiaBases,page:'Anexo V, tema '+n,due:'',schedule:'',lastReview:'',updated:t.updated})
  }
  d.seedVersion=2
  return d
}
