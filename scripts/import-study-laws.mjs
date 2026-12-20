// Descarga versiones consolidadas del BOE para lectura sin conexión.
// Las fechas y los intervalos corresponden al anexo V de Bizkaia de 2025.
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const cutoff='20251117'
const sources = [
  [1,'1978-31229',[['tpreliminar','tii']]],
  [2,'1979-30177',[['tpreliminar','tiv']]],
  [3,'2012-5193',[['tpreliminar','ti'],['ti','ci'],['cii','ciii']]],
  [5,'2002-9969',[],{firstSections:['ci','cii']}],
  [7,'1985-5392',[['ti','tii']]],
  [7,'2016-4171',[],{articles:[2,3,4]}],
  [8,'2015-10565',[['tiii','tiv']]],
  [9,'2015-10565',[['tiv','tv']]],
  [10,'2023-353',[['ti-2','ti-3'],['tx-2','tx-3']]],
  [11,'2012-5539',[['tpreliminar','tsegundo']]],
  [12,'2023-9168',[['tp','ti']]],
  [13,'2023-5366',[['tp','ci-2']],{articles:[11,12,13,14]}],
  [16,'2017-5194',[['ci','cv']]],
  [17,'2023-26637',[['ci',null]]],
  [21,'1995-24292',[['ci','cvi']]],
  [22,'2017-6606',[['ci','ci-2'],['ci-4','cv-2'],['ai','ap'],['ai-2','ai-3']]],
  [24,'2025-7190',[['ci','ci-2'],['ci-3','ci-4'],['cv','cv-2']]],
  [101,'1982-20824',[]], [101,'2005-1576',[]]
]
const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',laquo:'«',raquo:'»',ndash:'–',mdash:'—',ordm:'º',ordf:'ª'}
function decode(s){
  return s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(all,key)=>{
    if(key[0]==='#')return String.fromCodePoint(key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):parseInt(key.slice(1),10))
    return entities[key]??all
  })
}
function attr(s,name){return decode(new RegExp('\\b'+name+'="([^"]*)"').exec(s)?.[1]??'')}
function plain(s){
  return decode(s.replace(/<\/(?:td|th)>/gi,' | ').replace(/<\/(?:p|li|tr|h[1-6])>/gi,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,''))
    .split('\n').map(l=>l.trim()).filter(Boolean).join('\n')
}
function parse(xml){
  return [...xml.matchAll(/<bloque\b([^>]*)>([\s\S]*?)<\/bloque>/g)].map(m=>{
    const a=m[1], versions=[...m[2].matchAll(/<version\b([^>]*)>([\s\S]*?)<\/version>/g)]
      .filter(v=>attr(v[1],'fecha_publicacion')<=cutoff && (!attr(v[1],'fecha_vigencia')||attr(v[1],'fecha_vigencia')<=cutoff))
      .sort((a,b)=>attr(a[1],'fecha_publicacion').localeCompare(attr(b[1],'fecha_publicacion')))
    const v=versions.at(-1), id=attr(a,'id'), type=attr(a,'tipo'), title=attr(a,'titulo')
    return {id,type,title,text:v?plain(v[2]):'',date:v?attr(v[1],'fecha_publicacion'):''}
  })
}
function select(blocks,ranges,extra={}){
  if(!ranges.length&&!extra.articles&&!extra.firstSections)return blocks.filter(b=>b.type!=='preambulo'&&b.type!=='encabezado'&&b.text)
  const ids=new Set()
  function range(start,end){
    const a=blocks.findIndex(b=>b.id===start), z=end?blocks.findIndex(b=>b.id===end):blocks.length
    if(a<0||z<a)throw new Error('Intervalo no encontrado '+start+' '+end)
    for(let i=a;i<z;i++)ids.add(blocks[i].id)
  }
  for(const [a,b] of ranges)range(a,b)
  for(const chapter of extra.firstSections??[]){
    const start=blocks.findIndex(b=>b.id===chapter)
    const first=blocks.findIndex((b,i)=>i>start&&b.type==='encabezado'&&/^Sección 1$/i.test(b.title))
    const end=blocks.findIndex((b,i)=>i>first&&b.type==='encabezado'&&/^Sección|^CAPÍTULO/i.test(b.title))
    if(start<0||first<0||end<0)throw new Error('Sección no encontrada '+chapter)
    ids.add(chapter)
    for(let i=first;i<end;i++)ids.add(blocks[i].id)
  }
  for(const n of extra.articles??[])ids.add('a'+n)
  return blocks.filter(b=>ids.has(b.id)&&b.text)
}
const out=resolve('public/study-laws')
await mkdir(out,{recursive:true})
const grouped=new Map()
for(const [topic,id,ranges,extra] of sources){
  const key='BOE-A-'+id, base='https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/'+key
  const [metaRes,textRes]=await Promise.all([
    fetch(base+'/metadatos',{headers:{Accept:'application/json'}}),
    fetch(base+'/texto',{headers:{Accept:'application/xml'}})
  ])
  if(!metaRes.ok||!textRes.ok)throw new Error('Error al descargar '+key)
  const metadata=await metaRes.json(), title=metadata.data?.[0]?.titulo
  const all=parse(await textRes.text()), blocks=select(all,ranges,extra)
  if(!title||!blocks.length)throw new Error('Texto vacío '+key)
  const doc={title,source:'https://www.boe.es/buscar/act.php?id='+key,cutoff,blocks:blocks.map(b=>({
    title:b.title||('Artículo '+b.id.replace(/^a/,'')),text:b.text
  }))}
  grouped.set(topic,[...(grouped.get(topic)??[]),doc])
}
for(const [topic,docs] of grouped){
  await writeFile(resolve(out,'b'+topic+'.json'),JSON.stringify(docs),'utf8')
  console.log('B'+topic,docs.map(d=>d.blocks.length).join('+'))
}
await writeFile(resolve(out,'index.json'),JSON.stringify([...grouped.keys()].sort((a,b)=>a-b)),'utf8')

