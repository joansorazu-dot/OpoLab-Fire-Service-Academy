import { fileDataUrl } from './storage'
import { nowISO, uid, type StoredDocument } from './model'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export async function readDocument(file: File, topicId: string): Promise<StoredDocument> {
  const dataUrl = await fileDataUrl(file)
  let text = ''
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
    const pdf = await pdfjs.getDocument({data: await file.arrayBuffer()}).promise
    try {
      for (let i=1;i<=pdf.numPages;i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        text += '\n[PDF · página '+i+']\n' + content.items.map(x=>'str' in x?x.str:'').join(' ')
      }
    } finally { await pdf.destroy() }
  } else if (file.type.startsWith('text/') || file.name.toLowerCase().endsWith('.txt')) text = await file.text()
  else throw new Error('Selecciona un PDF o un archivo TXT.')
  return { id:uid(), topicId, name:file.name, type:file.type, dataUrl, text, added:nowISO() }
}
