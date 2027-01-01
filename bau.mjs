// Baut dist/ (npm run bau) und auf Wunsch das Windows-Programm (npm run paket)
// Builds dist/ (npm run bau) and, on request, the Windows app (npm run paket)
import {build} from 'esbuild';
import {cpSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(dirname(fileURLToPath(import.meta.url)));
mkdirSync('dist',{recursive:true});
await build({entryPoints:['src/app.js'],bundle:true,format:'iife',target:'chrome130',minifySyntax:true,minifyWhitespace:true,outfile:'dist/app.js',logLevel:'warning'});
for(const d of['index.html','stil.css'])cpSync('src/'+d,'dist/'+d);
if(process.argv.includes('--paket')){
  const {packager}=await import('@electron/packager');
  const ziel=await packager({dir:'.',out:'paket',platform:'win32',arch:'x64',asar:true,overwrite:true,icon:'icon.ico',
    ignore:[/^\/(src|bilder|paket|node_modules|\.git)($|\/)/,/^\/(bau\.mjs|package-lock\.json|icon\.ico|\.gitignore|\.gitattributes)$/,/^\/[^/]+\.md$/,/^\/LICENSE$/]});
  console.log('Fertig / done: '+ziel.join(', '))}
