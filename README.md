# 忽略空白 diff 演示

用 `@git-diff-view/react` 展示「先归一化空白再比较、展示仍用原文」的 diff 策略。

## 快速开始

### 环境要求

- Node.js 18+
- pnpm

### 运行

```bash
pnpm install
pnpm dev
```

测试：

```bash
pnpm test
```

## 规则说明

比较每一行时：

1. 去掉行首、行尾空白
2. 把行内连续空白（空格、制表符等）压成单个空格
3. 归一化后两行相等 → 不算 diff
4. 归一化后不相等 → 用**原文**生成 `-` / `+` 行并高亮

样例里 `return   acc   +   item.price` 与 `return acc + item.price` 会被忽略；`0.1` → `0.08` 仍会显示 diff。

## 教程

### 背景

Git 自带 `-w` / `--ignore-all-space` 等选项，但 `@git-diff-view/file` 的 `generateDiffFile` 只支持标准 `diff` 库选项，无法直接表达「行内多空格归一」这种自定义规则。

### 实现思路

1. `normalizeWhitespaceLine` 做行级归一化
2. `diffArrays`（`diff` 包）配自定义 `comparator`，按归一化结果对齐行
3. 对齐后相等的行记为 context；不等的行用旧/新文件**原文**写入 patch
4. `formatPatch` 输出 unified diff，再交给 `DiffFile` + `DiffView` 渲染

### 关键代码

- `src/normalizeWhitespaceLine.ts` — 归一化函数
- `src/createWhitespaceInsensitivePatch.ts` — 生成 patch
- `src/buildWhitespaceInsensitiveDiffFile.ts` — 封装为 `DiffFile`
- `src/App.tsx` — 开关切换普通 diff / 忽略空白 diff

界面上的「忽略空白」开关可在两种模式间对比效果。

## 注意事项

- 这是**行级**策略，不会跨行合并空白差异
- context 行在 patch 里写旧侧原文；Split 视图左右仍各自显示原文件对应行
- 与 Git `-w` 行为接近但不完全等同，中间空白归一更激进
