import { describe, expect, it } from 'vitest'
import { buildDiffFile, getDiffStats } from './buildDiffFile'
import { buildWhitespaceInsensitiveDiffFile } from './buildWhitespaceInsensitiveDiffFile'
import { newSampleSource, oldSampleSource } from './sampleSource'

describe('buildWhitespaceInsensitiveDiffFile', () => {
  it('ignores whitespace-only line changes but keeps real edits', () => {
    const normal = getDiffStats(
      buildDiffFile({
        oldContent: oldSampleSource,
        newContent: newSampleSource,
        fileName: 'calcTotal.ts',
        lang: 'typescript',
      }),
    )

    const ignored = getDiffStats(
      buildWhitespaceInsensitiveDiffFile({
        oldContent: oldSampleSource,
        newContent: newSampleSource,
        fileName: 'calcTotal.ts',
        lang: 'typescript',
      }),
    )

    expect(normal).toMatchInlineSnapshot(`
      {
        "additions": 2,
        "deletions": 2,
        "totalLines": 11,
      }
    `)
    expect(ignored).toMatchInlineSnapshot(`
      {
        "additions": 1,
        "deletions": 1,
        "totalLines": 11,
      }
    `)
  })
})
