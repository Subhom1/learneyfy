import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {Haru} from '@/features/haru';
export const dynamicParams=false;
export function generateStaticParams(){return [[],['learn'],['practice'],['speaking'],['review'],['notes'],['progress'],['settings']].map(section=>({section}));}
export default async function Page({params}:{params:Promise<{section?:string[]}>}){const {section}=await params;let supplied='';if(process.env.NODE_ENV==='development'||process.env.HARU_INCLUDE_LOCAL_NOTES==='1'){try{supplied=await readFile(join(process.cwd(),'initial-korean-notes.txt'),'utf8');}catch{}}return <Haru key={section?.[0]??'home'} section={section?.[0]??'home'} supplied={supplied}/>;}
