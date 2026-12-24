// Run from the repository root after replacing any of the Christmas illustrations.
// Standalone SVG images cannot fetch other files when embedded in a README.
import { readFileSync, writeFileSync } from 'node:fs'

function scene(id,title,w,h,background,mime,css,body) {
  const data=readFileSync('assets/'+background).toString('base64')
  const art=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${title}</title>
<style>
@media(prefers-reduced-motion:no-preference) {
${css}
}
</style>
<defs>
  <radialGradient id="glow"><stop stop-color="#fffdea"/><stop offset=".32" stop-color="#ffdb64" stop-opacity=".94"/><stop offset="1" stop-color="#ffbf20" stop-opacity="0"/></radialGradient>
  <path id="spark" d="M0 -13Q2 -2 12 0Q2 2 0 13Q-2 2 -12 0Q-2 -2 0 -13" fill="#fff5a7" stroke="#ffdb5c" stroke-width="1.4"/>
</defs>
<image width="${w}" height="${h}" xlink:href="data:image/${mime};base64,${data}"/>
${body}
</svg>\n`
  writeFileSync('assets/advent/'+id+'.svg',art)
}

const lights=[[253,43],[386,74],[524,86],[659,76],[782,46],[850,26],[939,63],[1050,76],[1152,61],[1234,27]]
const sled=`<g transform="translate(0 114) scale(.72)">
  <g class="flight" fill="#8b2531" stroke="#48222a" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 1L23 29M69 6L66 29M0 29H84Q100 28 99 18" stroke="#ffcc53" stroke-width="6" fill="none"/>
    <path d="M19 3Q-16-20 9-39Q18-43 23-42L16-52L35-51L30-41Q56-25 44 2Z" fill="#946030"/>
    <path d="M33-2Q30-22 48-29L66-22Q79-12 69 7" fill="#df3645"/>
    <path d="M42-39Q53-50 66-39L71-34Q83-32 72-26Q74-12 58-12Q41-13 42-39" fill="#fff4d9"/>
    <path d="M38-39Q29-44 24-38Q40-77 68-42Z" fill="#df3645"/>
    <path d="M40-39Q54-45 68-39" stroke="ivory" stroke-width="7"/>
    <circle cx="24" cy="-37" r="6" fill="white"/><circle cx="61" cy="-32" r="2"/>
    <path d="M-4-14Q19-16 28-1H66Q75-21 89-12Q79 11 71 17H18Z" fill="#d83c40"/>
    <path d="M5-9L24 7H64" stroke="#ffcf50" stroke-width="5" fill="none"/>
    <path d="M74-12Q120 14 149-29" fill="none"/>
    <g fill="#ae6639">
      <path d="M118-19L109-29L124-28Q148-36 161-42L172-34Q156-6 123-13Z"/>
      <path d="M159-38Q154-56 173-52L191-44Q194-31 171-33Z"/>
      <path d="M167-51L159-67L161-73M162-61L152-63L148-70M172-51L171-66L176-69" fill="none"/>
      <path d="M122-17L108-6H99M136-15L124-2H115M149-18L161-5H169M155-22L173-15L180-20" stroke-width="5" fill="none"/>
    </g>
    <circle cx="175" cy="-45" r="1.8"/><circle cx="191" cy="-43" r="5" fill="#fc3546"/>
    <use xlink:href="#spark" x="-28" y="7" stroke="none"/>
    <use xlink:href="#spark" x="-76" y="20" stroke="none"/>
  </g>
</g>`

for(const id of ['day','night']){
  const off=id==='night'?-3:0
  const bulbs=lights.map(([x,y],i)=>`<circle cx="${x}" cy="${y+off}" r="43" fill="url(#glow)" class="lamp" style="animation-delay:-${(i*7)%25/10}s"/>`).join('\n')
  const snow=Array.from({length:64},(_,i)=>`<circle class="snow" cx="${i*277%1536}" cy="-8" r="${2+(i*3)%5}" style="animation-duration:${7+i%8}s;animation-delay:-${(i*7.36%14).toFixed(2)}s"/>`).join('\n')
  const eyes=[1198,1329].map(x=>`<g transform="translate(${x} ${213+off})">
    <g class="blink">
      <ellipse rx="46" ry="45" fill="#fff8ea"/>
      <path d="M-32 -6Q0 21 32-6" fill="none" stroke="#321810" stroke-width="7" stroke-linecap="round"/>
    </g></g>`).join('')
  scene(id,'ZongyanDev • 聖誕小雞與雪橇',1536,509,'christmas-'+id+'.jpg','jpeg',`
.lamp { animation:pulse 2.6s ease-in-out infinite }
@keyframes pulse { 0%,100% {opacity:.05} 50% {opacity:.92} }
.snow { animation:fall linear infinite }
@keyframes fall { 0% {transform:translate(0,0)} 45% {transform:translate(29px,240px)} 100% {transform:translate(-7px,530px)} }
.blink { animation:blink 6.3s infinite }
@keyframes blink { 0%,68%,71%,100% {opacity:0} 68.5%,70.5% {opacity:1} }
.flight { animation:sleigh 25s linear infinite }
@keyframes sleigh { 0%,41% {transform:translate(-230px,0)} 50% {transform:translate(360px,11px)} 58% {transform:translate(890px,-12px)} 68%,100% {transform:translate(1630px,-250px)} }`,
`${bulbs}
<g opacity="0" class="blink">${eyes.replaceAll('class="blink"','')}</g>
<g transform="translate(-200 0)">${sled}</g>
<g fill="white" opacity=".68">${snow}</g>`)
}

for(const [id,title] of [['cocoa','熱可可'],['bug','聖誕小瓢蟲'],['crown','黃金小雞']]){
  const colors=['#ffdc4a','#fc5159','#86fadd','#fffbde']
  const burst=Array.from({length:25},(_,i)=>{
    const x=(i*79+12)%360, y=10+(i*13%50)
    const confetti=i%4===0?'<use xlink:href="#spark"/>':'<rect width="6" height="14" rx="2" fill="'+colors[i%4]+'"/>'
    return `<g transform="translate(${x} ${y})"><g class="party" style="animation-delay:-${(5-(i%8)*.08).toFixed(2)}s;--dx:${x/2-90}px">${confetti}</g></g>`
  }).join('\n')
  const details = {
    cocoa:'<path d="M92 204q15-16 1-26t-2-25" fill="none" stroke="#fff5db" stroke-linecap="round" stroke-width="7" class="steam"/>',
    bug:'<g fill="#ff6357" stroke="#461621" stroke-width="2" class="heart"><path d="M45 107Q16 86 33 80Q43 78 45 88Q49 77 58 81Q71 88 45 107Z"/></g>',
    crown:'<circle cx="175" cy="66" r="42" class="flash" fill="url(#glow)"/>'
  }[id]
  scene(id,title,360,360,'advent/'+id+'.webp','webp',`
.party { animation:pop 5s infinite both }
@keyframes pop {
  0% { opacity:0;transform:translate(0,120px) rotate(0deg) }
  5% { opacity:1 }
  18% { transform:translate(var(--dx),0) rotate(170deg);opacity:1 }
  48%,100% { transform:translate(var(--dx),240px) rotate(450deg);opacity:0 }
}
.steam,.heart { animation:float 2.3s ease-out infinite }
@keyframes float { 0% { opacity:0 } 33% { opacity:1 } 100%{opacity:0;transform:translate(5px,-36px)} }
.flash { animation:glint 2s ease-in-out infinite }
@keyframes glint { 0%,100% { opacity:.15 } 50% {opacity:.9} }`,details+'\n'+burst)
}
