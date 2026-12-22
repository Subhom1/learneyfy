'use client';
import Dexie,{type Table} from 'dexie';
import {create} from 'zustand';
import {backupSchema,itemKey,scoreReview,type Data,type Draft,type Rating,type Answer} from './model';
import {starter} from './starter';
export class StudyDB extends Dexie {
 state!:Table<{id:'study',value:Data},'study'>;
 constructor(name='haru-korean'){super(name);this.version(1).stores({state:'id'});}
}
const db=new StudyDB();
export const uid=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)+Date.now();
interface Store{data:Data;ready:boolean;error:string;load:()=>Promise<void>;save:(updater:(previous:Data)=>Data)=>Promise<boolean>;}
let queue:Promise<unknown>=Promise.resolve();
export const useStudy=create<Store>((set,get)=>({data:starter(),ready:false,error:'',
 async load(){if(get().ready)return; try{await db.transaction('rw',db.state,async()=>{const row=await db.state.get('study');if(row)set({data:backupSchema.parse(row.value)});else await db.state.put({id:'study',value:get().data});});set({ready:true});}catch{set({ready:true,error:'Local storage could not open. Changes will not be saved in this browser.'});}},
 async save(updater){const task=queue.then(async()=>{try{let next:Data|undefined;await db.transaction('rw',db.state,async()=>{const prev=await db.state.get('study');next=backupSchema.parse(updater(prev?.value??get().data));await db.state.put({id:'study',value:next});});if(next)set({data:next,error:''});return true;}catch{set({error:'That change was not saved. Check local storage access and try again.'});return false;}});queue=task;return task;}
}));
export function importNotes(data:Data,drafts:Draft[],title:string,date:string,raw:string,warnings:string[]):Data{
 const noteId=uid(),items=[...data.items],chapters=[...data.chapters],lessons=[...data.lessons],keys=new Map(items.map(i=>[itemKey(i),i.id]));
 const byChapter=new Map<string,Set<string>>();
 const equivalent=(title:string)=>{const a=title.trim().toLowerCase();const alias:Record<string,string>={'shopping, clothes and appearance':'shopping and appearance','feelings, emotions and personality':'feelings and emotions','common korean question words':'korean question words'};const match=alias[a]??a;return chapters.find(c=>c.title.toLowerCase()===match)?.title??title;};
 for(const original of drafts){const d={...original,chapter:equivalent(original.chapter)};let id=keys.get(itemKey(d));if(!id){id=uid();items.push({...d,id,noteId,bookmarked:false});keys.set(itemKey(d),id);}
 if(!chapters.some(c=>c.title===d.chapter))chapters.push({title:d.chapter,ko:'',icon:'📖'});
 if(!byChapter.has(d.chapter))byChapter.set(d.chapter,new Set());byChapter.get(d.chapter)?.add(id);}
 for(const [chapter,ids] of byChapter){const all=[...ids];for(let i=0;i<all.length;i+=8)lessons.push({id:uid(),chapter,title:all.length>8?`${title} · ${i/8+1}`:title,date,noteId,itemIds:all.slice(i,i+8)});}
 return{...data,items,chapters,lessons,notes:[...data.notes,{id:noteId,title,date,raw,warnings}]};
}
export function finish(data:Data,session:Data['sessions'][number],ratings:Record<string,Rating>):Data{
 if(data.sessions.some(s=>s.id===session.id))return data;
 const next=new Map(data.progress.map(p=>[p.itemId,p]));
 for(const a of session.answers)next.set(a.itemId,scoreReview(a.itemId,next.get(a.itemId),ratings[a.itemId]??(a.ok?'Good':'Again'),session.at));
 return{...data,progress:[...next.values()],sessions:[...data.sessions,session]};
}
export function removeItems(d:Data,ids:string[]){const chosen=new Set(ids);return{...d,items:d.items.filter(x=>!chosen.has(x.id)),progress:d.progress.filter(x=>!chosen.has(x.itemId)),lessons:d.lessons.map(l=>({...l,itemIds:l.itemIds.filter(id=>!chosen.has(id))}))};}
export function mergeData(base:Data,incoming:Data):Data{
 const keys=new Map(base.items.map(i=>[itemKey(i),i.id]));const itemIds=new Map<string,string>();const noteIds=new Map<string,string>();const notes=[...base.notes],items=[...base.items],lessons=[...base.lessons],chapters=[...base.chapters],sessions=[...base.sessions];
 for(const n of incoming.notes){const same=notes.find(x=>x.raw===n.raw&&x.title===n.title&&x.date===n.date);const id=same?.id??(notes.some(x=>x.id===n.id)?uid():n.id);noteIds.set(n.id,id);if(!same)notes.push({...n,id});}
 for(const i of incoming.items){const existing=keys.get(itemKey(i));const id=existing??(items.some(x=>x.id===i.id)?uid():i.id);itemIds.set(i.id,id);if(!existing){items.push({...i,id,noteId:noteIds.get(i.noteId)??i.noteId});keys.set(itemKey(i),id);}}
 for(const c of incoming.chapters)if(!chapters.some(x=>x.title===c.title))chapters.push(c);
 for(const l of incoming.lessons){const noteId=noteIds.get(l.noteId)??l.noteId;const assigned=l.itemIds.flatMap(i=>itemIds.get(i)??[]);if(assigned.length&&!lessons.some(x=>x.noteId===noteId&&x.title===l.title&&x.chapter===l.chapter&&x.itemIds.join()===assigned.join()))lessons.push({...l,id:uid(),noteId,itemIds:assigned});}
 const records=new Map(base.progress.map(x=>[x.itemId,x]));
 for(const p of incoming.progress){const id=itemIds.get(p.itemId);if(id&&(!records.has(id)||records.get(id)!.last<p.last))records.set(id,{...p,itemId:id});}
 for(const s of incoming.sessions)if(!sessions.some(x=>x.id===s.id))sessions.push({...s,answers:s.answers.flatMap(a=>itemIds.has(a.itemId)?[{...a,itemId:itemIds.get(a.itemId)!}]:[])});
 return{...base,items,notes,chapters,lessons,sessions,progress:[...records.values()]};
}
export function download(name:string,content:string,mime='text/plain'){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
export function createAnswer(itemId:string,ok:boolean,xp:number,mode:Answer['mode'],score?:number):Answer{return{itemId,ok,xp,score,mode};}
