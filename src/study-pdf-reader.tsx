import { useEffect, useRef, useState, type FormEvent } from 'react'
import { openDB } from 'idb'
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, FileUp, Maximize2, Minimize2, Minus, Plus, Search, X } from 'lucide-react'
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { StudyManual } from './study-manuals'

type LocalManual = { name:string; blob:Blob }
const manualStore = () => openDB('opolab-manual-files:'+new URL('.',location.href).pathname,1,{
  upgrade(db){ db.createObjectStore('files') }
})
async function getLocal(id:string):Promise<LocalManual|undefined> {
  const db=await manualStore()
  try { return await db.get('files',id) as LocalManual|undefined } finally { db.close() }
}
async function putLocal(id:string,file:LocalManual) {
  const db=await manualStore()
  try { await db.put('files',file,id) } finally { db.close() }
}
async function removeLocal(id:string) {
  const db=await manualStore()
  try { await db.delete('files',id) } finally { db.close() }
}
const normalized=(s:string)=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
async function pageText(doc:PDFDocumentProxy,n:number) {
  const content=await (await doc.getPage(n)).getTextContent()
  return content.items.map(i=>'str' in i?i.str+('hasEOL' in i&&i.hasEOL?'\n':' '):'').join('').trim()
}

function PdfView({manual,local,initialPage,onPageChange}:{manual:StudyManual;local?:LocalManual;initialPage:number;onPageChange:(n:number)=>void}) {
  const [doc,setDoc]=useState<PDFDocumentProxy|null>(null)
  const [error,setError]=useState(false),[retry,setRetry]=useState(0),[progress,setProgress]=useState<number|null>(null)
  const [page,setPage]=useState(initialPage),[pageInput,setPageInput]=useState(String(initialPage))
  const [zoom,setZoom]=useState(1),[width,setWidth]=useState(0)
  const [expanded,setExpanded]=useState(false)
  const [textMode,setTextMode]=useState(false),[text,setText]=useState(''),[renderError,setRenderError]=useState(false)
  const [query,setQuery]=useState(''),[results,setResults]=useState<{page:number;snippet:string}[]|null>(null)
  const [searchProgress,setSearchProgress]=useState<number|null>(null),[searchError,setSearchError]=useState(false)
  const viewport=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),searchRun=useRef(0)
  const reader=useRef<HTMLDivElement>(null),expandButton=useRef<HTMLButtonElement>(null)

  useEffect(()=>{
    if(!expanded)return
    const previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow
    document.body.style.overflow='hidden';expandButton.current?.focus()
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();setExpanded(false)}
      if(e.key!=='Tab'||!reader.current)return
      const items=[...reader.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href]')]
      if(!items.length)return
      if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
      else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
    }
    document.addEventListener('keydown',key)
    return ()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',key);previous?.focus()}
  },[expanded])

  useEffect(()=>{
    let active=true, task:PDFDocumentLoadingTask|undefined
    setDoc(null);setError(false);setProgress(null)
    ;(async()=>{
      const pdfjs=await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc=workerUrl
      const input=local?{data:await local.blob.arrayBuffer()}:
        {url:manual.localFile?new URL(import.meta.env.BASE_URL+manual.localFile,document.baseURI).href:manual.url!}
      if(!active)return
      task=pdfjs.getDocument({...input,isEvalSupported:false})
      task.onProgress=(p:{loaded:number;total:number})=>{if(active&&p.total)setProgress(Math.min(99,Math.round(p.loaded/p.total*100)))}
      const pdf=await task.promise
      if(!active)return
      const start=Math.min(pdf.numPages,Math.max(1,initialPage))
      setPage(start);setPageInput(String(start));setDoc(pdf)
    })().catch(()=>{if(active)setError(true)})
    return ()=>{active=false;searchRun.current++;if(task)void task.destroy().catch(()=>{})}
  },[manual.id,local,retry])

  useEffect(()=>{
    if(!doc||!viewport.current)return
    const el=viewport.current
    const resize=()=>setWidth(Math.max(100,el.clientWidth-16))
    resize()
    const observer=new ResizeObserver(resize);observer.observe(el)
    return ()=>observer.disconnect()
  },[doc,textMode])

  useEffect(()=>{
    if(!doc||!width||textMode||!canvas.current)return
    let active=true, render:RenderTask|undefined
    setRenderError(false)
    const visible=canvas.current
    ;(async()=>{
      const p=await doc.getPage(page)
      if(!active)return
      const base=p.getViewport({scale:1})
      const cssScale=Math.min(width/base.width,2)*zoom
      const pixelRatio=Math.min(window.devicePixelRatio||1,2,3600/(base.width*cssScale))
      const vp=p.getViewport({scale:cssScale*pixelRatio})
      const off=document.createElement('canvas')
      off.width=Math.ceil(vp.width);off.height=Math.ceil(vp.height)
      const context=off.getContext('2d')
      if(!context)throw new Error('Canvas no disponible')
      render=p.render({canvasContext:context,viewport:vp})
      await render.promise
      if(!active)return
      visible.width=off.width;visible.height=off.height
      visible.style.width=Math.round(vp.width/pixelRatio)+'px'
      visible.style.height=Math.round(vp.height/pixelRatio)+'px'
      visible.getContext('2d')?.drawImage(off,0,0)
      off.width=0;off.height=0
    })().catch(()=>{if(active)setRenderError(true)})
    return ()=>{active=false;render?.cancel()}
  },[doc,page,width,zoom,textMode])

  useEffect(()=>{
    if(!doc||!textMode)return
    let active=true
    setText('')
    pageText(doc,page).then(t=>{if(active)setText(t||'Esta página no contiene texto seleccionable.')})
      .catch(()=>{if(active)setText('No se pudo extraer el texto de esta página.')})
    return ()=>{active=false}
  },[doc,page,textMode])

  function go(n:number) {
    if(!doc||!Number.isFinite(n))return
    const next=Math.max(1,Math.min(doc.numPages,Math.floor(n)))
    setPage(next);setPageInput(String(next))
    if(next!==page)onPageChange(next)
    if(viewport.current)viewport.current.scrollTop=0
  }
  async function search(e:FormEvent) {
    e.preventDefault()
    const q=normalized(query.trim())
    if(!doc||q.length<2)return
    const run=++searchRun.current
    setResults([]);setSearchError(false);setSearchProgress(0)
    try {
      const found:{page:number;snippet:string}[]=[]
      for(let n=1;n<=doc.numPages;n++){
        if(run!==searchRun.current)return
        const t=await pageText(doc,n), at=normalized(t).indexOf(q)
        if(at>=0)found.push({page:n,snippet:t.slice(Math.max(0,at-45),Math.min(t.length,at+q.length+85)).replace(/\s+/g,' ')})
        if(n%8===0){setSearchProgress(Math.round(n/doc.numPages*100));await new Promise(r=>setTimeout(r,0))}
        if(found.length>=100)break
      }
      if(run===searchRun.current){setResults(found);setSearchProgress(null)}
    }catch{if(run===searchRun.current){setSearchError(true);setSearchProgress(null)}}
  }
  if(error)return <div className="warning" role="alert">
    No se pudo abrir el documento. Comprueba la conexión o carga una copia PDF que tengas disponible.{' '}
    <button className="text-link" onClick={()=>setRetry(n=>n+1)}>Reintentar</button>
  </div>
  if(!doc)return <p className="muted" role="status">Abriendo el manual{progress!==null?' · '+progress+' %':''}…</p>
  return <div ref={reader} className={'pdf-reader'+(expanded?' pdf-expanded':'')}
    role={expanded?'dialog':undefined} aria-modal={expanded?true:undefined} aria-label={expanded?manual.title:undefined}>
    <div className="pdf-toolbar">
      <button className="icon-btn" aria-label="Página anterior" disabled={page<=1} onClick={()=>go(page-1)}><ChevronLeft size={18}/></button>
      <form className="pdf-page-form" onSubmit={e=>{e.preventDefault();go(Number(pageInput))}}>
        <label>Página <input aria-label="Número de página" type="number" min={1} max={doc.numPages} value={pageInput} onChange={e=>setPageInput(e.target.value)}/></label>
        <span>de {doc.numPages}</span><button className="text-link" type="submit">Ir</button>
      </form>
      <button className="icon-btn" aria-label="Página siguiente" disabled={page>=doc.numPages} onClick={()=>go(page+1)}><ChevronRight size={18}/></button>
      <span className="pdf-toolbar-divider"/>
      <button className="icon-btn" aria-label="Reducir zoom" disabled={zoom<=1||textMode} onClick={()=>setZoom(z=>Math.max(1,z-.25))}><Minus size={17}/></button>
      <button className="icon-btn" aria-label="Ampliar zoom" disabled={zoom>=2||textMode} onClick={()=>setZoom(z=>Math.min(2,z+.25))}><Plus size={17}/></button>
      <button className="text-link" onClick={()=>setTextMode(v=>!v)}>{textMode?'Ver página':'Ver texto'}</button>
      <button ref={expandButton} className="icon-btn" aria-label={expanded?'Cerrar lector ampliado':'Ampliar lector'}
        onClick={()=>setExpanded(v=>!v)}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
    </div>
    <form className="pdf-search" onSubmit={search}>
      <input type="search" aria-label="Buscar en el manual" placeholder="Buscar en todo el manual…" value={query} onChange={e=>setQuery(e.target.value)}/>
      <button className="secondary" disabled={query.trim().length<2||searchProgress!==null}><Search size={16}/> Buscar</button>
      {searchProgress!==null&&<button type="button" className="text-link" onClick={()=>{searchRun.current++;setSearchProgress(null);setResults(null)}}>Cancelar</button>}
    </form>
    {searchProgress!==null&&<p className="muted" role="status">Buscando · {searchProgress} %</p>}
    {searchError&&<p className="warning">No se pudo completar la búsqueda.</p>}
    {results!==null&&searchProgress===null&&<div className="pdf-results">
      <button className="text-link" onClick={()=>setResults(null)}><X size={15}/> Cerrar resultados</button>
      {!results.length&&<p className="muted">Sin coincidencias. Algunas páginas escaneadas carecen de texto buscable.</p>}
      {results.map(r=><button key={r.page} onClick={()=>go(r.page)}><strong>Página {r.page}</strong> · {r.snippet}</button>)}
      {results.length===100&&<p className="muted">Se muestran las primeras 100 páginas coincidentes.</p>}
    </div>}
    <div ref={viewport} className="pdf-viewport">
      {textMode?<div className="pdf-page-text">{text||'Cargando texto…'}</div>:<>
        {renderError&&<p className="warning">No se pudo dibujar esta página. Prueba otra página o la vista de texto.</p>}
        <canvas ref={canvas} hidden={renderError} role="img" aria-label={'Página '+page+' de '+doc.numPages}/>
      </>}
    </div>
  </div>
}

export function ManualReader({manual,position,onPosition}:{manual:StudyManual;position:number;onPosition:(n:number)=>void}) {
  const [open,setOpen]=useState(false),[local,setLocal]=useState<LocalManual|undefined>()
  const [ready,setReady]=useState(false),[message,setMessage]=useState('')
  useEffect(()=>{
    let active=true
    getLocal(manual.id).then(f=>{if(active)setLocal(f)}).catch(()=>{}).finally(()=>{if(active)setReady(true)})
    return ()=>{active=false}
  },[manual.id])
  async function importFile(file?:File) {
    if(!file)return
    setMessage('')
    if(!(await file.slice(0,5).text()).startsWith('%PDF-')){setMessage('Selecciona un archivo PDF válido.');return}
    try {
      const item={name:file.name,blob:file}
      await putLocal(manual.id,item)
      setLocal(item);setOpen(true);onPosition(1)
      setMessage('PDF guardado en este dispositivo.')
    }catch{setMessage('No hay espacio o permiso para guardar el PDF en este dispositivo.')}
  }
  async function remove() {
    try {await removeLocal(manual.id);setOpen(false);setLocal(undefined);setMessage('Copia local eliminada.')}
    catch {setMessage('No se pudo eliminar la copia local.')}
  }
  const available=!!(manual.url||manual.localFile||local)
  return <section className="manual-card">
    <div className="manual-title"><BookOpen size={19}/><h3>{manual.title}</h3></div>
    <p className="muted">{manual.publisher} · {manual.edition}</p>
    <p className="manual-scope">{manual.scope}</p>
    <div className="manual-actions">
      {available&&<button className="secondary" disabled={!ready} onClick={()=>setOpen(v=>!v)}>
        {open?'Cerrar lector':'Leer aquí'}{!open&&position>1?' · pág. '+position:''}
      </button>}
      <label className="secondary manual-upload"><FileUp size={16}/> {local?'Cambiar PDF':'Cargar mi PDF'}
        <input type="file" accept=".pdf,application/pdf" onChange={e=>{void importFile(e.target.files?.[0]);e.target.value=''}}/>
      </label>
      <a className="text-link" href={manual.source} target="_blank" rel="noreferrer">Fuente oficial <ExternalLink size={14}/></a>
      {local&&<button className="text-link" onClick={()=>void remove()}>Quitar copia local</button>}
    </div>
    {local&&<p className="muted">Copia local · {local.name}</p>}
    {message&&<p className="muted" role="status">{message}</p>}
    {open&&available&&<PdfView key={manual.id+(local?.name??'')} manual={manual} local={local}
      initialPage={position} onPageChange={onPosition}/>}
    <small className="muted">Los manuales oficiales se cargan al abrirlos. Los PDF propios permanecen en este dispositivo.</small>
  </section>
}
