import test from 'node:test'
import assert from 'node:assert/strict'
import { publicCode, languages, awards, parseDays, articles, updateBlock, user } from './data.mjs'
import { chart, garden } from './art.mjs'

test('private, archived, forked and profile repositories stay out of language totals',()=>{
  const repo = {owner:{login:user},name:'demo',private:false}
  assert.ok(publicCode(repo))
  for (const diff of [{private:true},{archived:true},{fork:true},{name:user},{owner:{login:'someone'}}])
    assert.ok(!publicCode({...repo,...diff}))
  const data=languages([{'C#':6,HTML:1},{HTML:1}])
  assert.deepEqual(data.map(d=>d.percent),[75,25])
  assert.match(chart(data),/75.0%/)
  assert.throws(()=>languages([]))
})

test('read the calendar in date order and animate only real active days',()=>{
  const tags = Array.from({length:366},(_,i)=>{
    const date=new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10)
    return '<td data-level="'+(i%31===0?2:0)+'" data-date="'+date+'">'
  })
  const days=parseDays(tags.reverse().join(''))
  assert.equal(days[0].date,'2024-01-01')
  const svg=garden(days)
  assert.equal(svg.match(/id="snack/g).length,12)
  assert.doesNotMatch(svg,/NaN|Infinity/)
  assert.match(svg,/@keyframes run/)
  assert.doesNotMatch(garden(days,true),/animation:|@keyframes/)
  assert.throws(()=>parseDays(''))
  assert.throws(()=>parseDays(tags.join('')+tags[0]))
})

test('only verified achievement names are shown once',()=>{
  assert.deepEqual(awards('<img alt="Achievement: YOLO"><img alt="Achievement: YOLO"><img alt="Achievement: Pull Shark">'),['Pull Shark','YOLO'])
  assert.throws(()=>awards('error page'))
})

test('local article paths only, titles cannot inject markup',()=>{
  const post={date:'2026-12-13',title:'[note](x)<img>',url:'/blog/sample/'}
  assert.doesNotMatch(articles([post]),/<img>|\[note\]/)
  for (const url of ['//example.org','/blog/../','https://example.org/']) assert.throws(()=>articles([{...post,url}]))
  assert.throws(()=>articles([]))
})

test('repeating an update is stable and preserves manual writing',()=>{
  const template='intro\n<!-- public:start -->old<!-- public:end -->\nend'
  const once=updateBlock(template,'new')
  assert.equal(once,updateBlock(once,'new'))
  assert.ok(once.startsWith('intro') && once.endsWith('end'))
  assert.throws(()=>updateBlock('no markers','new'))
})
