'use client';
export type RecognitionState='ready'|'permission'|'listening'|'processing'|'result'|'error'|'unsupported';
type RecognitionResult={results:ArrayLike<ArrayLike<{transcript:string}>>};
interface Recognition{lang:string;interimResults:boolean;maxAlternatives:number;onstart:(()=>void)|null;onspeechend:(()=>void)|null;onresult:((event:RecognitionResult)=>void)|null;onerror:((event:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void;stop:()=>void;}
type Browser=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
export function recognitionConstructor(){if(typeof window==='undefined'||!window.isSecureContext)return undefined;const w=window as Browser;return w.SpeechRecognition??w.webkitSpeechRecognition;}
export interface SpeechProvider{supported:()=>boolean;listen:(onState:(s:RecognitionState,note?:string)=>void,onTranscript:(s:string)=>void)=>{cancel:()=>void,stop:()=>void}|undefined;}
export const browserSpeech:SpeechProvider={
 supported:()=>!!recognitionConstructor(),
 listen(state,transcript){const Ctor=recognitionConstructor();if(!Ctor){state('unsupported','Microphone practice is not available in this browser or connection.');return;}
 const r=new Ctor();let settled=false;r.lang='ko-KR';r.interimResults=false;r.maxAlternatives=1;
 r.onstart=()=>state('listening');r.onspeechend=()=>state('processing');
 r.onresult=e=>{settled=true;const value=e.results[0]?.[0]?.transcript?.trim();if(value){transcript(value);state('result');}else state('error','No speech was recognized. Please try again.');};
 r.onerror=e=>{settled=true;state('error',e.error==='not-allowed'||e.error==='service-not-allowed'?'Microphone permission was denied. Allow it in your browser or type your answer.':e.error==='no-speech'?'No speech was recognized. Please try again.':'Recognition was unavailable. Try again or type your answer.');};
 r.onend=()=>{if(!settled)state('error','No speech was recognized. Please try again.');};
 state('permission');try{r.start();}catch{settled=true;state('error','Could not open the microphone.');}
 return{cancel:()=>{settled=true;r.onstart=null;r.onspeechend=null;r.onresult=null;r.onerror=null;r.onend=null;try{r.abort();}catch{}},stop:()=>{if(!settled){state('processing');try{r.stop();}catch{settled=true;state('error','No speech was recognized.');}}}};
 }};
export function koreanVoices(){return typeof window!=='undefined'&&'speechSynthesis' in window?window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ko')):[];}
export function speak(ko:string,rate:number,voice?:string,onError?:(text:string)=>void):string{
 if(typeof window==='undefined'||!('speechSynthesis' in window))return 'Korean audio is not supported in this browser.';
 const voices=koreanVoices();const v=voices.find(x=>x.voiceURI===voice)??voices[0];if(!v)return 'No Korean voice is available yet. Check your device’s Korean speech voices and try again.';
 window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(ko);u.lang='ko-KR';u.voice=v;u.rate=rate;u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')onError?.('Korean audio could not play on this device.');};window.speechSynthesis.speak(u);return '';
}
