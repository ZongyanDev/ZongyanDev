import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { refreshAdventure, shift } from './advent.mjs'
import { garden, forestSummary } from './art.mjs'
import { updateBlock } from './data.mjs'
const raw=readFileSync('README.md','utf8')
const date=(day,hour=6)=>new Date(Date.UTC(2026,11,day,hour-8))

test('Taipei local shift boundaries and the Christmas-only gift',()=>{
  for (const [hour,id] of [[0,'sleep'],[5,'sleep'],[6,'am'],[12,'pm'],[17,'dusk'],[21,'sleep']])
    assert.equal(shift(date(24,hour)).image,id)
  assert.equal(shift(date(24,23)).christmas,false)
  assert.equal(shift(date(25,0)).christmas,true)
  assert.equal(shift(date(26,0)).christmas,false)
  const special=refreshAdventure(raw,date(25))
  assert.match(special,/聖誕節限定・一整片星空/)
  assert.doesNotMatch(refreshAdventure(special,date(26)),/聖誕節限定・一整片星空/)
})

test('three boxes rotate once per day and exactly one sound sequence hatches the secret chick',()=>{
  const positions=new Set()
  let previous
  for(let d=23;d<36;d++){
    const md=refreshAdventure(raw,date(d))
    const letters = [...md.matchAll(/<kbd>(.)<\/kbd>/g)].map(m=>m[1])
    const code=letters.join('')
    assert.equal(letters.length,3)
    assert.equal(new Set(letters).size,3)
    assert.notEqual(code,previous)
    positions.add(code)
    previous=code
    const options=[...md.matchAll(/<summary>唱「(.+?)」<\/summary>([\s\S]*?)<\/details>/g)]
    assert.equal(options.length,3)
    assert.deepEqual(options.filter(m=>m[2].includes('隱藏結局')).map(m=>m[1]),[code])
    assert.equal(refreshAdventure(md,date(d,18)).match(/<kbd>.<\/kbd>/g).join(''),md.match(/<kbd>.<\/kbd>/g).join(''))
    const panels=md.match(/<details\b[^>]*>/g) ?? []
    assert.equal(panels.length,(md.match(/<\/details>/g)||[]).length)
    assert.equal(panels.length,shift(date(d)).christmas ? 12 : 11)
    assert.ok(panels.every(tag=>tag==='<details open>'), 'all story panels should open by default')
    for (const [,src] of md.matchAll(/(?:src|srcset)="(assets\/advent\/[^"]+)"/g)) assert.ok(existsSync(src),src)
  }
  assert.equal(positions.size,3)
})

test('every shift and gift variation keeps the illustrated story free of programming jokes',()=>{
  for (let d=20; d<=28; d++) for (const h of [6,12,17,21]) {
    const md=refreshAdventure(raw,date(d,h))
    const story=md.slice(md.indexOf('<!-- gifts:start -->'),md.indexOf('<!-- song:end -->'))
    const words=story.replace(/<[^>]*>/g,' ')+' '+[...story.matchAll(/alt="([^"]*)"/g)].map(m=>m[1]).join(' ')
    assert.doesNotMatch(words,/\bbug\b|star\.visible|工程師|寫程式|測試|重現步驟|限定功能|開機|下班|值班/i)
    assert.match(story,/迷路的小瓢蟲/)
    assert.match(story,/\(#雪地裡的蛋\)/)
    assert.match(story,/^## 雪地裡的蛋$/m)
    const scenes=[...story.matchAll(/<img src="assets\/advent\/ending-([a-z]+)\.webp"[^>]+alt="[^"]+"/g)].map(m=>m[1])
    const expected=['cocoa','forest','sled','scarf']
    if(d===25) expected.push('stars')
    assert.deepEqual(scenes,expected)
    assert.doesNotMatch(story,/<code>/)
    for(const [,path] of story.matchAll(/(?:src|srcset)="(assets\/advent\/[^"]+)"/g)) assert.ok(existsSync(path),path)
  }
})

test('the public feed and the adventure can be refreshed independently',()=>{
  const now=date(24)
  const next=refreshAdventure(raw,now)
  assert.equal(refreshAdventure(next,now),next)
  assert.equal(updateBlock(next,'sample'),refreshAdventure(updateBlock(raw,'sample'),now))
  for(const marker of ['gifts:start','gifts:end','song:start','song:end']) {
    assert.throws(()=>refreshAdventure(raw.replace(marker,'missing'),now))
    assert.throws(()=>refreshAdventure(raw+'<!-- '+marker+' -->',now))
  }
})

test('one tree per active day, with a steady image for reduced motion',()=>{
  const days=Array.from({length:365},(_,i)=>({date:date(i).toISOString().slice(0,10),level:i%5}))
  const live=garden(days)
  assert.equal(live.match(/<use href="#fir/g).length,292)
  assert.equal(live.match(/id="snack/g).length,292)
  assert.doesNotMatch(garden(days,true),/animation:|@keyframes/)
  assert.doesNotMatch(garden(days.map(d=>({...d,level:0}))),/NaN|Infinity|id="snack/)
  for(const [n,title] of [[0,'雪地新手'],[3,'紅圍巾信差'],[7,'金鈴嚮導'],[14,'星光守護者'],[30,'極光領航員']])
    assert.ok(forestSummary(n).includes('**'+title+'**'))
})
