const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const round = n => +n.toFixed(3)
const svg = (w,h,title,body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${escape(title)}</title>
${body}
</svg>
`

export function chart(data, compact=false) {
  const colors = ['#61ead6','#ffc34b','#b4acff','#ff9488','#7bbdff','#e3ef99']
  if (compact) {
    const h=24+data.length*36
    return svg(360,h,'Public repository language sizes',`<rect width="360" height="${h}" rx="12" fill="#102640"/>
<g font-family="Segoe UI,Arial,sans-serif" font-size="16" font-weight="600">
${data.map(({name,percent},i)=>`<g transform="translate(14 ${36+i*36})">
  <text fill="#fff8e8">${escape(name)}</text>
  <rect x="121" y="-11" width="143" height="10" rx="5" fill="#254459"/>
  <rect x="121" y="-11" width="${round(143*percent/100)}" height="10" rx="5" fill="${colors[i]}"/>
  <text x="332" text-anchor="end" fill="${colors[i]}">${percent.toFixed(1)}%</text>
</g>`).join('\n')}
</g>`)
  }
  const height = 53 + Math.ceil(data.length / 3)*42
  let x=24
  const bars = data.map(({percent},i)=>{
    const width=832*percent/100
    const part=`<rect x="${round(x)}" y="22" width="${round(width)}" height="17" fill="${colors[i]}"/>`
    x+=width
    return part
  })
  const labels = data.map(({name,percent},i)=>`
  <g transform="translate(${24+280*(i%3)} ${78+Math.floor(i/3)*42})">
    <circle cx="7" cy="-7" r="7" fill="${colors[i]}"/>
    <text x="23" fill="#fff8e8">${escape(name)}</text>
    <text x="249" text-anchor="end" fill="${colors[i]}">${percent.toFixed(1)}%</text>
  </g>`)
  return svg(880,height,'Public repository language sizes',`<rect width="880" height="${height}" rx="18" fill="#102640"/>
<clipPath id="track"><rect x="24" y="22" width="832" height="17" rx="8"/></clipPath>
<g clip-path="url(#track)">${bars.join('\n')}</g>
<g font-family="Segoe UI,Arial,sans-serif" font-size="21" font-weight="600">${labels.join('')}</g>`)
}

export function trophy(name,index) {
  const color=['#ffd05b','#68ebd5','#dabfff'][index%3]
  const w=Math.max(174,Math.ceil(name.length*10.9+76))
  return svg(w,62,name,`<rect x="1" y="1" width="${w-2}" height="60" rx="16" fill="#102640" stroke="#296164" stroke-width="2"/>
  <g transform="translate(11 12)" stroke="${color}" stroke-width="3" stroke-linejoin="round" fill="none">
    <path d="M8 7H2Q3 18 13 18 M30 7H36Q35 18 25 18 M19 21V32 M10 34H28"/>
    <path fill="${color}" d="M8 4H30Q29 23 19 23Q9 23 8 4Z"/>
    <path stroke="none" fill="#102640" d="M19 6L21 11L26 12L21 14L19 19L17 14L12 12L17 11Z"/>
  </g>
  <text x="${(w+49)/2}" y="38" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="18" font-weight="700" fill="#fff8e8">${escape(name)}</text>`)
}

const bird = `<g stroke="#321e29" stroke-width="2" stroke-linejoin="round">
<path d="M-10 9L-17 15H-10 M7 10L10 15H17" fill="none" stroke="#ffc444" stroke-width="3"/>
<path fill="#fff9eb" d="M-13-4Q-24-7-17 3Q-18 14 0 14Q19 14 14-2C12-16-8-18-13-4Z"/>
<path fill="#e73142" d="M-20-13Q-17-23-7-23Q3-24 10-13L-12-10L-12-16Z"/>
<path fill="#fff9eb" d="M-12-13Q-10-18-5-16Q-1-19 3-16Q8-17 11-14Q16-12 12-8Q8-7 5-10Q1-8-3-10Q-6-8-9-9Q-16-7-12-13Z"/>
<circle cx="-19" cy="-12" r="3.7" fill="#fff9eb"/>
<path fill="#ffb536" d="M0 4Q4-1 8 4Q4 11 0 4Z"/>
<g fill="white" stroke-width="1.2"><circle cx="-2" cy="-2" r="5.7"/><circle cx="9" cy="-2" r="5.7"/></g>
<g fill="#321e29" stroke="none"><circle cx="0" cy="-2" r="3"/><circle cx="10" cy="-2" r="3"/></g>
<path d="M-7 2Q-22-6-17 6Q-10 11-7 7" fill="#fff9eb"/>
</g>`

// Only the public activity calendar affects growth, never visitor clicks.
const stages = [
  [0,'雪地新手',''],
  [3,'紅圍巾信差','<path d="M-9 9Q0 15 12 8" stroke="#ff494c" fill="none" stroke-width="4"/>'],
  [7,'金鈴嚮導','<circle cx="6" cy="12" r="3.3" fill="#ffe662" stroke-width="1"/>'],
  [14,'星光守護者','<path d="M-6-19L-4-14L1-14L-3-11L-2-6L-6-9L-10-6L-9-11L-13-14L-8-14Z" fill="#ffce35" stroke-width="1"/>'],
  [30,'極光領航員','<path d="M-13-17l-2-9 6 4 4-6 4 6 6-4-2 9Z" fill="#ffdc42" stroke-width="1.5"/>']
]
export function forestSummary(active) {
  const current = stages.findLast(([n])=>n<=active)
  const next = stages.find(([n])=>n>active)
  const progress = next ? '再有 **'+(next[0]-active)+' 天**貢獻就能升為「'+next[1]+'」。' : '已集齊所有冬季裝備！'
  return '過去一年有 **'+active+' 天**留下貢獻，每天長出一棵樹。小雞會沿著日曆，收集樹下的禮物。\n\n🐥 **'+current[1]+'**　'+progress
}

const evergreens = ['#38a675','#49c88d','#73e7a5','#a2ffa6'].map((fill,i)=>`
<g id="fir${i+1}">
  <path d="M0-7L-5 0H-3L-7 5H7L3 0H5Z" fill="${fill}"/>
${i>=1?'<path fill="#f0fff7" d="M0-7L-3-3L0-4L3-3Z"/>':''}
${i>=2?'<circle cx="-3" cy="2" r="1.3" fill="#ff3939"/><circle cx="3" cy="1" r="1.3" fill="#f96"/>':''}
${i>=3?'<path fill="#ffdf59" d="M0-8L2-6L0-4L-2-6Z"/>':''}
</g>`).join('')

// Follow the public calendar in chronological order. Each tree keeps its lights after pickup.
export function garden(days, still=false) {
  const first = new Date(days[0].date).getUTCDay()
  const cols=Math.ceil((days.length+first)/7)
  const pitch = Math.min(16, Math.floor(832/cols))
  const margin = (880 - cols*pitch)/2
  const points = days.map(({level},i)=>({
    level, x:margin+pitch*(Math.floor((first+i)/7)+.5), y:34+((i+first)%7)*16
  }))
  const lit=points.filter(p=>p.level)
  const steps=[{x:26,y:82},...lit,{x:854,y:82}]
  let distance=0
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1], b=steps[i]
    distance += Math.hypot(b.x-a.x,b.y-a.y)+34
    b.arrival=distance
  }
  const seconds = round(Math.max(9,distance/105))
  const pct = p=>round(6+70*p.arrival/distance)
  const move = p=>'transform:translate('+p.x+'px,'+p.y+'px)'
  const route=steps.slice(1).map(p=>pct(p)+'%{'+move(p)+'}').join('')
  const keyframes = lit.map((p,i)=>`
#snack${i}{animation:snack${i} ${seconds}s linear infinite}
@keyframes snack${i}{0%,${pct(p)}%{opacity:1}${round(pct(p)+.2)}%,87%{opacity:0}96%,100%{opacity:1}}`).join('')
  const tiles = points.map(p=>`<rect x="${p.x-6}" y="${p.y-6}" width="12" height="12" rx="3"/>`).join('')
  const gear=stages.filter(([n])=>lit.length>=n).map(s=>s[2]).join('')
  const treats = lit.map((p,i)=>`<g transform="translate(${p.x} ${p.y})">
    <use href="#fir${p.level}"/>
    <g id="snack${i}"><rect x="-3.5" y="2" width="7" height="5" rx="1" fill="#f64550"/>
      <path d="M0 2V7M-3.5 4H3.5" stroke="#ffe589" stroke-width="1.4"/></g>
  </g>`).join('')
  const animation=still ? '' : `<style>
#runner{animation:run ${seconds}s linear infinite}
#bird{animation:hop .38s ease-in-out infinite}
@keyframes hop{50%{transform:translateY(-4px) rotate(6deg)}}
@keyframes run{0%,6%{${move(steps[0])};opacity:1}${route}78%{opacity:1}81%,82%{transform:translate(854px,82px);opacity:0}83%,92%{transform:translate(26px,82px);opacity:0}100%{transform:translate(26px,82px);opacity:1}}
${keyframes}
</style>`
  return svg(880,164,'Little chick • '+lit.length+' active days',`${animation}
<rect width="880" height="164" rx="16" fill="#0b3839"/>
<defs>${evergreens}</defs>
<g fill="#fff4bf">${Array.from({length:35},(_,i)=>`<circle cx="${20+i*24}" cy="${8+i*7%13}" r="${1+i%3/2}"/>`).join('')}</g>
<path d="M0 142Q66 156 158 148T334 150T569 147T880 143V148Q880 164 864 164H16Q0 164 0 148Z" fill="#d7f2ef"/>
<path d="M1 153Q125 164 227 153T493 155T879 151Q877 164 864 164H16Q3 164 1 153Z" fill="#fff9eb"/>
<g fill="#245251">${tiles}</g>
${treats}
<g id="runner" transform="translate(26 82)"><g id="bird">${bird}<g stroke="#412333" stroke-linejoin="round">${gear}</g></g></g>`)
}
