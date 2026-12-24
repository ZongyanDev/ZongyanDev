// Only these authored strings are used inside the HTML game.
const rewards = [
  { id:'cocoa', title:'熱可可', alt:'小雞捧著加了棉花糖的熱可可', sound:'叮', lines:[
    '「一顆棉花糖給你，一顆給我。還有一顆給誰呢？」',
    '「多放了兩顆棉花糖，想跟你一起喝呀！」',
    '小雞舔了舔杯裡的星星。「咦，是棉花糖！」'
  ]},
  { id:'bug', title:'小瓢蟲', alt:'迷路的小瓢蟲停在小雞的翅膀上', sound:'咚', lines:[
    '緞帶打了個噴嚏。「你見過一顆會唱歌的蛋嗎？」',
    '小瓢蟲探出頭。「我看見星星掉進森林了！」',
    '「我迷路了，可以搭個便車嗎？」小雞伸出了翅膀。'
  ]},
  { id:'crown', title:'金皇冠', alt:'戴著金皇冠的小雞披上紅斗篷', sound:'啾', lines:[
    '皇冠裡藏著一張雪橇票。「哇，能坐兩個人耶！」',
    '皇冠滑下來遮住了眼睛。「嘿嘿，牽我一下好嗎？」',
    '小雞一歪頭，皇冠也歪了。雪堆裡有誰在偷笑。'
  ]}
]
const boxes = [['red','紅'],['green','綠'],['gold','金']]
const hours = [
  [6, 'am', '早安！先捧著杯子暖暖手。'],
  [12, 'pm', '小雞正忙著幫禮物綁蝴蝶結。'],
  [17, 'dusk', '小雞點亮了第一盞小燈。'],
  [21, 'sleep', '小雞抱著禮物，睡得正香。']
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
  const {id,title,alt,sound,lines}=reward
  return `<td align="center" valign="top" width="33%">
<details open>
<summary><b>${label}禮盒</b><br><picture><img src="assets/advent/${color}.webp" width="100%" alt="${label}色禮物盒"></picture></summary>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/advent/${id}.webp"><img src="assets/advent/${id}.svg" width="100%" alt="${alt}"></picture><br>
<b>${title}</b><br>${lines[variant]}<br><kbd>${sound}</kbd>
</details>
</td>`
}

const secret = `<p><b>隱藏結局・原來你就是我的聖誕禮物</b></p>
<p>最後一個音剛落下，蛋裡就傳來小小的和聲。<br>喀啦！一隻長著小鹿角的小雞探出頭，懷裡抱著那顆消失的聖誕星。</p>
<p>「對不起……蛋裡好黑，我借它當了一下小夜燈。」</p>
<p align="center"><img src="assets/advent/ending-scarf.webp" width="540" alt="小雞把紅圍巾分給剛破殼的鹿角小雞，兩隻小翅膀一起捧著聖誕星"></p>
<p>小雞把紅圍巾繞到牠的脖子上，輕輕拉近了一點。<br>「我房間也有一盞小夜燈。要不要一起回家？」</p>
<p>那天晚上，星星回到了樹頂。小雞像往常一樣，對著天花板說了聲「晚安」。<br>這一回，枕頭旁邊也傳來一聲輕輕的「晚安」。</p>`

const christmasEnding = `<details open>
<summary>⭐ 把聖誕星輕輕貼在蛋殼上</summary>
<p><b>聖誕節限定・一整片星空</b></p>
<p>「可以許個願嗎？」一對小鹿角從蛋殼裡冒了出來。<br>「我希望，今晚每個走夜路的人，都有一顆星星陪他回家。」</p>
<p align="center"><img src="assets/advent/ending-stars.webp" width="540" alt="兩隻小雞仰望從蛋殼裡飛出的金色星河，山下的小村莊亮著燈"></p>
<p>噗！一顆、兩顆、三顆……星星從蛋殼裡飛出來，繞過樹梢，灑滿了整片天空。</p>
<p>小雞拉拉你的袖子。「看，那顆一直跟著你走的，就是你的喔！」</p>
</details>`

function puzzle(code) {
  const guesses = ['咚啾叮','叮咚啾','啾叮咚']
  if (!guesses.includes(code)) throw Error('Unknown sound combination')
  const choices = guesses.map(guess=>`<details open>
<summary>唱「${guess}」</summary>
${guess===code?secret:'<p>蛋跟著搖了兩下，裡面傳來一聲小小的「咦？」小雞湊到你耳邊說：「先聽紅盒，再聽綠盒，最後是金盒喔。」</p>'}
</details>`).join('\n')
  return `<details open>
<summary>🎶 把三個盒子的聲音唱給牠聽</summary>
<p>照著紅、綠、金的順序，輕輕哼一遍。蛋裡的朋友會接著唱嗎？</p>
${choices}
</details>`
}

export function adventure(now) {
  const {image, text, christmas, serial} = shift(now)
  const order = boxes.map((_,i)=>rewards[(serial+i)%3])
  const cards = boxes.map((box,i)=>gift(box,order[i],Math.floor(serial/3)%3))
  const status = christmas ? '聖誕快樂！送你一顆聖誕星。' : text
  return `## 🎄 小雞與消失的聖誕星

<img src="assets/advent/${christmas?'hatch':image}.webp" width="58" align="middle" alt="">　${status}

平安夜，雪花輕輕落在小雞的紅圍巾上。牠抬頭一看，「咦？樹頂的星星呢？」

樹下多了三份禮物，還有一串小腳印。**挑一份禮物帶著**，跟著腳印去找[雪地裡的蛋](#雪地裡的蛋)吧！

<table>
<tr>
${cards.join('\n')}
</tr>
</table>

<sub>禮物每天會偷偷換位置。照紅、綠、金的順序哼一遍，聽聽哪一段藏著小雞的祕密。</sub>${christmas?'\n\n⭐ **12 月 25 日限定**　帶上聖誕星，試著把它貼在蛋殼上。':''}`
}

// Keep the introduction, posts, skill table and other manual edits intact.
export function refreshAdventure(raw, now=new Date()) {
  const content = adventure(now)
  const { serial, christmas } = shift(now)
  const code = boxes.map((_,i)=>rewards[(serial+i)%3].sound).join('')
  const ending = puzzle(code) + (christmas ? '\n'+christmasEnding : '')
  for (const [tag,body] of [['gifts',content],['song',ending]]) {
    const start='<!-- '+tag+':start -->', end='<!-- '+tag+':end -->'
    const [before,rest,...extra]=raw.split(start)
    if(extra.length || rest?.split(end).length!==2 || before.includes(end)) throw Error('Invalid '+tag+' markers')
    raw=before+start+'\n\n'+body+'\n\n'+end+rest.split(end)[1]
  }
  return raw
}
