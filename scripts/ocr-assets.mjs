import {copyFile,mkdir,readdir} from 'node:fs/promises';
const local=(p)=>new URL(p,import.meta.url);
const dir=local('../public/ocr/');
await mkdir(dir,{recursive:true});
await copyFile(local('../node_modules/tesseract.js/dist/worker.min.js'),new URL('worker.min.js',dir));
const core=local('../node_modules/tesseract.js-core/');
for(const name of await readdir(core))if(/\.wasm(?:\.js)?$/.test(name))await copyFile(new URL(name,core),new URL(name,dir));
for(const lang of ['kor','eng']){
  const model=local('../node_modules/@tesseract.js-data/'+lang+'/');
  const possible=await readdir(model);
  const family=possible.includes('4.0.0_best_int')?'4.0.0_best_int':'4.0.0';
  await copyFile(new URL(family+'/'+lang+'.traineddata.gz',model),new URL(lang+'.traineddata.gz',dir));
}
