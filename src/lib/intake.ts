import {clean,itemKey,type Draft} from './model';
import {parseNotes} from './parser';

const topics: Array<[string, RegExp]> = [
 ['Greetings and introductions', /안녕|반갑|뵙|소개|\b(?:hello|goodbye|nice to meet|introduc\w*)\b/i],
 ['Family and relationships', /가족|엄마|아빠|동생|누나|언니|\b(?:family|mum|mom|mother|dad|father|brother|sister|sibling)\b/i],
 ['Drinks, coffee and matcha', /말차|커피|음료|마시|우유|\b(?:matcha|coffee|tea|milk|drink|beverage)\b/i],
 ['Food and Korean cuisine', /김치|비빔밥|음식|먹어|\b(?:food|rice|eat|kimchi|bibimbap|ramen|meal)\b/i],
 ['Hobbies and interests', /취미|향수|\b(?:hobby|hobbies|perfume|painting)\b/i],
 ['Transportation and travel', /지하철|비행기|버스|여행|기차|\b(?:travel|subway|train|bus|flight)\b/i],
 ['Work and business', /회사|직장|\b(?:office|workplace|company|work)\b/i],
 ['Feelings and emotions', /기분|행복|슬퍼|\b(?:feeling|happy|sad|mood|upset)\b/i],
 ['Days of the week and time', /요일|시계|\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|time)\b/i],
];
const hangul=/[가-힣ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/u;
const latin=/[A-Za-z]/;
export function organizeNotes(raw:string,lessonTitle:string,chosenChapter=''){
 const fallback=lessonTitle.trim()||'Imported notes';
 const normalized=raw.normalize('NFC').replace(/^\s*\|+|\|+\s*$/gm,'').replace(/^\s*[-:|]{3,}\s*$/gm,'');
 const text=normalized.split(/\r?\n/).map(line=>{
   if(/^\s*[#>]/.test(line))return line;
   const candidate=line.match(/^(\s*(?:[-*•]\s+|\d+[.)]\s+)?)([가-힣ㄱ-ㅎㅏ-ㅣᄀ-ᇿ][^:＝=→]*?)\s*[:＝=→]\s*([A-Za-z].+)$/u);
   return candidate?`${candidate[1]}${candidate[2]} — ${candidate[3]}`:line;
 }).join('\n');
 const parsed=parseNotes(text,fallback);
 const items=parsed.items.map(item=>{
   const topic=topics.find(([,pattern])=>pattern.test(item.korean+' '+item.english))?.[0];
   return {...item,chapter:chosenChapter||(item.chapter===fallback?topic??fallback:item.chapter)};
 });
 const already=new Set(items.map(i=>clean(i.korean)));
 const needsMeaning=parsed.warnings.flatMap<Draft>(w=>{
   const excerpt=w.startsWith('Needs a translation: ')?w.slice('Needs a translation: '.length).trim():'';
   if(!excerpt||!hangul.test(excerpt)||latin.test(excerpt)||!/^[\p{Script=Hangul}\p{P}\s]+$/u.test(excerpt)||already.has(clean(excerpt)))return [];
   already.add(clean(excerpt));
   const chapter=chosenChapter||topics.find(([,p])=>p.test(excerpt))?.[0]||fallback;
   const type=excerpt.endsWith('?')?'question':/[.!]$/.test(excerpt)||excerpt.trim().split(/\s+/).length>2?'sentence':'vocabulary';
   return [{type,korean:excerpt,chapter,romanization:'',english:'',explanation:'',alternatives:[],excerpt}];
 });
 const keys=new Set<string>();
 const distinct=[...items,...needsMeaning].filter(i=>{const key=itemKey(i);if(keys.has(key))return false;keys.add(key);return true;});
 return {...parsed,items:distinct};
}
