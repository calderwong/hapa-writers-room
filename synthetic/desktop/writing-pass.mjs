import {createHash} from 'node:crypto';
import {types} from 'node:util';

const PREVIEW_SHA256 = '0ce9b7324beaee6e76b80885b5f2715fcde8824f3651f39bb9c7c9443be699fe';
const SCHEMA = 'WR-SYNTHETIC-WRITING-PASS/v1';
const PASS_ID = 'WR-SYN-PASS-001';
const fields = {
  'fixture.status':['passId'],
  'fixture.start':['passId','expectedRevision'],
  'fixture.review':['passId','expectedRevision','sceneId','verdict'],
  'fixture.complete':['passId','expectedRevision'],
};

function exactRequest(request, required) {
  if (!request || typeof request!=='object' || types.isProxy(request) ||
      Object.getPrototypeOf(request)!==Object.prototype) throw new TypeError('invalid fixture request');
  const descriptors=Object.getOwnPropertyDescriptors(request);
  if (Reflect.ownKeys(descriptors).length!==required.length ||
      !required.every(name=>Object.hasOwn(descriptors,name) && Object.hasOwn(descriptors[name],'value'))) {
    throw new TypeError('unexpected fixture request fields');
  }
  return Object.fromEntries(required.map(name=>[name,descriptors[name].value]));
}

/** Private, newly defined synthetic compatibility contract. No native IPC or file effects. */
export function createSyntheticWritingPass({enabled=false, fixturePreview}={}) {
  if (enabled!==true) return ()=>{throw new TypeError('synthetic writing pass disabled');};
  if (typeof fixturePreview!=='string' || fixturePreview.length>8192 ||
      createHash('sha256').update(fixturePreview).digest('hex')!==PREVIEW_SHA256) {
    throw new TypeError('unadmitted fixture preview');
  }

  const fixture=JSON.parse(fixturePreview);
  const sceneIds=fixture.scenes.map(scene=>scene.id).sort();
  const reviewed=new Set();
  let revision=0;
  let phase='idle';

  function status() {
    return {schema:SCHEMA,passId:PASS_ID,projectId:fixture.project.id,phase,revision,
            reviewedSceneIds:sceneIds.filter(id=>reviewed.has(id)),pendingSceneCount:sceneIds.length-reviewed.size};
  }

  return (method, request)=>{
    if (typeof method!=='string' || !Object.hasOwn(fields,method)) throw new TypeError('unknown synthetic operation');
    const data=exactRequest(request,fields[method]);
    if (data.passId!==PASS_ID) throw new TypeError('wrong synthetic pass');
    if (method==='fixture.status') return status();
    if (!Number.isSafeInteger(data.expectedRevision) || data.expectedRevision!==revision) {
      throw new TypeError('stale or malformed fixture revision');
    }

    if (method==='fixture.start') {
      if (phase!=='idle') throw new TypeError('fixture pass already started');
      phase='reviewing';
    } else if (method==='fixture.review') {
      if (phase!=='reviewing' || !sceneIds.includes(data.sceneId) ||
          data.verdict!=='stub-reviewed' || reviewed.has(data.sceneId)) throw new TypeError('inadmissible fixture review');
      reviewed.add(data.sceneId);
    } else {
      if (phase!=='reviewing' || reviewed.size!==sceneIds.length) throw new TypeError('fixture pass cannot complete');
      phase='complete';
    }
    revision++;
    return status();
  };
}
