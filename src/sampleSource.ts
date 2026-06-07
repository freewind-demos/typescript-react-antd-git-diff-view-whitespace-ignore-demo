// 旧版样例：含多余空白，但语义与新版部分行相同。
export const oldSampleSource = `function calcTotal(items) {
  const sum = items.reduce((acc, item) => {
    return   acc   +   item.price
  }, 0)

  const tax =  sum  *  0.1
  return sum + tax
}

const label = "total"
`

// 新版样例：空白归一后与旧版多行相同，仅税率不同。
export const newSampleSource = `function calcTotal(items) {
  const sum = items.reduce((acc, item) => {
    return acc + item.price
  }, 0)

  const tax = sum * 0.08
  return sum + tax
}

const label = "total"
`
