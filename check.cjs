const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const files=[...read('index.html').matchAll(/<script defer src="\.\/(.*?)"/g)].map(m=>m[1]);
const source=files.map(read).join('\n').split('document.addEventListener')[0].replace('const $=q=>document.querySelector(q)','const $=q=>null');
assert(!source.includes('classInvites')&&!source.includes('#class='));
vm.runInNewContext(source+`
assert.equal(Object.keys(courseDirectory).length,0);
assert(!settings().includes('shareClass'));
assert.equal(getDay(date("2027-01-11"),null).lessons.length,4);
assert(holiday("2027-01-09")&&!holiday("2027-01-11"));
for(data.lang=0;data.lang<3;data.lang++){
  widgetOS='';assert(widgets().includes('device-ios')&&widgets().includes('device-android'));
  widgetOS='android';assert(!widgets().includes('Scriptable')&&widgets().includes('Chrome'));
  widgetOS='ios';assert(widgets().includes('Scriptable')&&!widgets().includes('Android'));
}
`,{assert,TextEncoder});
for(const f of vm.runInNewContext(read('sw.js').split('self.addEventListener')[0]+';shell'))assert(fs.existsSync(f));
console.log('SchoolTime public site, resources, languages and widgets passed.');
