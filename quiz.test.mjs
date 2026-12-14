import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {score, answer} from './public/quiz.mjs'
const banks=JSON.parse(readFileSync(new URL('./public/questions.json', import.meta.url)))
test('PDF numbering, choices, keys and explanations',()=>{
 assert.deepEqual(banks.map(b=>b.sections.flatMap(s=>s.items).length),[200,200,100,100])
 for(const bank of banks) {
  let n=0
  for(const {items} of bank.sections){
   assert.ok(items.length)
   for(const q of items){
    assert.equal(q.n,++n)
    assert.ok(q.text.length>5 && q.why.length>5)
    assert.equal(q.options.length,4)
    assert.ok(q.options.every(a=>a.trim()))
    assert.ok(Number.isInteger(q.key)&&q.key>=0&&q.key<4)
   }
  }
 }
})
test('first choice locks, incomplete quiz has no score, wrong numbers retain PDF numbering',()=>{
 const items=[{key:2,n:21},{key:0,n:22}], choices={}
 answer(choices,21,0)
 answer(choices,21,2)
 assert.equal(score(items,choices),null)
 answer(choices,22,0)
 assert.deepEqual(score(items,choices),{percent:50,wrong:[21]})
})
