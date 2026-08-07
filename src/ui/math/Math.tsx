/**
 * KaTeX render wrapper.
 *
 * We call katex.renderToString directly (rather than depend on the
 * lightly-maintained react-katex) and emit htmlAndMathml so screen readers get a
 * MathML layer. Rendering is synchronous, so there's no reflow flash.
 */
import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

interface MathProps {
  tex: string
  display?: boolean
  /** Accessible label; falls back to the raw TeX. */
  ariaLabel?: string
}

function render(tex: string, display: boolean): { html: string; error: boolean } {
  try {
    const html = katex.renderToString(tex, {
      throwOnError: false,
      displayMode: display,
      output: 'htmlAndMathml',
    })
    return { html, error: false }
  } catch {
    return { html: tex, error: true }
  }
}

export function Math({ tex, display = false, ariaLabel }: MathProps) {
  const { html, error } = useMemo(() => render(tex, display), [tex, display])
  const Tag = display ? 'div' : 'span'
  return (
    <Tag
      className={error ? 'math math-error' : 'math'}
      aria-label={ariaLabel ?? tex}
      // KaTeX output is trusted (we generate it locally from our own content).
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/**
 * Render a mixed string that contains inline math delimited by $...$, splitting
 * text and math runs. Used for concept bodies and problem statements.
 */
export function RichText({ text }: { text: string }) {
  const parts = useMemo(() => splitMath(text), [text])
  return (
    <>
      {parts.map((part, i) =>
        part.math ? <Math key={i} tex={part.value} /> : <span key={i}>{part.value}</span>,
      )}
    </>
  )
}

interface Part {
  math: boolean
  value: string
}

export function splitMath(text: string): Part[] {
  const parts: Part[] = []
  let i = 0
  while (i < text.length) {
    const start = text.indexOf('$', i)
    if (start === -1) {
      parts.push({ math: false, value: text.slice(i) })
      break
    }
    const end = text.indexOf('$', start + 1)
    if (end === -1) {
      // Unmatched $ — everything from i onward is literal text.
      parts.push({ math: false, value: text.slice(i) })
      break
    }
    if (start > i) parts.push({ math: false, value: text.slice(i, start) })
    parts.push({ math: true, value: text.slice(start + 1, end) })
    i = end + 1
  }
  return parts.filter((p) => p.value.length > 0)
}
