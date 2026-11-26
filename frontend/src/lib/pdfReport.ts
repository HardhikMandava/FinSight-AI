interface TextItem {
  str: string
  transform: number[]
  width: number
}
interface PdfPage {
  getTextContent(): Promise<{ items: (TextItem | { type: string })[] }>
  cleanup(): void
}
interface PdfModule {
  GlobalWorkerOptions: { workerSrc: string }
  getDocument(options: { data: ArrayBuffer; isEvalSupported: boolean }): {
    promise: Promise<{ numPages: number; getPage(page: number): Promise<PdfPage> }>
    destroy(): Promise<void>
  }
}
export interface ReportPage {
  page: number
  text: string
  rows: { label: string; values: { period: string; value: string }[] }[]
  unitNotes: string[]
}
type Cell = { text: string; x: number; y: number; width: number }
const period = /^(?:(?:FY|Q[1-4]|H[12])\s*[-/]?\s*)?(?:19|20)\d{2}$/i
const amount = /^(?:[$£€¥]\s*)?\(?[-+−]?\s*\d[\d,]*(?:\.\d+)?(?:\s*%|×)?\)?$|^[–—-]$/

export function extractPage(items: (TextItem | { type: string })[], page: number): ReportPage {
  const cells = items.flatMap(item => {
    if (!("str" in item) || !item.str.trim()) return []
    return [{ text: item.str.trim(), x: item.transform[4], y: item.transform[5], width: item.width }]
  }).sort((a, b) => b.y - a.y || a.x - b.x)
  const lines: Cell[][] = []
  for (const cell of cells) {
    const last = lines[lines.length - 1]
    if (last && Math.abs(last[0].y - cell.y) <= 2) last.push(cell)
    else lines.push([cell])
  }
  const rows: ReportPage["rows"] = []
  const textLines: string[] = []
  let headers: Cell[] = []
  for (const line of lines) {
    line.sort((a, b) => a.x - b.x)
    const text = line.map(c => c.text).join(" ")
    textLines.push(text)
    const first = line.findIndex(cell => period.test(cell.text))
    if (first >= 0 && line.slice(first).every(cell => period.test(cell.text)) &&
        (first === 0 || line.length - first > 1 || /period|measure|year/i.test(line[0].text))) {
      headers = line.slice(first)
      continue
    }
    const start = line.findIndex(cell => amount.test(cell.text) || /^[$£€¥]$/.test(cell.text))
    if (start < 1 || !/[\p{L}]/u.test(line.slice(0, start).map(c => c.text).join(""))) continue
    const numbers = line.slice(start).filter(cell => !/^[$£€¥]$/.test(cell.text))
    if (!numbers.length || !numbers.every(cell => amount.test(cell.text))) continue
    const values = numbers.map((cell, index) => {
      const center = cell.x + cell.width / 2
      const matches = headers.map(header => ({ header, distance: Math.abs(header.x + header.width / 2 - center) }))
        .sort((a,b) => a.distance - b.distance)
      const ordered = headers.length === numbers.length
      const header = ordered ? headers[index] : matches[0]?.header
      const aligned = header && Math.abs(header.x + header.width / 2 - center) < 36
      const prev = line[line.indexOf(cell) - 1]?.text
      return { period: aligned ? header.text : "Unspecified period", value: (/^[$£€¥]$/.test(prev) ? prev : "") + cell.text }
    })
    rows.push({ label: line.slice(0, start).map(c => c.text).join(" "), values })
  }
  return { page, rows, text: textLines.join("\n"), unitNotes: textLines.filter(s => /\b(?:in (?:thousands|millions|billions)|(?:USD|EUR|GBP|CAD|dollars|euros|pounds) (?:thousands|millions|billions))\b/i.test(s)) }
}

export async function readReport(file: File, signal: AbortSignal, progress: (percent: number) => void) {
  const base = new URL(import.meta.env.BASE_URL + "vendor/pdfjs/", document.baseURI)
  const pdf: PdfModule = await import(/* @vite-ignore */ new URL("pdf.min.mjs", base).href)
  pdf.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", base).href
  const data = await file.arrayBuffer()
  signal.throwIfAborted()
  const task = pdf.getDocument({ data, isEvalSupported: false })
  const cancel = () => { void task.destroy().catch(() => {}) }
  signal.addEventListener("abort", cancel, { once: true })
  try {
    const doc = await task.promise
    const pages: ReportPage[] = []
    for (let n = 1; n <= doc.numPages; n++) {
      signal.throwIfAborted()
      const page = await doc.getPage(n)
      pages.push(extractPage((await page.getTextContent()).items, n))
      page.cleanup()
      progress(Math.round(n / doc.numPages * 100))
    }
    return pages
  } finally {
    signal.removeEventListener("abort", cancel)
    if (!signal.aborted) await task.destroy()
  }
}
