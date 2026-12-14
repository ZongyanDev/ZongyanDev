export const user = 'ZongyanDev'
export const site = 'https://zongyandev.github.io'

export function parseDays(html) {
  const cells = []
  for (const [tag] of html.matchAll(/<td\b[^>]+>/g)) {
    const date = tag.match(/data-date="(\d{4}-\d\d-\d\d)"/)?.[1]
    const level = tag.match(/data-level="([0-4])"/)?.[1]
    if (date && level) cells.push({date,level:Number(level)})
  }
  cells.sort((a,b)=>a.date.localeCompare(b.date))
  if (cells.length<365 || cells.length>372 || cells.some((v,i)=>i && Date.parse(v.date)-Date.parse(cells[i-1].date)!==86400000))
    throw Error('Unexpected public contribution calendar')
  return cells
}

export function awards(html) {
  const result = [...new Set(Array.from(html.matchAll(/alt="Achievement: ([A-Za-z0-9 ._-]+)"/g), m=>m[1]))]
  if (!result.length) throw Error('No public achievement badges found')
  return result.sort()
}

export function publicCode(repo) {
  return repo.owner?.login===user && repo.private===false && !repo.fork && !repo.archived && repo.name!==user
}

export function languages(repos) {
  const totals = new Map()
  for (const data of repos) {
    for (const [name,n] of Object.entries(data)) {
      if (!Number.isSafeInteger(n) || n<0) throw Error('Invalid language size')
      totals.set(name,(totals.get(name)||0)+n)
    }
  }
  const sorted = [...totals].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]))
  const total = sorted.reduce((sum,item)=>sum+item[1],0)
  if (!total) throw Error('No language statistics')
  if (sorted.length>6) sorted.splice(5,Infinity,['其他', sorted.slice(5).reduce((sum,item)=>sum+item[1],0)])
  return sorted.map(([name,n])=>({name,percent:n*100/total}))
}

export function articles(feed) {
  if (!Array.isArray(feed) || !feed.length) throw Error('Empty feed')
  return feed.slice(0,3).map(({date,title,url})=>{
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !/^\/blog\/[a-z0-9-]+\/$/.test(url)
      || typeof title!=='string' || !title.trim() || /[\r\n]/.test(title)) throw Error('Invalid post')
    const label=title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
      .replace(/[\\\[\]*_`~]/g, c=>'\\'+c)
    return '- '+date+'　['+label+']('+site+url+')'
  }).join('\n')
}

export function updateBlock(text,body) {
  const start='<!-- public:start -->', end='<!-- public:end -->'
  const [before,rest,...extra] = text.split(start)
  if (extra.length || rest?.split(end).length!==2) throw Error('Missing or duplicate README markers')
  return before+start+'\n\n'+body+'\n\n'+end+rest.split(end)[1]
}
