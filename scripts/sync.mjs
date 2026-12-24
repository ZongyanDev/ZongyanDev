import { writeFile, readFile } from 'node:fs/promises'
import { user, site, articles, awards, languages, parseDays, publicCode, updateBlock } from './data.mjs'
import { refreshAdventure } from './advent.mjs'
import { chart, garden, trophy, forestSummary } from './art.mjs'

const github='https://github.com/'
const api='https://api.github.com/'
async function request(url, json=false) {
  const headers={'User-Agent':'ZongyanDev-profile'}
  if (url.startsWith(api) && process.env.GH_TOKEN) headers.Authorization='Bearer '+process.env.GH_TOKEN
  for (let attempt=0; ; attempt++) {
    try {
      const res=await fetch(url,{headers,signal:AbortSignal.timeout(20000)})
      if(!res.ok) throw Error(url+' returned '+res.status)
      return await (json?res.json():res.text())
    } catch (error) {
      if(attempt>=2) throw error
      await new Promise(resolve=>setTimeout(resolve,2000*(attempt+1)))
    }
  }
}

async function projects() {
  const repos=[]
  for(let page=1; ;page++){
    const batch=await request(api+'users/'+user+'/repos?type=owner&per_page=100&page='+page,true)
    repos.push(...batch.filter(publicCode))
    if(batch.length<100) break
  }
  const entries=[]
  for (const repo of repos) entries.push(await request(api+'repos/'+user+'/'+encodeURIComponent(repo.name)+'/languages',true))
  return languages(entries)
}

const [raw, feed, calendar, profile, data] = await Promise.all([
  readFile('README.md','utf8'),
  request(site+'/notes.json',true),
  request(github+'users/'+user+'/contributions'),
  request(github+user+'?tab=achievements'),
  projects()
])
const days=parseDays(calendar)
const badges=awards(profile)
const active=days.filter(d=>d.level).length
const names=data.map(({name,percent})=>name+' '+percent.toFixed(1)+'%').join('、')
const files = {
  'garden.svg': garden(days),
  'garden-still.svg': garden(days,true),
  'languages-compact.svg': chart(data,true),
  'languages.svg': chart(data)
}
const links = badges.map((name,i)=>{
  const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  const file='award-'+slug+'.svg'
  files[file]=trophy(name,i)
  return '[!['+name+'](assets/'+file+')]('+github+user+'?achievement='+slug+'&tab=achievements)'
})

const content=[
  '## 最新筆記',
  articles(feed),
  '[所有筆記 →]('+site+'/blog/)',
  '## 小雞的聖誕森林',
  forestSummary(active),
  `<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/garden-still.svg">
  <img src="assets/garden.svg" width="100%" alt="小雞在公開貢獻日曆上收集樹下的禮物">
</picture>`,
  '## 程式語言',
  `<picture>
  <source media="(max-width: 640px)" srcset="assets/languages-compact.svg">
  <img src="assets/languages.svg" width="100%" alt="按檔案位元組統計的語言占比，${names.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')}">
</picture>`,
  '依公開專案的程式碼位元組計算，排除個人首頁、Fork 和已封存的專案。',
  '## GitHub 成就',
  links.join('　')
].join('\n\n')
const readme=refreshAdventure(updateBlock(raw.replaceAll('\r\n','\n'),content))
await Promise.all(Object.entries(files).map(([file,body])=>writeFile('assets/'+file,body)))
await writeFile('README.md',readme)
console.log({posts:feed.length, days:days.length, active, badges, names})
