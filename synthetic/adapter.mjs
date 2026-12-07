import {createHash} from 'node:crypto';

const PREVIEW_SHA256 = '0ce9b7324beaee6e76b80885b5f2715fcde8824f3651f39bb9c7c9443be699fe';
const SCHEMA = 'WR-SYNTHETIC/v1';

function object(value, keys) {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype ||
      Reflect.ownKeys(value).length !== keys.length ||
      !keys.every(key => Object.hasOwn(Object.getOwnPropertyDescriptor(value, key) ?? {}, 'value'))) {
    throw new TypeError('fixture schema mismatch');
  }
}

function label(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9 .,!?'-]{1,160}$/.test(value)) throw new TypeError('invalid fixture text');
  return value;
}

function rows(items, stem, keys, map) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 8) throw new TypeError('fixture count');
  const selected = items.map(item => {
    object(item, keys);
    if (typeof item.id !== 'string' || !new RegExp('^'+stem+'-[0-9]{3}$').test(item.id)) throw new TypeError('invalid fictional ID');
    return {id:item.id,...map(item)};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  if (new Set(selected.map(item=>item.id)).size !== selected.length) throw new TypeError('duplicate fictional ID');
  return selected;
}

export function createFixtureAdapter(enabled = false) {
  return (method, raw) => {
    if (enabled !== true || method !== 'fixture.preview') throw new TypeError('fixture operation disabled');
    if (typeof raw !== 'string' || raw.length > 8192) throw new TypeError('fixture input bound');
    const data = JSON.parse(raw);
    object(data,['schema','project','roster']);
    if (data.schema !== SCHEMA) throw new TypeError('wrong fixture schema');
    const {project,roster} = data;
    object(project,['fixtureId','kind','project','scenes','characters']);
    object(roster,['fixtureId','kind','roles']);
    if (project.fixtureId!=='WR-SYN-001' || project.kind!=='fictional_project' ||
        roster.fixtureId!=='WR-SYN-002' || roster.kind!=='fictional_roster') throw new TypeError('wrong fictional inputs');
    object(project.project,['id','title']);
    if (project.project.id!=='fictional-harbor') throw new TypeError('wrong fictional project');
    const preview = {
      schema:SCHEMA, project:{id:project.project.id,title:label(project.project.title)},
      scenes:rows(project.scenes,'scene',['id','title','text'], item=>({title:label(item.title),text:label(item.text)})),
      characters:rows(project.characters,'character',['id','label'],item=>({label:label(item.label)})),
      roles:rows(roster.roles,'role',['id','label','objective','mode'],item=>{
        if (item.mode !== 'stub') throw new TypeError('non-stub role');
        return {label:label(item.label),objective:label(item.objective),mode:'stub'};
      }),
    };
    const output=JSON.stringify(preview)+'\n';
    if (createHash('sha256').update(output).digest('hex')!==PREVIEW_SHA256) throw new TypeError('unadmitted fixture bytes');
    return output;
  };
}
