// 引入 diff 包的数组 diff 与 patch 格式化。
import { diffArrays, formatPatch } from 'diff'
// 引入 patch 结构类型。
import type { StructuredPatch, StructuredPatchHunk } from 'diff'
// 引入行级空白归一函数。
import { normalizeWhitespaceLine } from './normalizeWhitespaceLine'

// patch 操作：context / 删除 / 新增。
type PatchOp =
  | { kind: 'ctx'; text: string }
  | { kind: 'del'; text: string }
  | { kind: 'add'; text: string }

// 把文件内容拆成行数组。
const splitLines = (content: string): string[] =>
  content.length > 0 ? content.split('\n') : []

// 把 diffArrays 结果转成带原文的 patch 操作序列。
const changesToOps = (
  oldLines: string[],
  newLines: string[],
  changes: ReturnType<typeof diffArrays<string>>,
): PatchOp[] => {
  const ops: PatchOp[] = []
  let oldIdx = 0
  let newIdx = 0

  for (const change of changes) {
    const count = change.value.length

    // 归一后相等的连续行：记为 context，展示用旧侧原文。
    if (!change.added && !change.removed) {
      for (let i = 0; i < count; i++) {
        ops.push({ kind: 'ctx', text: oldLines[oldIdx + i] ?? '' })
      }
      oldIdx += count
      newIdx += count
      continue
    }

    // 删除侧：保留旧文件原文。
    if (change.removed) {
      for (let i = 0; i < count; i++) {
        ops.push({ kind: 'del', text: oldLines[oldIdx + i] ?? '' })
      }
      oldIdx += count
      continue
    }

    // 新增侧：保留新文件原文。
    for (let i = 0; i < count; i++) {
      ops.push({ kind: 'add', text: newLines[newIdx + i] ?? '' })
    }
    newIdx += count
  }

  return ops
}

// 按 context 行数把操作序列切成 unified diff hunks。
const buildHunks = (ops: PatchOp[], context: number): StructuredPatchHunk[] => {
  const changeIndexes = ops.flatMap((op, index) => (op.kind === 'ctx' ? [] : [index]))
  if (changeIndexes.length === 0) {
    return []
  }

  const included = new Set<number>()
  for (const index of changeIndexes) {
    const start = Math.max(0, index - context)
    const end = Math.min(ops.length - 1, index + context)
    for (let i = start; i <= end; i++) {
      included.add(i)
    }
  }

  const sorted = [...included].sort((a, b) => a - b)
  const groups: number[][] = []
  let current: number[] = []

  for (const index of sorted) {
    if (current.length === 0 || index === current[current.length - 1] + 1) {
      current.push(index)
      continue
    }
    groups.push(current)
    current = [index]
  }
  if (current.length > 0) {
    groups.push(current)
  }

  return groups.map((group) => {
    const lines: string[] = []
    let oldStart = 0
    let newStart = 0
    let oldCount = 0
    let newCount = 0
    let oldLine = 1
    let newLine = 1

    for (let i = 0; i < ops.length; i++) {
      const op = ops[i]
      const inGroup = group.includes(i)

      if (inGroup) {
        if (oldStart === 0) {
          oldStart = oldLine
          newStart = newLine
        }

        if (op.kind === 'ctx') {
          lines.push(` ${op.text}`)
          oldLine += 1
          newLine += 1
          oldCount += 1
          newCount += 1
          continue
        }

        if (op.kind === 'del') {
          lines.push(`-${op.text}`)
          oldLine += 1
          oldCount += 1
          continue
        }

        lines.push(`+${op.text}`)
        newLine += 1
        newCount += 1
        continue
      }

      if (op.kind === 'ctx') {
        oldLine += 1
        newLine += 1
        continue
      }

      if (op.kind === 'del') {
        oldLine += 1
        continue
      }

      newLine += 1
    }

    return {
      oldStart,
      oldLines: oldCount,
      newStart,
      newLines: newCount,
      lines,
    }
  })
}

// 生成忽略空白规则下的 unified diff patch 字符串。
export const createWhitespaceInsensitivePatch = (
  fileName: string,
  oldContent: string,
  newContent: string,
  context = 3,
): string => {
  const oldLines = splitLines(oldContent)
  const newLines = splitLines(newContent)

  const changes = diffArrays(oldLines, newLines, {
    comparator: (left, right) =>
      normalizeWhitespaceLine(left) === normalizeWhitespaceLine(right),
  })

  const patch: StructuredPatch = {
    oldFileName: fileName,
    newFileName: fileName,
    oldHeader: undefined,
    newHeader: undefined,
    hunks: buildHunks(changesToOps(oldLines, newLines, changes), context),
  }

  return formatPatch(patch)
}
