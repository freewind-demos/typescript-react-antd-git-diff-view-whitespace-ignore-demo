// 行级空白归一：去行首尾空白，中间连续空白压成单个空格。
export const normalizeWhitespaceLine = (line: string): string =>
  line.trim().replace(/\s+/g, ' ')
