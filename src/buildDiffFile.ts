// 从 file 包引入普通 diff 生成器。
import { generateDiffFile } from '@git-diff-view/file'
// 复用库导出的 DiffFile 类型。
import type { DiffFile } from '@git-diff-view/file'

// 构建 diff 的可选参数。
export type BuildDiffFileOptions = {
  oldContent: string
  newContent: string
  fileName?: string
  lang?: string
  theme?: 'light' | 'dark'
}

// diff 统计信息。
export type DiffStats = {
  additions: number
  deletions: number
  totalLines: number
}

// 用库默认算法生成 DiffFile（不忽略空白）。
export const buildDiffFile = ({
  oldContent,
  newContent,
  fileName = 'sample.ts',
  lang = 'typescript',
  theme = 'light',
}: BuildDiffFileOptions): DiffFile => {
  const file = generateDiffFile(
    fileName,
    oldContent,
    fileName,
    newContent,
    lang,
    lang,
  )

  file.initTheme(theme)
  file.init()
  file.buildSplitDiffLines()
  file.buildUnifiedDiffLines()

  return file
}

// 从 DiffFile 读取增删行统计。
export const getDiffStats = (file: DiffFile): DiffStats => ({
  additions: file.additionLength,
  deletions: file.deletionLength,
  totalLines: file.fileLineLength,
})
