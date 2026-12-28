// Export the same public profiles used by the archive, including the Ross siblings.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
process.chdir(__dirname);
const script = fs.readFileSync('../family/archive.js','utf8');
const records = vm.runInNewContext(script.slice(0,script.indexOf('const $='))+
 script.slice(script.indexOf('const rossKin='),script.indexOf('const kinChildren='))+'\npeople',{},{timeout:1000});
const list = Object.entries(records).map(([id,[name,role,branch,bio,ids]])=>{
 const kin = ids.trim().split(/\s+/).filter(Boolean);
 if(!name||!role||!bio||kin.some(k=>!Object.hasOwn(records,k))) throw Error(id);
 return {id,name,role,branch,bio,kin};
});
if (!records.kim[4].split(' ').includes('unknown') || records.unknown[0]!=='Joel Simmons') throw Error('Missing Joel');
fs.writeFileSync('../family/people.json', JSON.stringify(list,null,2)+'\n');
console.log(list.length+' public profiles');
