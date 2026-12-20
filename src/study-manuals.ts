export type StudyManual = {
  id: string
  title: string
  publisher: string
  edition: string
  scope: string
  source: string
  url?: string
  localFile?: string
}

const araba = 'https://suhiltzaileak.araba.eus/documents/2160217/2160430/'
const arabaIndex = 'https://suhiltzaileak.araba.eus/es/manual-bomberas-bomberos'
const arabaManual = (id:string,title:string,path:string,scope:string):StudyManual => ({
  id,title,publisher:'Servicio de Bomberos de Álava',edition:'Manual del Bombero · junio de 2011',
  scope,source:arabaIndex,url:araba+path
})

const manuals:Record<string,StudyManual> = {
  tactics: {
    id:'tacticas-2023',title:'Tácticas operativas del Sistema Vasco de Atención de Emergencias',
    publisher:'Gobierno Vasco · Departamento de Seguridad',edition:'6.ª edición · mayo de 2023',
    scope:'Consulta el listado general y las tácticas concretas indicadas en el tema.',
    source:'https://www.euskadi.eus/gobierno-vasco/-/tacticas-operativas-sistema-vasco-emergencias/',
    url:'https://www.euskadi.eus/contenidos/informacion/tacticas_operativas/es_doc/adjuntos/1-TACTICAS_EMERGENCIAS-es.pdf'
  },
  fire:arabaManual('manual-2-1','Principios de lucha contra incendios',
    '2.1.Principios%2Bde%2Blucha%2Bcontra%2BIncendios.pdf/025a3032-2541-f8b6-f990-43ff2dc92fc7?t=1570782014070',
    'Estudia los conceptos y apartados del fuego señalados en el tema.'),
  construction:arabaManual('manual-3-4','Principios de construcción y estabilización de estructuras',
    '3.4.Principios%2Bde%2Bconstruccion%2By%2Bestabilizacion%2Bde%2Bestructuras.pdf/d894ce70-1fd2-56f3-dfaa-86100ab4f55e?t=1570782038815',
    'Contrasta los apartados exigidos con las bases de tu convocatoria.'),
  networks:arabaManual('manual-3-3','Redes de distribución e instalaciones',
    '3.3.Redes%2Bde%2Bdistribucion%2Be%2Binstalaciones.pdf/62ca2759-aae9-71ea-42bf-58458c9e80be?t=1570782035896',
    'Electricidad y gas según el alcance indicado en las bases.'),
  adr:{
    id:'adr-2025-5',title:'ADR 2025 · capítulos 5.2, 5.3 y 5.4',
    publisher:'BOE · publicación del acuerdo ADR',edition:'BOE de 3 de enero de 2025',
    scope:'Extracto de los capítulos indicados. Las bases de Bizkaia de 2025 excluyen el apartado 5.4.4.',
    source:'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-77',
    localFile:'study-manuals/adr-2025-5-2-a-5-4.pdf'
  },
  tanker:{
    id:'guia-cisternas',title:'Guía operativa de accidentes con cisternas',
    publisher:'Gobierno Vasco · publicación oficial',edition:'Guía y anexo 1',
    scope:'La convocatoria de Bizkaia de 2025 señala la guía y el anexo 1.',
    source:'https://www.euskadi.eus/contenidos/informacion/publicaciones_otros/eu_def/adjuntos/Guia_operativa_accidentes_vehiculos_cisterna.pdf',
    url:'https://www.euskadi.eus/contenidos/informacion/publicaciones_otros/eu_def/adjuntos/Guia_operativa_accidentes_vehiculos_cisterna.pdf'
  },
  medical:arabaManual('manual-1-4','Urgencias sanitarias para bomberos',
    '1.4.Urgencias%2Bsanitarias%2Bpara%2Bbomberos.pdf/8428791b-9c2c-3256-e596-9c5a9f0b4653?t=1570782011790',
    'Manual de referencia de 2011. Contrasta las recomendaciones sanitarias vigentes.'),
  breathing:arabaManual('manual-4-1','Equipos de protección respiratoria',
    '4.1.Equipos%2Bde%2Bproteccion%2Brespiratoria.pdf/0319e575-aa8b-2e57-8c32-d600dbda1d17?t=1570782040637',
    'Manual de referencia indicado en las bases de Bizkaia de 2025.'),
  pumps:arabaManual('manual-4-3','Bombas. Hidráulica básica para bomberos',
    '4.3.Bombas.%2BHidraulica%2Bbasica%2Bpara%2Bbomberos.pdf/ee71c31f-07f2-5c35-3e5e-141a93014802?t=1570782044829',
    'Manual de referencia indicado en las bases de Bizkaia de 2025.'),
  extinction:arabaManual('manual-4-2','Medios de extinción. Operaciones e instalaciones con mangueras',
    '4.2.Medios%2Bde%2Bextincion.%2BOperaciones%2Be%2Binstalaciones%2Bcon%2Bmangueras.pdf/3163d82d-6fe3-716c-9485-18a89671e8d5?t=1570782043355',
    'Las bases de Bizkaia de 2025 excluyen los puntos 5 y 6.'),
  traffic:arabaManual('manual-1-1','Rescate en accidentes de tráfico',
    '1.1.Equipos%2Bde%2Bintervencion.pdf/9da75712-f299-8459-7650-46b78c90b170?t=1570782006737',
    'El archivo oficial del volumen contiene el apartado 1.1 de rescate en tráfico.'),
  bizGuide:{
    id:'bizkaia-go-01',title:'Guía operativa de incendios · GO 01',
    publisher:'Diputación Foral de Bizkaia',edition:'Referencia publicada en la bibliografía de 2023',
    scope:'Puedes abrir aquí una copia legítima de la guía. El archivo se guarda en este dispositivo.',
    source:'https://www.bizkaia.eus/dokumentuak/07/ope/pdf/20230920145423_Bibliografia.pdf'
  },
  interior:arabaManual('manual-2-2','Incendios en interiores',
    '2.2.Incendios%2Ben%2Binteriores.pdf/aaa5147e-c7f9-3baf-00fa-c5e382ba5eed?t=1570782017070',
    'Lectura complementaria para incendios interiores.'),
  forest:arabaManual('manual-2-3','Incendios forestales',
    '2.3.Incendios%2Bforestales.pdf/ccfa790f-d6bd-e317-7842-d6062a478603?t=1570782018410',
    'Lectura complementaria para incendios forestales.')
}

const byNumber:Record<number,string[]> = {
  25:['tactics'],26:['tactics'],27:['fire'],28:['construction'],29:['networks'],30:['adr'],
  31:['tanker'],32:['medical'],33:['breathing'],34:['pumps'],35:['extinction'],36:['traffic'],37:['bizGuide']
}
const byTitle:Record<string,string[]> = {
  'Tácticas del sistema vasco':['tactics'],
  'Teoría de la combustión':['fire'],
  'Construcción y estabilidad':['construction'],
  'Riesgo eléctrico y redes':['networks'],
  'Mercancías peligrosas y NRBQ':['adr','tanker'],
  'Urgencias sanitarias y valoración':['medical'],
  'Protección respiratoria y EPI':['breathing'],
  'Presión, caudal y pérdidas':['pumps'],
  'Agentes y mecanismos de extinción':['extinction'],
  'Accidentes de tráfico y ferrocarril':['traffic'],
  'Evolución del incendio interior':['interior'],
  'Incendios de vegetación':['forest']
}

export function manualsForTopic(id:string,title:string):StudyManual[] {
  const match=/^bizkaia-2025-topic-(\d+)$/.exec(id)
  const keys=match?(byNumber[Number(match[1])]??[]):id.startsWith('seed-')?(byTitle[title]??[]):[]
  const scope=match&&Number(match[1])===25
    ?'Bizkaia 2025 · M0, M1, M2, Koba, U1–U3, SG1–SG3 y SG10, TPC/TPF, Kimika, T1–T2 y Txori.'
    :match&&Number(match[1])===26
      ?'Bizkaia 2025 · H1, HA, RBQ, Gas, Meteo, TG1–TG2, IMV, BREC, ICA, PG1 y PG3.'
      :undefined
  return keys.map(k=>scope&&k==='tactics'?{...manuals[k],scope}:manuals[k])
}
