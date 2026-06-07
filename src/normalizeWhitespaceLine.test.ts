import { describe, expect, it } from 'vitest'
import { normalizeWhitespaceLine } from './normalizeWhitespaceLine'

describe('normalizeWhitespaceLine', () => {
  it('trims edges and collapses inner whitespace', () => {
    expect(normalizeWhitespaceLine('  return   acc   +   item  ')).toBe(
      'return acc + item',
    )
    expect(normalizeWhitespaceLine('\tfoo\t\tbar\t')).toBe('foo bar')
  })

  it('treats whitespace-only lines as empty', () => {
    expect(normalizeWhitespaceLine('   \t  ')).toBe('')
  })
})
