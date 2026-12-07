import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createSyntheticWritingPass} from './desktop/writing-pass.mjs';

const preview=readFileSync(new URL('./fixture-preview.json',import.meta.url),'utf8');
const passId='WR-SYN-PASS-001';
const request=(expectedRevision,more={})=>({passId,expectedRevision,...more});
const create=()=>createSyntheticWritingPass({enabled:true,fixturePreview:preview});
const finish=(dispatch, order)=>{
  dispatch('fixture.start',request(0));
  order.forEach((sceneId,index)=>dispatch('fixture.review',request(index+1,{sceneId,verdict:'stub-reviewed'})));
  return dispatch('fixture.complete',request(3));
};

test('default disabled and unsupported operations fail closed',()=>{
  const disabled=createSyntheticWritingPass({fixturePreview:'unopened'});
  assert.throws(()=>disabled('fixture.start',request(0)),/disabled/);
  for (const method of ['owner.read','toString','__proto__']) {
    assert.throws(()=>create()(method,request(0)),/unknown/);
  }
});

test('admit only the independently pinned fictional preview bytes',()=>{
  for (const data of [preview.trim(),preview.replace('Lanterns','Changed'),'',null,'a'.repeat(8193)]) {
    assert.throws(()=>createSyntheticWritingPass({enabled:true,fixturePreview:data}),/unadmitted/);
  }
});

test('read the exact seeded identity and deterministic lifecycle',()=>{
  const dispatch=create();
  assert.deepEqual(dispatch('fixture.status',{passId}),{
    schema:'WR-SYNTHETIC-WRITING-PASS/v1',passId,projectId:'fictional-harbor',phase:'idle',
    revision:0,reviewedSceneIds:[],pendingSceneCount:2,
  });
  const done=finish(dispatch,['scene-001','scene-002']);
  assert.equal(done.phase,'complete');
  assert.equal(done.revision,4);
  assert.deepEqual(done.reviewedSceneIds,['scene-001','scene-002']);
  assert.equal(done.pendingSceneCount,0);
});

test('same approved scene set yields identical ordered state',()=>{
  assert.deepEqual(finish(create(),['scene-002','scene-001']),finish(create(),['scene-001','scene-002']));
});

test('premature completion and stale revisions leave the state unchanged',()=>{
  const dispatch=create();
  dispatch('fixture.start',request(0));
  const baseline=dispatch('fixture.status',{passId});
  assert.throws(()=>dispatch('fixture.complete',request(1)),/cannot complete/);
  assert.throws(()=>dispatch('fixture.review',request(0,{sceneId:'scene-001',verdict:'stub-reviewed'})),/stale/);
  assert.deepEqual(dispatch('fixture.status',{passId}),baseline);
});

test('reject duplicate scene review and terminal mutations',()=>{
  const dispatch=create();
  dispatch('fixture.start',request(0));
  dispatch('fixture.review',request(1,{sceneId:'scene-001',verdict:'stub-reviewed'}));
  assert.throws(()=>dispatch('fixture.review',request(2,{sceneId:'scene-001',verdict:'stub-reviewed'})),/inadmissible/);
  dispatch('fixture.review',request(2,{sceneId:'scene-002',verdict:'stub-reviewed'}));
  dispatch('fixture.complete',request(3));
  assert.throws(()=>dispatch('fixture.review',request(4,{sceneId:'scene-001',verdict:'stub-reviewed'})),/inadmissible/);
  assert.throws(()=>dispatch('fixture.complete',request(4)),/cannot complete/);
});

test('reject other identifiers, verdicts, fields and revision types',()=>{
  const dispatch=create();
  assert.throws(()=>dispatch('fixture.start',{passId:'owner-pass',expectedRevision:0}),/wrong/);
  assert.throws(()=>dispatch('fixture.start',request(false)),/stale/);
  assert.throws(()=>dispatch('fixture.start',request(0,{pathname:'/synthetic/private'})),/unexpected/);
  dispatch('fixture.start',request(0));
  assert.throws(()=>dispatch('fixture.review',request(1,{sceneId:'scene-003',verdict:'stub-reviewed'})),/inadmissible/);
  assert.throws(()=>dispatch('fixture.review',request(1,{sceneId:'scene-001',verdict:'production'})),/inadmissible/);
  assert.equal(dispatch('fixture.status',{passId}).revision,1);
});

test('reject accessors, proxy traps, and inherited request fields without invoking them',()=>{
  const dispatch=create();
  const getter=Object.defineProperty({passId},'expectedRevision',{get(){throw new Error('getter ran');}});
  const proxy=new Proxy(request(0),{ownKeys(){throw new Error('proxy ran');}});
  const inherited=Object.create(request(0));
  assert.throws(()=>dispatch('fixture.start',getter),/unexpected/);
  assert.throws(()=>dispatch('fixture.start',proxy),/invalid/);
  assert.throws(()=>dispatch('fixture.start',inherited),/invalid/);
});

test('separate sessions and returned snapshots are independent',()=>{
  const dispatch=create();
  const done=finish(dispatch,['scene-001','scene-002']);
  done.reviewedSceneIds.pop();
  assert.equal(dispatch('fixture.status',{passId}).reviewedSceneIds.length,2);
  assert.equal(create()('fixture.status',{passId}).phase,'idle');
});

test('offline sandbox has no transport, subprocess, worker, or write grants',()=>{
  for (const scope of ['net','child','worker','fs.write','addon']) assert.equal(process.permission.has(scope),false,scope);
});
