import { writeFile } from 'node:fs/promises'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'

const url='https://www.codigotecnico.org/pdf/Documentos/SI/DBSI_RSCIEI.pdf'
const res=await fetch(url),bytes=new Uint8Array(await res.arrayBuffer())
if(!res.ok||Buffer.from(bytes.subarray(0,4)).toString()!=='%PDF')throw Error('PDF del CTE no disponible')
const pdf=await pdfjs.getDocument({data:bytes,useSystemFonts:true}).promise
const blocks=[]
for(const [start,end,section] of [[10,18,'SI 1 · Propagación interior'],[19,21,'SI 2 · Propagación exterior'],
  [32,35,'SI 4 · Instalaciones'],[36,37,'SI 5 · Intervención de bomberos'],[42,52,'Anejo A · Terminología']]){
  for(let i=start;i<=end;i++){
    const page=await pdf.getPage(i),content=await page.getTextContent()
    const text=content.items.filter(x=>'str' in x).map(x=>x.str+(x.hasEOL?'\n':' ')).join('').trim()
    if(text)blocks.push({title:section+' · página '+i,text})
  }
}
await pdf.destroy()
await writeFile('public/study-laws/b23.json',JSON.stringify([{title:'CTE · Documento Básico SI',
  source:'https://www.codigotecnico.org/DocumentosCTE/SeguridadEnCasoDeIncendio.html',
  edition:'Articulado de 04/03/2025 · Ministerio de Vivienda',blocks,format:'pdf-text'}]),'utf8')
console.log('Páginas seleccionadas del DB-SI',blocks.length)
