import { clean, type Item, type Progress } from './model';

const day=86_400_000;

// Misses first, then due cards, unseen material, and finally the earliest future reviews.
export function reviewCards(items:Item[],progress:Progress[],now:number) {
 const history=new Map(progress.map(p=>[p.itemId,p]));
 const ranked=items.map(item=>{
   const p=history.get(item.id);
   const priority=!p?2:p.due>now?3:p.run===0?0:1;
   return {item,priority,due:p?.due??0,shuffle:Math.random()};
 }).sort((a,b)=>a.priority-b.priority||a.due-b.due||a.shuffle-b.shuffle);
 const seen=new Set<string>();
 const cards:Item[]=[];
 for(const {item} of ranked){
   const key=clean(item.korean);
   if(seen.has(key))continue;
   seen.add(key);
   cards.push(item);
   if(cards.length===5)break;
 }
 return cards;
}

export function recordRecall(progress:Progress[],itemId:string,ok:boolean,now:number) {
 const prev=progress.find(p=>p.itemId===itemId);
 const level=ok?Math.min(4,(prev?.level??0)+1):0;
 const interval=[0,1,3,7,14][level]*day;
 const entry:Progress={itemId,level,interval,last:now,due:now+interval,run:ok?(prev?.run??0)+1:0,
   attempts:(prev?.attempts??0)+1,correct:(prev?.correct??0)+Number(ok)};
 return [...progress.filter(p=>p.itemId!==itemId),entry];
}
