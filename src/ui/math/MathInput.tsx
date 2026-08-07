/**
 * MathLive mathfield wrapper for entering math answers.
 *
 * MathLive registers a <math-field> web component; we bridge its value to React
 * and emit a plain expression string (converted from LaTeX to an ASCII-ish form
 * math.js can parse) via onChange. Loaded on the answer screen only.
 */
import { useEffect, useRef } from 'react'
import 'mathlive'

// The <math-field> custom element isn't in JSX's intrinsic types by default.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'math-field': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        ref?: React.Ref<HTMLElement>
      }
    }
  }
}

interface MathInputProps {
  value: string
  onChange: (latex: string, ascii: string) => void
  placeholder?: string
}

/** Best-effort conversion of common LaTeX to a math.js-parseable string. */
export function latexToAscii(latex: string): string {
  let s = latex
  s = s.replace(/\\dfrac/g, '\\frac')
  // \frac{a}{b} -> (a)/(b), repeatedly for nesting
  const frac = /\\frac\{([^{}]*)\}\{([^{}]*)\}/
  while (frac.test(s)) s = s.replace(frac, '($1)/($2)')
  s = s.replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, 'combinations($1,$2)')
  s = s.replace(/\\cdot/g, '*').replace(/\\times/g, '*')
  s = s.replace(/\\left|\\right/g, '')
  s = s.replace(/\\lambda/g, 'lambda')
  s = s.replace(/\^\{([^{}]*)\}/g, '^($1)')
  s = s.replace(/\{|\}/g, '')
  s = s.replace(/\\,/g, ' ')
  return s.trim()
}

export function MathInput({ value, onChange, placeholder }: MathInputProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current as (HTMLElement & { value?: string }) | null
    if (!el) return
    if (el.value !== value) el.value = value
    const handler = () => {
      const latex = (el as { value?: string }).value ?? ''
      onChange(latex, latexToAscii(latex))
    }
    el.addEventListener('input', handler)
    return () => el.removeEventListener('input', handler)
  }, [value, onChange])

  return <math-field ref={ref} aria-label={placeholder ?? 'math answer'} />
}
