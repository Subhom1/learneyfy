import {describe,expect,it} from 'vitest';
import {organizeNotes} from '@/lib/intake';
describe('lesson intake',()=>{
 it('figures out topics for copied text without headings',()=>{
  const drafts=organizeNotes('커피 — Coffee\n기차: Train\n엄마 → Mother','Pasted notes').items;
  expect(drafts.map(x=>[x.korean,x.english,x.chapter])).toEqual([['커피','Coffee','Drinks, coffee and matcha'],['기차','Train','Transportation and travel'],['엄마','Mother','Family and relationships']]);
 });
 it('keeps source headings and an explicit chapter destination',()=>{
  expect(organizeNotes('# Weekend notes\n기차 = Train','Untitled').items[0].chapter).toBe('Weekend notes');
  expect(organizeNotes('# Weekend notes\n기차 = Train','Untitled','Travel journal').items[0].chapter).toBe('Travel journal');
 });
 it('keeps untranslated Hangul for review without inventing meanings',()=>{
  const result=organizeNotes('오늘 기분이 어때요?','Pasted text');
  expect(result.items[0]).toMatchObject({korean:'오늘 기분이 어때요?',english:'',type:'question'});
  expect(result.warnings).not.toHaveLength(0);
 });
 it('reads a copied Markdown table',()=>{
  const result=organizeNotes('| Korean | English |\n| --- | --- |\n| 커피 | Coffee |','Web notes');
  expect(result.items).toMatchObject([{korean:'커피',english:'Coffee'}]);
 });
});
