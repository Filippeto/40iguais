import fs from 'node:fs/promises';
import path from 'node:path';
// Run from noticias/ after building the public site and Studio.
const output=path.resolve('dist');
await fs.cp('studio/dist',path.join(output,'admin'),{recursive:true});
const restore=`<script>try{const p=sessionStorage.getItem('40iguais:admin-route');sessionStorage.removeItem('40iguais:admin-route');if(p&&p.startsWith('/40iguais/admin/'))history.replaceState(null,'',p)}catch{}</script>`;
const adminFile=path.join(output,'admin/index.html');
await fs.writeFile(adminFile,(await fs.readFile(adminFile,'utf8')).replace('<head>','<head>'+restore));
const redirect=`<script>if(location.pathname.startsWith('/40iguais/admin/')){try{sessionStorage.setItem('40iguais:admin-route',location.pathname+location.search+location.hash);location.replace('/40iguais/admin/')}catch{location.replace('/40iguais/admin/')}}else{document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('a[href="index.html"]').forEach(a=>a.href='/40iguais/')})}</script>`;
const missing=path.join(output,'404.html');
await fs.writeFile(missing,(await fs.readFile(missing,'utf8')).replace('</head>',redirect+'</head>'));
// Publish the interactive magazine at /projeto/.
const presentation=path.resolve('../projeto');
const target=path.join(output,'projeto');
await fs.cp(presentation,target,{recursive:true});
// Independent special; preserve the existing presentation and portal entry.
await fs.cp(path.resolve('../retrospectiva'),path.join(output,'retrospectiva'),{recursive:true});
await fs.cp(path.resolve('../carbona'),path.join(output,'carbona'),{recursive:true});
// Until the editorial launch, use the brand presentation as the public entry.
// Keep the portal home and its existing articles available for review.
const portalHome=path.join(output,'index.html');
const newsHome=path.join(output,'noticias.html');
const siteUrl='https://filippeto.github.io/40iguais/';
await fs.rename(portalHome,newsHome);
for(const file of (await fs.readdir(output)).filter(f=>f.endsWith('.html'))){
  const filename=path.join(output,file);
  let html=await fs.readFile(filename,'utf8');
  html=html.replaceAll('href="index.html','href="noticias.html');
  if(file==='noticias.html')html=html.replaceAll(`content="${siteUrl}"`,`content="${siteUrl}noticias.html"`).replaceAll(`href="${siteUrl}"`,`href="${siteUrl}noticias.html"`);
  await fs.writeFile(filename,html);
}
await fs.writeFile(portalHome,`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#010101"><title>40iguais — Uma revista em jogo</title><meta name="description" content="40iguais: tênis, cultura e Brasil. Uma apresentação de marca em formato de revista interativa."><link rel="canonical" href="${siteUrl}projeto/"><meta http-equiv="refresh" content="0;url=projeto/"><style>html{background:#010101;color:#fffeee;font-family:Arial,sans-serif}body{min-height:90vh;display:grid;place-content:center;text-align:center}a{color:#f4ff1f}</style></head><body><h1>40iguais</h1><p><a href="projeto/">Abrir a apresentação do projeto →</a></p></body></html>`);
const sitemap=path.join(output,'sitemap.xml');
await fs.writeFile(sitemap,(await fs.readFile(sitemap,'utf8')).replace(`<loc>${siteUrl}</loc>`,`<loc>${siteUrl}projeto/</loc></url><url><loc>${siteUrl}noticias.html</loc></url><url><loc>${siteUrl}retrospectiva/</loc>`));
await fs.writeFile(path.join(output,'.nojekyll'),'');
console.log('Assembled portal, Studio and brand presentation.');

