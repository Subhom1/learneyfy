'use client';
export const allowedImageTypes=['image/png','image/jpeg','image/webp','image/bmp','image/gif'];
export const maxImageBytes=12*1024*1024;
export async function readLessonImage(file:File,onProgress:(value:string)=>void,isCancelled:()=>boolean){
 if(!allowedImageTypes.includes(file.type)||file.size===0||file.size>maxImageBytes)throw new Error('Choose a PNG, JPEG, WebP, BMP or GIF under 12 MB.');
 const {createWorker}=await import('tesseract.js');
 const dir=location.origin+'/ocr';
 let rejectWorker:((reason:Error)=>void)|undefined;
 const failed=new Promise<never>((_,reject)=>{rejectWorker=reject;});
 const creating=createWorker(['kor','eng'],1,{workerPath:dir+'/worker.min.js',langPath:dir,corePath:dir,workerBlobURL:false,logger:message=>{
   if(!isCancelled())onProgress(message.status==='recognizing text'? `Reading the image… ${Math.round(message.progress*100)}%`:'Preparing Korean and English OCR…');
 },errorHandler:()=>rejectWorker?.(new Error('The image reader could not start or finish. Try another image, or paste text.'))});
 const worker=await Promise.race([creating,failed]);
 try{
  if(isCancelled())return '';
  const result=await Promise.race([worker.recognize(file),failed]);
  return result.data.text.normalize('NFC').trim();
 }finally{await worker.terminate();}
}
