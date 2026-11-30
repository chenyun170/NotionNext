/**
 * 与分类同名的标签页会和分类页争抢同一批关键词。
 * 这类标签统一走分类地址，避免先 301 再落地，多一跳。
 */
export const DUPLICATE_TAG_CATEGORY_NAMES = new Set([
  '海关数据',
  '外贸获客',
  'whatsapp找客户',
  '顶易云',
  '图灵搜'
])

export const getTaxonomyHref = name => {
  const encoded = encodeURIComponent(name)
  return DUPLICATE_TAG_CATEGORY_NAMES.has(name)
    ? `/category/${encoded}`
    : `/tag/${encoded}`
}
