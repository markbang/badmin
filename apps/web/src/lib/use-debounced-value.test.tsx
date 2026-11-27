import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import { useDebouncedValue } from '@/lib/use-debounced-value'

let root: Root | null = null
let host: HTMLDivElement | null = null

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true

function render(value: string, delayMs = 250) {
  if (!host) {
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  }

  act(() => {
    root?.render(<Probe value={value} delayMs={delayMs} />)
  })
}

function Probe({
  delayMs,
  value,
}: {
  delayMs: number
  value: string
}) {
  const debounced = useDebouncedValue(value, delayMs)

  return <output>{debounced}</output>
}

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  vi.useRealTimers()
})

describe('useDebouncedValue', () => {
  it('keeps the previous value until the delay elapses', () => {
    vi.useFakeTimers()

    render('first')
    expect(host?.textContent).toBe('first')

    render('second')
    expect(host?.textContent).toBe('first')

    act(() => vi.advanceTimersByTime(249))
    expect(host?.textContent).toBe('first')

    act(() => vi.advanceTimersByTime(1))
    expect(host?.textContent).toBe('second')
  })

  it('cancels pending updates when a newer value arrives', () => {
    vi.useFakeTimers()

    render('first')
    render('second')
    act(() => vi.advanceTimersByTime(100))
    render('third')
    act(() => vi.advanceTimersByTime(249))

    expect(host?.textContent).toBe('first')

    act(() => vi.advanceTimersByTime(1))
    expect(host?.textContent).toBe('third')
  })
})
