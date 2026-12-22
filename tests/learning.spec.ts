import {expect,test} from '@playwright/test';
test('import, preview, confirm, study, persist, export and restore',async({page})=>{
 await page.goto('/notes/');
 await page.getByLabel('Lesson title').fill('My weekend');
 await page.getByLabel('Paste notes').fill('# Weekend\n## Sentences\n저는 향수를 만들어요.\nJeo-neun Hyang-su-reul Man-deu-reo-yo.\nI make a perfume.');
 await page.getByRole('button',{name:'Preview extraction'}).click();await expect(page.getByText('1 sentence',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Confirm import'}).first().click();await expect(page.getByRole('status')).toContainText('Saved 1 entries');
 await page.goto('/learn/');const chapter=page.locator('section').filter({has:page.getByRole('heading',{name:'Weekend',exact:true})});await chapter.getByRole('button',{name:'Start learning'}).click();await page.getByRole('button',{name:'Start session'}).click();await page.getByRole('button',{name:'Reveal answer'}).click();await expect(page.getByText('I make a perfume.')).toBeVisible();await page.getByRole('button',{name:'Good',exact:true}).click();await page.getByRole('button',{name:'Finish session'}).click();await expect(page.getByRole('heading',{name:'Session complete'})).toBeVisible();
 await page.goto('/progress/');await expect(page.locator('.stat').filter({hasText:'Total XP'}).getByText('10',{exact:true})).toBeVisible();await page.reload();await expect(page.locator('.stat').filter({hasText:'Total XP'}).getByText('10',{exact:true})).toBeVisible();
 await page.goto('/settings/');const result=page.waitForEvent('download');await page.getByRole('button',{name:'Export JSON backup'}).click();const downloaded=await result;const path=(await downloaded.path())!;await page.getByLabel('Preview backup restore').setInputFiles(path);await expect(page.getByText('Backup preview')).toBeVisible();await page.getByRole('button',{name:'Merge backup'}).click();await expect(page.getByText('Backup merged.')).toBeVisible();
});
test('sentence building, quiz, and honest speaking fallback',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:true});Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true});});
 await page.goto('/practice/');await page.getByLabel('Exercise mode').selectOption('Sentence builder');await page.getByRole('checkbox',{name:'Shuffle questions'}).uncheck();await page.getByRole('button',{name:'Start session'}).click();
 const first=await page.locator('.practice-prompt').textContent();expect(first).toBe('Nice to meet you.');await page.getByRole('button',{name:'만나서',exact:true}).click();await page.getByRole('button',{name:'반가워요.',exact:true}).click();await page.getByRole('button',{name:'Check answer'}).click();await expect(page.getByText('Correct',{exact:true})).toBeVisible();
 await page.goto('/practice/');await page.getByLabel('Exercise mode').selectOption('Korean → English');await page.getByRole('checkbox',{name:'Shuffle questions'}).uncheck();await page.getByRole('button',{name:'Start session'}).click();await page.getByRole('button',{name:'Hello.',exact:true}).click();await expect(page.getByText('Correct',{exact:true})).toBeVisible();
 await page.goto('/speaking/');await page.getByRole('checkbox',{name:'Shuffle questions'}).uncheck();await page.getByRole('button',{name:'Start session'}).click();await page.getByRole('button',{name:'Start microphone'}).click();await expect(page.getByText('Microphone practice is not available')).toBeVisible();await expect(page.getByText('Speech Match Score')).toHaveCount(0);await page.getByLabel('Or type your answer').fill('안녕하세요.');await page.getByRole('button',{name:'Check answer'}).click();await expect(page.getByText('Correct',{exact:true})).toBeVisible();
});
for(const scenario of ['denied','empty','match'])test('microphone '+scenario,async({page})=>{
 await page.addInitScript(s=>{
  class FakeRecognition{onstart?:()=>void;onerror?:(x:{error:string})=>void;onresult?:(x:{results:{transcript:string}[][]})=>void;onend?:()=>void;start(){this.onstart?.();setTimeout(()=>{if(s==='denied')this.onerror?.({error:'not-allowed'});else if(s==='match')this.onresult?.({results:[[{transcript:'안녕하세요'}]]});this.onend?.();},10);}abort(){}stop(){}}
  Object.defineProperty(window,'SpeechRecognition',{value:FakeRecognition,configurable:true});
 },scenario);
 await page.goto('/speaking/');await page.getByRole('checkbox',{name:'Shuffle questions'}).uncheck();await page.getByRole('button',{name:'Start session'}).click();await page.getByRole('button',{name:'Start microphone'}).click();
 if(scenario==='match')await expect(page.getByText(/Speech Match Score 100/)).toBeVisible();else await expect(page.getByText(scenario==='denied'?/permission was denied/:/No speech was recognized/)).toBeVisible();
});
