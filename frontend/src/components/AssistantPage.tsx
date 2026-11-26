import { FormEvent, useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { EASE_OUT } from "../utils/motion"
import {
  financialData,
  getPriorPeriod,
  type Period,
} from "../data/financialData"
import { evaluateRisks } from "../utils/riskEvaluation"
import {
  calculateCurrentRatio,
  calculateRevenueGrowth,
} from "../utils/financialCalculations"

type Message = {
  id: number
  role: "user" | "assistant"
  content: string
  meta?: string
}

const questions = [
  "How did revenue change?",
  "Why did net profit margin change?",
  "What happened to operating cash flow?",
  "Which risk indicators were triggered?",
]

function answerQuestion(question: string, selected: Period): string {
  const q = question.toLowerCase()
  const years = [...new Set(q.match(/(?:19|20)\d{2}/g) ?? [])]
    .sort()
    .map((y) => ("FY" + y) as Period)
  if (years.length > 2 || years.some((y) => !(y in financialData)))
    return "Choose one or two fiscal years between FY2020 and FY2024."
  const year = years[years.length - 1] ?? selected
  const previous = years.length === 2 ? years[0] : getPriorPeriod(year)
  if (/risk|trigger/.test(q)) {
    const describe = (y: Period) => {
      const flags = evaluateRisks(y).rules.filter(
        (r) => r.status === "triggered",
      )
      return (
        y +
        " triggered " +
        flags.length +
        " of seven rules. " +
        flags.map((r) => r.title).join(", ")
      )
    }
    return years.length === 2 ? years.map(describe).join(". ") : describe(year)
  }
  const key = /margin/.test(q)
    ? "margin"
    : /cash/.test(q)
      ? "cashFlow"
      : /liquidity|current ratio/.test(q)
        ? "liquidity"
        : /income|profit/.test(q)
          ? "income"
          : /revenue|sales/.test(q)
            ? "revenue"
            : undefined
  if (!key)
    return "Ask about revenue, income, margin, operating cash flow, liquidity, or risk flags."
  const label = {
    margin: "Net margin",
    cashFlow: "Operating cash flow",
    liquidity: "Current ratio",
    income: "Net income",
    revenue: "Revenue",
  }[key]
  const value = (y: Period) =>
    key === "liquidity"
      ? financialData[y].currentAssets / financialData[y].currentLiabilities
      : financialData[y][key]
  const fmt = (v: number) =>
    key === "margin"
      ? v.toFixed(1) + "%"
      : key === "liquidity"
        ? v.toFixed(2) + "×"
        : "$" + Number(v.toFixed(2)) + "M"
  let result = label + " was " + fmt(value(year)) + " in " + year + "."
  if (!previous) return result + " This is the first reporting period."
  const delta = value(year) - value(previous)
  return (
    result +
    " In " +
    previous +
    " it was " +
    fmt(value(previous)) +
    ". " +
    (delta === 0
      ? "Unchanged."
      : (delta > 0 ? "Increase" : "Decrease") +
        " of " +
        (key === "margin"
          ? Math.abs(delta).toFixed(1) + " percentage points"
          : ((100 * Math.abs(delta)) / value(previous)).toFixed(1) + "%") +
        ".")
  )
}

function SendIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height="17"
      viewBox="0 0 24 24"
      width="17"
    >
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  )
}

export default function AssistantPage({ period }: { period: Period }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Ask about Northstar Manufacturing’s performance or the sample risk indicators. I’ll answer from the shared fictional dataset.",
      meta: "Demonstration only · No document access",
    },
  ])
  const [input, setInput] = useState("")

  const nextId = useRef(2)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = messagesEndRef.current?.parentElement
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  const ask = (question: string) => {
    const clean = question.trim()
    if (!clean) return
    const userMessage: Message = {
      id: nextId.current++,
      role: "user",
      content: clean,
    }
    const reply: Message = {
      id: nextId.current++,
      role: "assistant",
      content: answerQuestion(clean, period),
      meta: "Northstar sample financials",
    }
    setMessages((current) => [...current, userMessage, reply])
    setInput("")
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    ask(input)
  }

  return (
    <div className="assistant-page">
      <header className="assistant-heading entrance entrance-1">
        <div>
          <span className="assistant-label">
            <i /> Demo assistant
          </span>
          <h1>Ask the financials.</h1>
          <p>
            Ask about revenue, profit, cash flow, or risk in the Northstar
            sample.
          </p>
        </div>
        <div className="assistant-scope">
          <strong>Dataset scope</strong>
          <span>{period} selected · USD millions</span>
        </div>
      </header>

      <div className="assistant-layout entrance entrance-2">
        <aside className="assistant-prompts surface">
          <div>
            <span>START WITH A QUESTION</span>
            <p>Suggested prompts are supported by the current demonstration.</p>
          </div>
          {questions.map((question, idx) => (
            <motion.button
              key={question}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05, ease: EASE_OUT }}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => ask(question)}
              type="button"
            >
              <span>{question}</span>
              <b>↗</b>
            </motion.button>
          ))}
          <div className="assistant-limit">
            <strong>No PDF access</strong>
            <p>
              Selected local files are not read, uploaded, or connected to these
              answers.
            </p>
          </div>
        </aside>

        <section
          className="conversation surface"
          aria-label="Demo assistant conversation"
        >
          <div className="conversation-top">
            <div>
              <i />
              <span>FinSight Assistant</span>
            </div>
            <span>Current session</span>
          </div>
          <div className="message-list" role="log" aria-label="Conversation">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.article
                  className={`message ${message.role}`}
                  key={message.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                >
                  <span className="message-author">
                    {message.role === "assistant" ? "FIN" : "YOU"}
                  </span>
                  <div>
                    <p>{message.content}</p>
                    {message.meta && <small>{message.meta}</small>}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
          <form className="assistant-composer" onSubmit={submit}>
            <label className="sr-only" htmlFor="assistant-question">
              Ask a question about the sample dataset
            </label>
            <input
              id="assistant-question"
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about revenue, margins, cash flow, liquidity, or risks…"
              value={input}
            />
            <button
              aria-label="Send question"
              disabled={!input.trim()}
              type="submit"
            >
              <SendIcon />
            </button>
          </form>
          <p className="composer-note">
            Answers are demonstrations, not financial advice. Verified citations
            are not yet available.
          </p>
        </section>
      </div>
    </div>
  )
}
