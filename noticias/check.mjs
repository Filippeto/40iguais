import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
const files=await fs.readdir(root);let count=0;
for(const file of files.filter(f=>f.endsWith('.html'))){const text=await fs.readFile(path.join(root,file),'utf8');assert(text.includes('lang="pt-BR"'));assert(text.includes('name="viewport"'));assert.equal((text.match(/<h1[ >]/g)||[]).length,1,file+' needs one h1');for(const match of text.matchAll(/(?:href|src)="([^"#?]+)(?:[^\"]*)"/g)){const target=match[1];if(/^(https?:|mailto:|tel:)/.test(target))continue;assert(await fs.stat(path.resolve(root,target)).catch(()=>false),file+' missing '+target);count++}}
console.log(`PASS: ${files.filter(f=>f.endsWith('.html')).length} HTML pages, ${count} local references, language, viewport and headings.`);
const special=path.join(root,'retrospectiva');
for(const file of ['index.html','fontes.html']){
 const text=await fs.readFile(path.join(special,file),'utf8');
 assert(text.includes('lang="pt-BR"')&&text.includes('name="viewport"'));
 assert(text.includes('https://use.typekit.net/poe6bmd.css'),file+' missing web font project');
 assert(!text.includes('carbona-black.otf'),file+' contains local Carbona');
 for(const m of text.matchAll(/(?:href|src)="([^"#?]+)(?:[^"]*)"/g)){
  if(/^(https?:|mailto:|tel:)/.test(m[1]))continue;
  assert(await fs.stat(path.resolve(special,m[1])).catch(()=>false),file+' missing '+m[1]);
 }
}
for(const file of await fs.readdir(special)){
 assert(!/\.otf$/i.test(file),'Local Carbona must not be published');
 if(file.endsWith('.css')){
  const text=await fs.readFile(path.join(special,file),'utf8');
  for(const m of text.matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)){
   if(/^(https?:|data:)/.test(m[1]))continue;
   assert(await fs.stat(path.resolve(special,m[1])).catch(()=>false),file+' missing '+m[1]);
  }
 }
}
for(const asset of ['tenistas-colecao.png','tenistas-animacao.png','tenistas-transicoes.png','tenistas-cenarios-intermediarios.png']){
 assert(await fs.stat(path.join(special,asset)).catch(()=>false),'missing '+asset);
}
console.log('PASS: retrospectiva e fontes; assets e licença web.');
