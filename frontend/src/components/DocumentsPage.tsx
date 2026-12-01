import type { ReportPage } from "../lib/pdfReport"
import SampleReport from "./SampleReport"
import { motion, AnimatePresence } from "motion/react"
import { EASE_OUT } from "../utils/motion"
import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react"

const MAX_SIZE_BYTES = 20 * 1024 * 1024 // 20 MiB
const MAX_SIZE_LABEL = "20 MiB"

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

export type DocStatus = "reading" | "done" | "error"

export interface LocalDocument {
  id: string
  file: File
  name: string
  size: number
  addedAt: Date
  status: DocStatus
  pages?: ReportPage[]
  error?: string
  progress: number
}

interface AddDocumentResult {
  ok: boolean
  error?: string
}

function UploadIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={28}
      viewBox="0 0 24 24"
      width={28}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m17 8-5-5-5 5M12 3v12" />
    </svg>
  )
}

function DocFileIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={20}
      viewBox="0 0 24 24"
      width={20}
    >
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={14}
      viewBox="0 0 24 24"
      width={14}
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

function ArrowLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={15}
      viewBox="0 0 24 24"
      width={15}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

export default function DocumentsPage({
  documents,
  onAddDocument,
  onRemoveDocument,
  onViewReport,
  onBack,
}: {
  documents: LocalDocument[]
  onAddDocument: (file: File) => AddDocumentResult
  onRemoveDocument: (id: string) => void
  onViewReport: (id: string) => void
  onBack: () => void
}) {
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const [announcement, setAnnouncement] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const validateAndAddFile = useCallback(
    (file: File) => {
      setError("")

      if (file.size === 0) {
        setError("That file is empty. Please choose a non-empty PDF.")
        return
      }

      const isPdfType = file.type === "application/pdf"
      const isPdfExt = file.name.toLowerCase().endsWith(".pdf")
      if (!isPdfType && !isPdfExt) {
        setError("Only PDF files are supported. Please select a .pdf file.")
        return
      }

      if (file.size > MAX_SIZE_BYTES) {
        setError(
          `That file is too large (${formatBytes(file.size)}). The maximum is ${MAX_SIZE_LABEL}.`,
        )
        return
      }

      const result = onAddDocument(file)
      if (!result.ok && result.error) {
        setError(result.error)
        return
      }

      setAnnouncement(
        `File added to your documents: ${file.name}, ${formatBytes(file.size)}.`,
      )
    },
    [onAddDocument],
  )

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      validateAndAddFile(file)
    }
    event.target.value = ""
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    const files = event.dataTransfer.files
    if (files.length === 0) return
    if (files.length > 1) {
      setError("Please drop one file at a time.")
      return
    }
    validateAndAddFile(files[0])
  }

  return (
    <div className="docs-page">
      <div
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        role="status"
      >
        {announcement}
      </div>

      <header className="docs-page-header entrance entrance-1">
        <button
          className="button docs-back-button"
          onClick={onBack}
          type="button"
        >
          <ArrowLeftIcon />
          <span>Overview</span>
        </button>
        <div className="docs-page-title">
          <h1>Documents</h1>
          <p>Drop a financial report to read its figures and source text privately in your browser.</p>
        </div>
      </header>


      {/* File selection dropzone */}
      <section
        aria-label="PDF selection area"
        className={`surface docs-dropzone entrance entrance-2 ${
          dragging ? "docs-dropzone-active" : ""
        }`}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="docs-drop-inner">
          <span className="docs-drop-icon" aria-hidden="true">
            <UploadIcon />
          </span>
          <p className="docs-drop-label">Drag a PDF here, or</p>
          <input
            accept="application/pdf,.pdf"
            aria-label="Choose a PDF file"
            className="sr-only"
            id="docs-file-input"
            onChange={handleInputChange}
            ref={inputRef}
            tabIndex={-1}
            type="file"
          />
          <button
            className="button docs-choose-button"
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            Choose PDF
          </button>
          <p className="docs-drop-hint">
            One PDF at a time · up to {MAX_SIZE_LABEL} · selectable text supported
          </p>
        </div>

        {error && (
          <p aria-live="assertive" className="docs-error" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Your documents list */}
      <section
        aria-label="Your documents"
        className="surface docs-list-panel entrance entrance-3"
      >
        <div className="docs-list-header">
          <div>
            <h2>Your documents</h2>
            <p className="docs-memory-notice">
              Files are held in memory for this session. They are not uploaded
              and are cleared when you refresh.
            </p>
          </div>
          {documents.length > 0 && (
            <span className="docs-count-badge">
              {documents.length}{" "}
              {documents.length === 1 ? "document" : "documents"}
            </span>
          )}
        </div>

        {documents.length === 0 ? (
          <div className="docs-empty-state">
            <p className="docs-empty-title">No documents in your list</p>
            <p className="docs-empty-sub">
              Select or drop a PDF file above to add it to your memory-only
              session.
            </p>
          </div>
        ) : (
          <div className="docs-entries-container" role="list">
            <AnimatePresence mode="popLayout">
              {documents.map(doc => (
                <motion.article
                  key={doc.id}
                  layout
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="docs-entry-card"
                  role="listitem"
                >
                <div className="docs-entry-main">
                  <span className="docs-entry-icon"><DocFileIcon /></span>
                  <div className="docs-entry-meta">
                    <h3 className="docs-entry-name">{doc.name}</h3>
                    <div className="docs-entry-submeta">{formatBytes(doc.size)} · {formatTime(doc.addedAt)}</div>
                  </div>
                  <button type="button" className="button docs-entry-remove-btn" aria-label={`Remove ${doc.name}`} onClick={() => onRemoveDocument(doc.id)}><CloseIcon /></button>
                </div>
                <div role="status">
                  {doc.status === "reading" && <>Reading pages… <progress aria-label="PDF reading progress" max={100} value={doc.progress || undefined} /></>}
                  {doc.error && <p className="docs-error" role="alert">{doc.error}</p>}
                  {doc.pages && (
                    <>
                      <p>{doc.pages.length} pages read · {doc.pages.reduce((sum, p) => sum + p.rows.length, 0)} table rows extracted</p>
                      {doc.pages.every(p => !p.text.trim()) ? (
                        <p className="docs-status-notice">No selectable text found in this PDF. If this is a scanned document, run OCR and upload the searchable PDF.</p>
                      ) : !doc.pages.some(p => p.rows.length > 0) ? (
                        <p className="docs-status-notice">Text was extracted, but no structured financial table rows were detected. Expand the pages below to inspect source text.</p>
                      ) : null}
                    </>
                  )}
                </div>
                {doc.pages?.some(page => page.rows.length) && <button type="button" className="button primary-cta-btn" onClick={() => onViewReport(doc.id)}>View report overview →</button>}
                {doc.pages?.map(p => <details className="extracted-page" key={p.page}>
                  <summary>Page {p.page}<small>{p.rows.length} extracted rows</small></summary>
                  {p.unitNotes.map((note, i) => <p key={i}>{note}</p>)}
                  {p.rows.length > 0 ? <div className="extracted-table"><table>
                    <caption className="sr-only">Extracted figures on page {p.page}</caption>
                    <thead><tr><th>Measure</th><th>Period</th><th>Reported value</th></tr></thead>
                    <tbody>{p.rows.flatMap((row, i) => row.values.map((cell, j) => <tr key={`${i}-${j}`}><th scope="row">{row.label}</th><td>{cell.period}</td><td>{cell.value}</td></tr>))}</tbody>
                  </table></div> : <p>{p.text ? "No structured financial rows detected. Review the page text below." : "No selectable text found. For a scanned page, run OCR and upload the searchable PDF."}</p>}
                  {p.text && <details><summary>View source text for page {p.page}</summary><pre>{p.text}</pre></details>}
                </details>)}
              </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
      <SampleReport />
    </div>
  )
}
