import {defaults,type Data,type Draft} from './model';
import {parseNotes} from './parser';
const labels=[
['Greetings and introductions','인사와 소개','👋'],['Family and relationships','가족과 관계','🏡'],['Food and Korean cuisine','한국 음식','🍚'],['Drinks, coffee and matcha','음료','🍵'],['Hobbies and interests','취미와 관심사','🎨'],['Cooking and making things','요리와 만들기','🥣'],['Transportation and travel','교통과 여행','🚆'],['Work and business','일과 직장','💼'],['Shopping and appearance','쇼핑과 외모','🛍️'],['Feelings and emotions','기분과 감정','🌿'],['Daily life and activities','일상생활','☀️'],['Days of the week and time','요일과 시간','🕒'],['Festivals and special occasions','축제와 기념일','🎊'],['Communication and phone calls','연락과 전화','☎️'],['Korean names and places','이름과 장소','📍'],['Important Korean verbs','중요한 동사','✍️'],['Korean grammar','한국어 문법','🧩'],['Korean question words','의문사','❔']];
export const starterText=`# Greetings and introductions
## Sentences
안녕하세요. — An-nyeong-ha-se-yo — Hello.
만나서 반가워요. — Man-na-seo ban-ga-wo-yo — Nice to meet you.
안녕히 가세요. — An-nyeong-hi ga-se-yo — Goodbye (to someone leaving).
안녕히 계세요. — An-nyeong-hi gye-se-yo — Goodbye (to someone staying).
저는 슈밤이에요. — Jeo-neun Shyu-ba-mi-e-yo — I am Subhom.
# Family and relationships
## Vocabulary
엄마 — Eom-ma — Mum
아빠 — A-ppa — Dad
남동생 — Nam-dong-saeng — Younger brother
여동생 — Yeo-dong-saeng — Younger sister
형 — Hyeong — Older brother (male speaker)
언니 — Eon-ni — Older sister (female speaker)
## Sentences
저는 남동생이 한 명 있어요. — Jeo-neun nam-dong-saeng-i han myeong i-sseo-yo — I have one younger brother.
저는 여동생이 한 명 있어요. — Jeo-neun yeo-dong-saeng-i han myeong i-sseo-yo — I have one younger sister.
# Hobbies and interests
## Vocabulary
취미 — Chwi-mi — Hobby
향수 — Hyang-su — Perfume
## Sentences
저는 향수를 만들어요. — Jeo-neun hyang-su-reul man-deu-reo-yo — I make perfume.
제 취미는 향수 만들기예요. — Je chwi-mi-neun hyang-su man-deul-gi-ye-yo — My hobby is making perfume.
# Drinks, coffee and matcha
## Vocabulary
커피 — Keo-pi — Coffee
말차 — Mal-cha — Matcha
물 — Mul — Water
우유 — U-yu — Milk
# Feelings and emotions
## Questions
오늘 기분이 어때요? — O-neul gi-bun-i eo-ttae-yo — How are you feeling today?
## Sentences
네, 오늘 기분이 정말 좋아요. — Ne, o-neul gi-bun-i jeong-mal jo-a-yo — Yes, I’m feeling great today.
그러면 오늘 기분이 어때요? — Geu-reo-myeon o-neul gi-bun-i eo-ttae-yo — Then, how are you feeling today?
아, 그래요? — A, geu-rae-yo — Oh, really?
# Daily life and activities
## Questions
오늘 뭐 했어요? — O-neul mwo hae-sseo-yo — What did you do today?
## Sentences
오늘 도서관에 갔어요. — O-neul do-seo-gwan-e ga-sseo-yo — I went to the library today.
저는 오늘 한국어를 공부해요. — Jeo-neun o-neul han-gu-geo-reul gong-bu-hae-yo — I’m studying Korean today.
`;
const rules:Draft[]=[
{type:'grammar',korean:'저는 커피를 마셔요.',english:'I drink coffee.',romanization:'Jeo-neun keo-pi-reul ma-syeo-yo',explanation:'커피 ends in a vowel sound, so use the object particle 를.',blank:'저는 커피___ 마셔요.',answer:'를',options:['을','를','은','가']},
{type:'grammar',korean:'책이 있어요.',english:'There is a book.',romanization:'Chaek-i i-sseo-yo',explanation:'책 ends in a consonant, so the subject particle is 이.',blank:'책___ 있어요.',answer:'이',options:['이','가','은','를']},
{type:'grammar',korean:'저는 학생이에요.',english:'I’m a student.',romanization:'Jeo-neun hak-saeng-i-e-yo',explanation:'학생 ends with a consonant, so the polite copula is 이에요.',blank:'저는 학생___.',answer:'이에요',options:['이에요','예요','을','에서']},
{type:'grammar',korean:'어제 커피를 마셨어요.',english:'I drank coffee yesterday.',romanization:'Eo-je keo-pi-reul ma-syeo-sseo-yo',explanation:'어제 means yesterday; 마셨어요 is the polite past form of 마시다.',blank:'어제 커피를 ___.',answer:'마셨어요',options:['마셔요','마셨어요','마실 거예요','마시다']},
{type:'grammar',korean:'친구와 가요.',english:'I go with a friend.',romanization:'Chin-gu-wa ga-yo',explanation:'친구 ends in a vowel. Use 와 to mean “with” in this exercise.',blank:'친구___ 가요.',answer:'와',options:['와','과','에서','를']},
{type:'grammar',korean:'저는 학생이에요.',english:'I’m a student (topic particle).',romanization:'Jeo-neun hak-saeng-i-e-yo',explanation:'저 ends in a vowel, so the topic marker is 는.',blank:'저___ 학생이에요.',answer:'는',options:['은','는','이','을']},
{type:'grammar',korean:'비빔밥을 좋아해요.',english:'I like bibimbap.',romanization:'Bi-bim-ba-beul jo-a-hae-yo',explanation:'좋아해요 is “like” in the polite present. The object takes 을 after the final consonant.',blank:'비빔밥___ 좋아해요.',answer:'을',options:['을','를','에','와']},
{type:'grammar',korean:'한국어를 읽을 수 있어요.',english:'I can read Korean.',romanization:'Han-gu-geo-reul il-geul ssu i-sseo-yo',explanation:'Verb stem 읽- ends in a consonant, so use -을 수 있어요 for ability.',blank:'한국어를 읽___ 있어요.',answer:'을 수',options:['을 수','ㄹ 수','어 봤','는 걸']},
{type:'grammar',korean:'비빔밥을 먹어 봤어요.',english:'I have tried bibimbap.',romanization:'Bi-bim-ba-beul meo-geo bwa-sseo-yo',explanation:'먹어 봤어요 expresses a past experience of trying something.',blank:'비빔밥을 먹어 ___.',answer:'봤어요',options:['봤어요','보세요','보고','봐요']},
{type:'grammar',korean:'학교에 가요.',english:'I go to school.',romanization:'Hak-gyo-e ga-yo',explanation:'에 marks the destination of going.',blank:'학교___ 가요.',answer:'에',options:['에','에서','를','와']},
].map(r=>({...r,type:'grammar',chapter:'Korean grammar',alternatives:[],excerpt:r.korean}));
export function starter():Data {
 const items=[...parseNotes(starterText).items,...rules].map((x,i)=>({...x,id:'sample-'+i,noteId:'starter',bookmarked:false}));
 return{version:1,items,chapters:labels.map(([title,ko,icon])=>({title,ko,icon})),lessons:labels.flatMap(([chapter],i)=>{const itemIds=items.filter(x=>x.chapter===chapter).map(x=>x.id);return itemIds.length?[{id:'sample-lesson-'+i,chapter,title:'First steps',date:'',noteId:'starter',itemIds}]:[];}),notes:[{id:'starter',title:'Starter curriculum (sample)',date:'',raw:starterText,warnings:[]}],settings:defaults,sessions:[],progress:[]};
}
