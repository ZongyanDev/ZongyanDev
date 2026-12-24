// Only these authored strings are used inside the HTML game.
const rewards = [
  { id:'cocoa', title:'熱可可', sound:'叮', lines:[
    '杯底有張紙條。「有顆蛋在發抖。」', '多一顆棉花糖，留給還沒孵出來的朋友。', '杯口的白煙，畫出一條通往雪地的小路。'
  ]},
  { id:'bug', title:'一隻 Bug', sound:'咚', lines:[
    '恭喜，明天有工作了。牠還自備重現步驟。', '抓到了！牠說自己是聖誕限定功能。', '測試都綠了，只有這隻還是紅的。'
  ]},
  { id:'crown', title:'金皇冠', sound:'啾', lines:[
    '皇冠上有個凹槽，剛好能放一顆星。', '王國的第一道命令，今晚準時下班。', '戴上它，你就聽得懂蛋殼裡的悄悄話。'
  ]}
]
const boxes = [['red','紅'],['green','綠'],['gold','金']]
const hours = [
  [6, 'am', '小雞剛起床，正在用第一杯咖啡開機。'],
  [12, 'pm', '小雞正在寫測試，確定每個人都拿得到禮物。'],
  [17, 'dusk', '小雞掛好了燈串，卻找不到樹頂的星星。'],
  [21, 'sleep', '小雞抱著最後一份禮物，睡得正香。']
]

export function shift(now) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone:'Asia/Taipei', hourCycle:'h23', hour:'2-digit', day:'2-digit', month:'2-digit', year:'numeric'
  }).formatToParts(now)
  const { year, month, day, hour } = Object.fromEntries(parts.map(p=>[p.type,p.value]))
  const serial = Date.UTC(+year, +month-1, +day) / 86400000
  const [, image, text] = hours.findLast(([start])=>+hour>=start) ?? hours.at(-1)
  const christmas = month==='12' && day==='25'
  return { image, text, christmas, serial }
}

function gift([color,label], reward, variant) {
  const {id,title,sound,lines}=reward
  return `<td align="center" valign="top" width="33%">
<details>
<summary><b>拆${label}盒</b><br><picture><img src="assets/advent/${color}.webp" width="100%" alt="${label}色禮物盒"></picture></summary>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/advent/${id}.webp"><img src="assets/advent/${id}.svg" width="100%" alt="小雞送你${title}"></picture><br>
<b>${title}</b><br>${lines[variant]}<br><kbd>${sound}</kbd>
</details>
</td>`
}

const secret = `<p align="center"><img src="assets/advent/hatch.webp" alt="從金星蛋殼裡探出頭的麋鹿小雞" width="184"></p>
<p><b>隱藏結局・第一趟雪橇</b></p>
<p>喀啦！一對小鹿角頂破蛋殼。原來星星一直躲在裡面，替小雞照夜燈。你們搭上雪橇，把它送回樹頂。今晚，整座森林都看得到那盞燈。</p>`

function puzzle(code) {
  const guesses = ['咚啾叮','叮咚啾','啾叮咚']
  if (!guesses.includes(code)) throw Error('Unknown sound combination')
  return guesses.map(guess=>`<details>
<summary>唱「${guess}」</summary>
${guess===code?secret:'<p>蛋殼敲了兩下，又安靜了。把三個盒子從紅到金再讀一次吧。</p>'}
</details>`).join('\n')
}

export function adventure(now) {
  const {image, text, christmas, serial} = shift(now)
  const order = boxes.map((_,i)=>rewards[(serial+i)%3])
  const cards = boxes.map((box,i)=>gift(box,order[i],Math.floor(serial/3)%3))
  const status = christmas ? '聖誕快樂！麋鹿小雞來值班，今天多送你一顆星。' : text
  return `## 🎁 聖誕樹頂的星星去哪了？

<img src="assets/advent/${christmas?'hatch':image}.webp" width="58" align="middle" alt="">　${status}

挑一盒拆開，帶著禮物去找[雪地裡的蛋](#雪地裡的蛋)。想找隱藏結局？記住紅、綠、金三盒的聲音。

<table>
<tr>
${cards.join('\n')}
</tr>
</table>

${christmas?'<p align="center">⭐ 12 月 25 日限定　<a href="#雪地裡的蛋">帶著聖誕星去敲蛋殼</a></p>\n\n':''}<sub>禮物每天換位置，三盒都能拆。小雞按台灣時間輪班。</sub>`
}

// Keep the introduction, posts, skill table and other manual edits intact.
export function refreshAdventure(raw, now=new Date()) {
  const content = adventure(now)
  const { serial, christmas } = shift(now)
  const code = boxes.map((_,i)=>rewards[(serial+i)%3].sound).join('')
  const ending = puzzle(code) + (christmas ? '\n<details>\n<summary>⭐ 把聖誕星貼在蛋殼上</summary>\n<p><b>聖誕節限定・一整片星空</b></p>\n<p>蛋殼上的每顆小星星都飛了起來。你才發現，今晚飄下來的不是雪，是一封封寫給你的祝福。</p>\n</details>' : '')
  for (const [tag,body] of [['gifts',content],['song',ending]]) {
    const start='<!-- '+tag+':start -->', end='<!-- '+tag+':end -->'
    const [before,rest,...extra]=raw.split(start)
    if(extra.length || rest?.split(end).length!==2 || before.includes(end)) throw Error('Invalid '+tag+' markers')
    raw=before+start+'\n\n'+body+'\n\n'+end+rest.split(end)[1]
  }
  return raw
}
