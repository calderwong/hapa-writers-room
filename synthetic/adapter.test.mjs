import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createFixtureAdapter} from './adapter.mjs';

const input=()=>JSON.parse(readFileSync(new URL('./synthetic-fixture.json',import.meta.url)));
const call=(data)=>createFixtureAdapter(true)('fixture.preview',JSON.stringify(data));
test('render exact fictional source and deterministic order in memory',()=>{
  const original=input();
  const a=call(original);
  original.project.scenes.reverse();
  assert.equal(call(original),a);
  assert.deepEqual(JSON.parse(a).scenes.map(x=>x.id),['scene-001','scene-002']);
  assert.equal(JSON.parse(a).roles[0].mode,'stub');
});
test('default off and owner operations fail closed',()=>{
  assert.throws(()=>createFixtureAdapter()('fixture.preview',JSON.stringify(input())));
  assert.throws(()=>createFixtureAdapter(true)('owner.read',JSON.stringify(input())));
});
test('reject owner fields, path-shaped values, and external identifiers',()=>{
  for (const alter of [
    x=>x.ownerId='fixture', x=>x.project.scenes[0].text='/tmp/fictional', x=>x.project.project.id='other',
    x=>x.roster.roles[0].mode='production', x=>x.project.scenes[0].text='Unadmitted plain text.',
  ]) { const value=input(); alter(value); assert.throws(()=>call(value)); }
});
test('reject missing, duplicate, oversized and legacy inputs',()=>{
  for (const alter of [
    x=>delete x.project.scenes, x=>x.project.scenes.push(x.project.scenes[0]),
    x=>x.project.scenes[0].text='a'.repeat(161), x=>x.schema='WR-LEGACY',
  ]) { const value=input(); alter(value); assert.throws(()=>call(value)); }
  assert.throws(()=>createFixtureAdapter(true)('fixture.preview','a'.repeat(8193)));
});
