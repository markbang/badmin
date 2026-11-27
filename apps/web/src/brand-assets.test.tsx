import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'bun:test'
import { Logo, LogoMark } from '@repo/ui/components/logo'

const root = join(import.meta.dir, '../../..')

function paths(svg: string) {
  return [...svg.matchAll(/\sd="([^"]+)"/g)].map((match) => match[1])
}

function asset(path: string) {
  return paths(readFileSync(join(root, path), 'utf8'))
}

describe('brand assets', () => {
  it('draws the same mark in the app, the favicon and the masters', () => {
    const mark = paths(renderToStaticMarkup(<LogoMark />))

    expect(mark).toHaveLength(1)
    expect(asset('assets/brand/badmin-symbol.svg')).toEqual(mark)
    expect(asset('apps/web/public/favicon.svg')).toEqual(mark)
    expect(asset('apps/docs/app/icon.svg')).toEqual(mark)
  })

  it('draws the same lockup in the app and the README master', () => {
    const lockup = paths(renderToStaticMarkup(<Logo />))

    expect(asset('assets/brand/badmin-horizontal.svg').join('')).toEqual(
      lockup.join(''),
    )
  })
})
