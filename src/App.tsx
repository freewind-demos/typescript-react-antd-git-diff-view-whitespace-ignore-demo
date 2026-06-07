// 引入 diff 视图组件与模式枚举。
import { DiffModeEnum, DiffView } from '@git-diff-view/react'
// 引入 antd 布局与交互组件。
import { Card, Segmented, Space, Switch, Typography } from 'antd'
// 引入 React hooks 与 FC 类型。
import { FC, useMemo, useState } from 'react'
// 引入普通 diff 构建与统计。
import { buildDiffFile, getDiffStats } from './buildDiffFile'
// 引入忽略空白 diff 构建。
import { buildWhitespaceInsensitiveDiffFile } from './buildWhitespaceInsensitiveDiffFile'
// 引入演示样例源码。
import { newSampleSource, oldSampleSource } from './sampleSource'
// 引入 diff 组件默认样式。
import '@git-diff-view/react/styles/diff-view.css'

// 主界面：对比普通 diff 与忽略空白 diff。
const App: FC = () => {
  const [viewMode, setViewMode] = useState<DiffModeEnum>(DiffModeEnum.Split)
  const [darkTheme, setDarkTheme] = useState(false)
  const [highlight, setHighlight] = useState(true)
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(true)

  const diffFile = useMemo(() => {
    const options = {
      oldContent: oldSampleSource,
      newContent: newSampleSource,
      fileName: 'calcTotal.ts',
      lang: 'typescript',
      theme: darkTheme ? ('dark' as const) : ('light' as const),
    }

    return ignoreWhitespace
      ? buildWhitespaceInsensitiveDiffFile(options)
      : buildDiffFile(options)
  }, [darkTheme, ignoreWhitespace])

  const stats = useMemo(() => getDiffStats(diffFile), [diffFile])

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <Card title="忽略空白 diff 演示">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary">
            比较前先归一化每行：去行首尾空白，中间连续空白压成单个空格。
            归一后相等则不算 diff；不相等则用原文做 diff。
          </Typography.Paragraph>

          <Space wrap>
            <Segmented
              value={viewMode}
              options={[
                { label: 'Split 分栏', value: DiffModeEnum.Split },
                { label: 'Unified 单列', value: DiffModeEnum.Unified },
              ]}
              onChange={(value) => setViewMode(value as DiffModeEnum)}
            />
            <Space>
              <span>忽略空白</span>
              <Switch checked={ignoreWhitespace} onChange={setIgnoreWhitespace} />
            </Space>
            <Space>
              <span>暗色主题</span>
              <Switch checked={darkTheme} onChange={setDarkTheme} />
            </Space>
            <Space>
              <span>语法高亮</span>
              <Switch checked={highlight} onChange={setHighlight} />
            </Space>
          </Space>

          <Typography.Text>
            +{stats.additions} / -{stats.deletions}，共 {stats.totalLines} 行参与 diff
            {ignoreWhitespace ? '（忽略空白）' : '（普通 diff）'}
          </Typography.Text>

          <DiffView
            diffFile={diffFile}
            diffViewMode={viewMode}
            diffViewTheme={darkTheme ? 'dark' : 'light'}
            diffViewHighlight={highlight}
            diffViewWrap={false}
          />
        </Space>
      </Card>
    </div>
  )
}

export default App
