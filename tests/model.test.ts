import 'fake-indexeddb/auto';
import {existsSync,readFileSync} from 'node:fs';
import {describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {createElement} from 'react';
import {Button} from '@/components/ui/button';
import {backupSchema,choices,clean,itemKey,matches,reviewQueue,scoreReview,shuffle,speechScore,streaks,xpFor} from '@/lib/model';
import {parseNotes} from '@/lib/parser';
import {starter} from '@/lib/starter';
import {finish,importNotes,mergeData,StudyDB} from '@/lib/storage';
describe('note ingestion',()=>{
 it('handles numbered bilingual headings, subsections, markdown, inline and multiline notes',()=>{
  const p=parseNotes('1. Greetings and Introductions (인사와 자기소개)\nVocabulary\n* 엄마 — Eom-ma — Mum\nSentences: Greetings\n1. 안녕하세요.\nAn-nyeong-ha-se-yo.\nHello.\n# Family\nQuestions\n엄마가 있어요?\nEom-ma-ga i-sseo-yo?\nDo you have a mother?');
  expect(p.items.map(i=>[i.type,i.english,i.chapter])).toEqual([['vocabulary','Mum','Greetings and Introductions'],['sentence','Hello.','Greetings and Introductions'],['question','Do you have a mother?','Family']]);
 });
 it('surfaces unrecognized lines, flags duplicates, preserves distinct meanings',()=>{
  const p=parseNotes('Vocabulary\n눈 — Nun — Eye\n눈 — Nun — Snow\n눈 — Noon — Eye\nNeeds review');
  expect(p.items).toHaveLength(2);expect(p.duplicates).toBe(1);expect(p.warnings).toHaveLength(1);
 });
 it.skipIf(!existsSync('initial-korean-notes.txt'))('parses the supplied tutor file with all 18 chapters',()=>{
  const p=parseNotes(readFileSync('initial-korean-notes.txt','utf8'),'Tutor notes');const chapters=new Set(p.items.map(x=>x.chapter));console.log({items:p.items.length,chapters:[...chapters],warnings:p.warnings.length,first:p.warnings.slice(0,8)});
  expect(p.items.length).toBeGreaterThan(220);expect(chapters.size).toBe(18);
  expect(p.items.some(x=>x.english==='I am Subhom.'&&x.korean==='저는 슈밤이에요.')).toBe(true);
  expect(p.items.some(x=>x.english==='I add blueberry syrup to my matcha.')).toBe(true);
 });
});
describe('recall and storage',()=>{
 const data=starter(),item=data.items[0];
 it('normalizes Korean Jamo, punctuation and spaces but preserves particles and endings',()=>{
  expect(clean(' 안녕하세요! '.normalize('NFD'))).toBe('안녕하세요');expect(matches('안녕 하세요',item)).toBe(true);expect(matches('안녕하세여',item)).toBe(false);expect(speechScore('오늘 기분 어때요','오늘 기분이 어때요')).toBeLessThan(100);expect(speechScore('','오늘')).toBe(0);
 });
 it('supports validated alternatives and produces distinct choices and shuffled tiles',()=>{
  expect(matches('안녕!',{...item,alternatives:['안녕']})).toBe(true);const opts=choices(item,data.items,'english');expect(opts).toContain(item.english);expect(new Set(opts).size).toBe(opts.length);expect(shuffle(['저는','향수를','만들어요'],()=>0)).toEqual(['향수를','만들어요','저는']);
 });
 it('advances mastery over separate days and schedules weak items earlier',()=>{
  const t=new Date(2026,0,1,13).valueOf(),d=86400000;const p=scoreReview(item.id,undefined,'Good',t);const retry=scoreReview(item.id,p,'Good',t+1000);expect(retry.level).toBe(p.level);const later=scoreReview(item.id,retry,'Good',t+d);expect(later.interval).toBe(3);const lapse=scoreReview(item.id,later,'Again',t+d);expect(lapse.due).toBeLessThan(later.due);expect(reviewQueue(data.items,[lapse],t+2*d,true)[0].id).toBe(item.id);
 });
 it('deduplicates across lessons and awards XP once per saved session',()=>{
  const d=importNotes(data,[item],'Recap','','',[]);expect(d.items).toHaveLength(data.items.length);expect(d.lessons.at(-1)?.itemIds).toEqual([item.id]);expect(itemKey(d.items[0])).toBe(itemKey(item));const s={id:'s',mode:'Writing' as const,at:1,seconds:4,answers:[{itemId:item.id,ok:true,xp:xpFor(true)}]};const first=finish(d,s,{});expect(finish(first,s,{}).sessions).toHaveLength(1);
 });
 it('validates versioned backups and deduplicates restored notes',async()=>{
  expect(backupSchema.safeParse({...data,version:3}).success).toBe(false);expect(mergeData(data,data).items).toHaveLength(data.items.length);const db=new StudyDB('haru-test');await db.state.put({id:'study',value:data});db.close();const re=new StudyDB('haru-test');expect((await re.state.get('study'))?.value.items).toHaveLength(data.items.length);await re.delete();
 });
 it('counts consecutive local study days',()=>{
  const one=+new Date(2026,1,4,14),two=+new Date(2026,1,5,14);const s={id:'x',mode:'Writing' as const,seconds:1,answers:[]};expect(streaks([{...s,at:one},{...s,id:'y',at:two}],two)).toEqual({current:2,longest:2});
 });
 it('renders a keyboard-focusable control and handles the click',()=>{const fn=vi.fn();render(createElement(Button,{onClick:fn},'Reveal answer'));fireEvent.click(screen.getByRole('button',{name:'Reveal answer'}));expect(fn).toHaveBeenCalledOnce();cleanup();});
});
