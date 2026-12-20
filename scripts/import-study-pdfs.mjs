// Textos publicados por las administraciones. Los documentos conservan su edición de origen.
import { readFile, writeFile } from 'node:fs/promises'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
const sources=[
  [15,'Decreto Foral 81/2023','https://aparkabisa.dpeteria.com/wp-content/uploads/2025/06/Politica-Seguridad-de-la-Informacion.pdf',
    'https://www.bizkaia.eus/lehendakaritza/Bao_bob/2023/07/06/I-832_cas.pdf?hash=185d5c39c51dfea87009065183f76da7','Publicación BOB 130 de 06/07/2023'],
  [18,'Plan LABI · Decreto 153/1997','https://www.euskadi.eus/contenidos/informacion/normativa_contenido/es_def/adjuntos/LABI%20CONSOLIDADO-es.pdf',
    'https://www.euskadi.eus/gobierno-vasco/-/plan-proteccion-civil-euskadi/','Texto consolidado publicado por el Gobierno Vasco'],
  [20,'Decreto 277/2010','https://www.osalan.euskadi.eus/contenidos/informacion/normativa_contenido/es_def/adjuntos/CONSOLIDADO-Decreto-277-es.pdf',
    'https://www.euskadi.eus/informacion/cont_normativapc/web01-a2inguru/es/','Texto consolidado publicado por Osalan']
]
for(const [n,title,url,source,edition] of sources){
  const res=await fetch(url), bytes=new Uint8Array(await res.arrayBuffer())
  if(!res.ok||Buffer.from(bytes.subarray(0,4)).toString()!=='%PDF')throw new Error('PDF inválido B'+n)
  const pdf=await pdfjs.getDocument({data:bytes,useSystemFonts:true}).promise
  const blocks=[]
  for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i), content=await page.getTextContent()
    let text=''
    for(const item of content.items)if('str' in item)text+=item.str+(item.hasEOL?'\n':' ')
    text=text.split('\n').map(l=>l.trim()).filter(Boolean).join('\n')
    if(text)blocks.push({title:'Página '+i,text})
  }
  await pdf.destroy()
  let docs=[]
  try{docs=JSON.parse(await readFile('public/study-laws/b'+n+'.json','utf8'))}catch{}
  docs=docs.filter(d=>d.title!==title)
  docs.push({title,source,edition,blocks,format:'pdf-text'})
  await writeFile('public/study-laws/b'+n+'.json',JSON.stringify(docs),'utf8')
  console.log(n,blocks.length)
}

