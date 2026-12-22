'use client';
import {useEffect,useRef,useState,type ChangeEvent,type ClipboardEvent,type DragEvent} from 'react';
import {Archive,CloudUpload,FileText,Plus,Trash2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {organizeNotes} from '@/lib/intake';
import {allowedImageTypes,maxImageBytes,readLessonImage} from '@/lib/ocr';
import {draftSchema,itemKey,kinds,type Data,type Draft} from '@/lib/model';
import {importNotes,uid,useStudy} from '@/lib/storage';
export function Notes({data,supplied}:{data:Data;supplied:string}){
 const save=useStudy(s=>s.save);const [raw,setRaw]=useState(''),[title,setTitle]=useState(''),[date,setDate]=useState(''),[chapter,setChapter]=useState(''),[drafts,setDrafts]=useState<Draft[]>([]),[info,setInfo]=useState<ReturnType<typeof organizeNotes>|null>(null),[status,setStatus]=useState(''),[reading,setReading]=useState(false),[stale,setStale]=useState(false),[busyMessage,setBusyMessage]=useState('');
 const request=useRef(0);
 useEffect(()=>()=>{request.current++;},[]);
 const preview=(text=raw,name=title)=>{if(!text.trim()){setStatus('Paste notes or choose a file first.');return;}const r=organizeNotes(text,name,chapter);setDrafts(r.items);setInfo(r);setStale(false);setStatus(r.items.length?'':'No Korean study entries were found. Edit the text and retry, or save it as a reference.');return r;};
 const OCR=async(file:File)=>{
   if(!allowedImageTypes.includes(file.type)||file.size===0||file.size>maxImageBytes){setStatus('Choose a PNG, JPEG, WebP, BMP or GIF under 12 MB.');return;}
   const id=++request.current;const cancelled=()=>request.current!==id;
   setReading(true);setBusyMessage('Preparing Korean and English OCR…');setStatus('');
   try{
    const recognized=await readLessonImage(file,setBusyMessage,cancelled);if(cancelled())return;
    if(!recognized){setStatus('No readable text was found. Try a sharper crop or paste text.');return;}
    const name=title.trim()||'Screenshot notes';const combined=[raw.trim(),recognized].filter(Boolean).join('\n\n');
    setRaw(combined);setTitle(name);const result=preview(combined,name);
    if(result?.items.length)setStatus('Draft lessons created from the screenshot. Check the recognized Korean and English before saving.');
   }catch(error){if(!cancelled())setStatus(error instanceof Error?error.message:'Could not read the image.');}
   finally{if(!cancelled()){setReading(false);setBusyMessage('');}}
 };
 const ingest=async(f:File)=>{
  if(f.type.startsWith('image/')){await OCR(f);return;}
  if(f.size>2_000_000||!/\.(txt|md|markdown)$/i.test(f.name)){setStatus('Choose an image, TXT or Markdown file.');return;}
  try{const t=await f.text();const n=title||f.name.replace(/\.[^.]+$/,'');const combined=[raw.trim(),t].filter(Boolean).join('\n\n');setRaw(combined);setTitle(n);preview(combined,n);}catch{setStatus('Could not read that file.');}
 };
 const upload=(e:ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];if(f&&!reading)void ingest(f);e.target.value='';};
 const paste=(e:ClipboardEvent<HTMLTextAreaElement>)=>{
   const image=[...e.clipboardData.items].find(i=>i.kind==='file'&&i.type.startsWith('image/'))?.getAsFile();
   if(image){e.preventDefault();if(!reading)void OCR(image);return;}
   const text=e.clipboardData.getData('text/plain');if(!text)return;
   e.preventDefault();const node=e.currentTarget;const combined=raw.slice(0,node.selectionStart)+text+raw.slice(node.selectionEnd);const name=title.trim()||'Pasted notes';setRaw(combined);setTitle(name);preview(combined,name);
 };
 const drop=(e:DragEvent<HTMLElement>)=>{const f=e.dataTransfer.files[0];if(!f)return;e.preventDefault();if(!reading)void ingest(f);};
 const existing=new Set(data.items.map(itemKey));const seen=new Set<string>();const dupes=drafts.filter(x=>{const k=itemKey(x);const duplicate=existing.has(k)||seen.has(k);seen.add(k);return duplicate;}).length;
 const update=(index:number,patch:Partial<Draft>)=>setDrafts(prev=>prev.map((d,i)=>i===index?{...d,...patch}:d));
 const confirm=async()=>{if(stale){setStatus('Preview the updated text before saving.');return;}if(!title.trim()||!drafts.length){setStatus('Enter a lesson title and add at least one entry.');return;}const verified=draftSchema.array().safeParse(drafts);if(!verified.success){setStatus('Each entry needs a chapter, Korean text and an English meaning.');return;}const ok=await save(d=>importNotes(d,verified.data,title.trim(),date,raw,info?.warnings??[]));if(ok){setStatus(`Saved ${drafts.length} entries to ${new Set(drafts.map(x=>x.chapter)).size} chapter(s). Existing matches share progress.`);setInfo(null);setDrafts([]);setRaw('');setTitle('');}};
 const lessonGroups=Object.entries(drafts.reduce<Record<string,number>>((acc,d)=>{acc[d.chapter]=(acc[d.chapter]??0)+1;return acc;},{}));
 const saveReference=async()=>{if(!raw.trim())return;const ok=await save(d=>({...d,notes:[...d.notes,{id:uid(),title:title.trim()||'Imported reference',date,raw,warnings:info?.warnings??[]}]}));if(ok){setRaw('');setTitle('');setInfo(null);setDrafts([]);setStatus('Saved the original material as a reference. No study entries were added.');}};
 return <><header className="page-title"><span className="eyebrow">YOUR CURRICULUM</span><h1>My notes</h1><p>Paste text or a screenshot from wherever you learn. Haru organizes it into draft lessons.</p></header>
 <section className="panel stack" onDragOver={e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();}} onDrop={drop}><div className="inline spread"><h2><FileText size={22}/> Import learning material</h2>{supplied&&!reading&&!data.notes.some(n=>n.raw===supplied)&&<Button onClick={()=>{setRaw(supplied);setTitle('Lessons with Gilhyun');preview(supplied,'Lessons with Gilhyun');}}>Preview supplied curriculum</Button>}</div>
 <div className="form-grid"><label>Lesson title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Hobbies and interests"/></label><label>Lesson date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label>Chapter destination<select value={chapter} onChange={e=>{setChapter(e.target.value);if(info)setStale(true);}}><option value="">Detect from headings</option>{data.chapters.map(c=><option key={c.title}>{c.title}</option>)}</select></label></div>
 <label>Paste notes<textarea rows={8} value={raw} disabled={reading} onPaste={paste} onChange={e=>{setRaw(e.target.value);if(info)setStale(true);}} placeholder={'엄마 — Eom-ma — Mum\n\n저는 향수를 만들어요.\nJeo-neun Hyang-su-reul Man-deu-reo-yo.\nI make perfume.'}/></label>
 <p className="muted">Paste text or a screenshot above, or drop an image or text file here. Images are read on your device and are not uploaded.</p><div className="inline wrap"><Button variant="primary" onClick={()=>preview()} disabled={reading}>Preview extraction</Button><label className="button ghost file-button"><CloudUpload size={18}/> Upload image or text<input type="file" accept="image/png,image/jpeg,image/webp,image/bmp,image/gif,.txt,.md,.markdown,text/plain,text/markdown" onChange={upload} disabled={reading}/></label>{raw.trim()&&!reading&&<Button variant="quiet" onClick={saveReference}>Save as reference only</Button>}</div>
 <div role="status">{busyMessage||status}</div></section>
 {info&&<section className="panel stack"><div className="inline spread"><h2>Review draft lessons</h2><Button variant="primary" disabled={stale||reading||!drafts.length} onClick={confirm}>Confirm import</Button></div>
 <div className="inline wrap chips">{kinds.map(k=><span key={k}>{drafts.filter(x=>x.type===k).length} {k}</span>)}<span>{new Set(drafts.map(x=>x.chapter)).size} chapters</span><span>{dupes+info.duplicates} duplicates</span><span>{info.warnings.length} unparsed lines</span></div>
 {stale&&<p className="notice">The source changed. Preview it again before saving.</p>}
 {lessonGroups.length>0&&<ul className="chips inline wrap" aria-label="Proposed lesson groups">{lessonGroups.map(([name,count])=><li key={name}><span>{name} · {Math.ceil(count/8)} {count>8?'lessons':'lesson'}</span></li>)}</ul>}
 {info.warnings.length>0&&<details><summary>Review source lines and parsing warnings</summary><ul className="scroll-warnings">{info.warnings.map((w,i)=><li key={i}>{w}</li>)}</ul></details>}
 <div className="extract-list">{drafts.map((d,i)=><details key={i} open={drafts.length<8||!d.english}><summary><span lang="ko">{d.korean}</span> · {d.english||'Add an English meaning'} <span className="muted"> · {d.chapter}</span></summary>
 <div className="form-grid compact"><label>Korean<input lang="ko" value={d.korean} onChange={e=>update(i,{korean:e.target.value})}/></label><label>Romanization<input value={d.romanization} onChange={e=>update(i,{romanization:e.target.value})}/></label><label>English<input value={d.english} onChange={e=>update(i,{english:e.target.value})}/></label><label>Chapter<input value={d.chapter} onChange={e=>update(i,{chapter:e.target.value})}/></label><label>Type<select value={d.type} onChange={e=>update(i,{type:e.target.value as Draft['type']})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Explanation<input value={d.explanation} onChange={e=>update(i,{explanation:e.target.value})}/></label><label>Accepted Korean alternatives (separate with |)<input defaultValue={d.alternatives.join(' | ')} onBlur={e=>update(i,{alternatives:e.target.value.split('|').map(x=>x.trim()).filter(Boolean)})}/></label><Button aria-label="Remove extracted entry" variant="danger" onClick={()=>setDrafts(prev=>prev.filter((_,index)=>index!==i))}><Trash2 size={16}/> Remove</Button></div></details>)}</div>
 <div className="inline wrap"><Button onClick={()=>setDrafts(prev=>[...prev,{type:'sentence',chapter:chapter||title||'Imported notes',korean:'',english:'',romanization:'',alternatives:[],explanation:'',excerpt:''}])}><Plus size={16}/> Add an entry</Button><Button variant="primary" disabled={stale||reading||!drafts.length} onClick={confirm}>Confirm import</Button></div></section>}
 <section className="panel stack"><h2><Archive size={20}/> Original notes</h2>{data.notes.map(n=><details key={n.id}><summary>{n.title}{n.date?' · '+n.date:''}</summary><pre className="raw">{n.raw}</pre></details>)}</section></>;
}
