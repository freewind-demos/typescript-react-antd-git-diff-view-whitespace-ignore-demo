// 引入 DiffFile 类。
import { DiffFile } from '@git-diff-view/file'
// 复用 DiffFile 类型标注。
import type { DiffFile as DiffFileType } from '@git-diff-view/file'
// 引入忽略空白 patch 生成器。
import { createWhitespaceInsensitivePatch } from './createWhitespaceInsensitivePatch'
// 复用普通 diff 的参数类型。
import type { BuildDiffFileOptions } from './buildDiffFile'

// 忽略空白 diff 的额外参数。
export type BuildWhitespaceInsensitiveDiffFileOptions = BuildDiffFileOptions & {
  context?: number
}

// 生成忽略空白规则下的 DiffFile，展示仍用原文。
export const buildWhitespaceInsensitiveDiffFile = ({
  oldContent,
  newContent,
  fileName = 'sample.ts',
  lang = 'typescript',
  theme = 'light',
  context = 3,
}: BuildWhitespaceInsensitiveDiffFileOptions): DiffFileType => {
  const patch = createWhitespaceInsensitivePatch(
    fileName,
    oldContent,
    newContent,
    context,
  )

  const file = new DiffFile(
    fileName,
    oldContent,
    fileName,
    newContent,
    [patch],
    lang,
    lang,
  )

  file.initTheme(theme)
  file.init()
  file.buildSplitDiffLines()
  file.buildUnifiedDiffLines()

  return file
}
