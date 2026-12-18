// Static control captions outside the field definitions in the English design.
export function localizeControls(form) {
  const labels = {
    '.cm-lbl': '常用城市 · 可多选',
    '.cm-addbtn': '添加',
    '.ap-term .mini-lbl': '航站楼（选填）',
    '.dt-sep': '至',
    '.ap-row option:first-child': '请选择城市',
    '.stay-row label:first-child span': '入住日期',
    '.stay-row label:nth-child(2) span': '退房日期',
    '.stay .check span': '入住和退房日期跟随航班（自动填写并锁定）',
  }
  for (const [selector, text] of Object.entries(labels))
    form.querySelectorAll(selector).forEach((el) => {
      el.textContent = text
    })
  const custom = form.querySelector('[data-cityinput]')
  if (custom) custom.placeholder = '其他城市，按回车或点击添加'
  const manual = form.querySelector('.ap-manual')
  if (manual) manual.placeholder = '输入城市和机场，例如青岛 TAO'
  form.querySelectorAll('select option:first-child').forEach((el) => {
    if (el.textContent === 'Please select') el.textContent = '请选择'
  })
}
