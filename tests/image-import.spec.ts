import {expect,test} from '@playwright/test';

test('a pasted Korean screenshot becomes an editable lesson draft',async({page})=>{
 test.setTimeout(90000);
 await page.setContent('<section style="font:64px Arial, Apple SD Gothic Neo, sans-serif;background:#fff;color:#000;width:600px;padding:35px;line-height:1.55">기차 = Train<br>버스 = Bus</section>');
 const img=await page.locator('section').screenshot();
 await page.goto('/notes/');
 const field=page.getByLabel('Paste notes');
 await expect(field).toBeVisible();
 await field.evaluate((element,bytes)=>{
   const data=new DataTransfer();
   data.items.add(new File([new Uint8Array(bytes)],'class-screenshot.png',{type:'image/png'}));
   element.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data}));
 },Array.from(img));
 await expect(field).toHaveValue(/기차[\s\S]*Train/i,{timeout:60000});
 await expect(page.getByRole('heading',{name:'Review draft lessons'})).toBeVisible();
 await expect(page.getByLabel('Proposed lesson groups')).toContainText('Transportation and travel');
 await page.getByRole('button',{name:'Confirm import'}).first().click();
 await expect(page.getByRole('status')).toContainText('Saved');
});

test('pasting text organizes draft lessons immediately',async({page})=>{
 await page.goto('/notes/');
 const field=page.getByLabel('Paste notes');
 await expect(field).toBeVisible();
 await field.evaluate(element=>{
   const data=new DataTransfer();data.setData('text/plain','엄마 — Mother\n커피 — Coffee');
   element.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data}));
 });
 await expect(page.getByLabel('Proposed lesson groups')).toContainText('Family and relationships');
 await expect(page.getByLabel('Proposed lesson groups')).toContainText('Drinks, coffee and matcha');
});

test('uploading a picture uses the same draft review',async({page})=>{
 test.setTimeout(90000);
 await page.setContent('<section style="font:64px Arial, Apple SD Gothic Neo, sans-serif;background:#fff;color:#000;width:600px;padding:35px">커피 = Coffee</section>');
 const img=await page.locator('section').screenshot();
 await page.goto('/notes/');
 await page.getByLabel('Upload image or text').setInputFiles({name:'notes.png',mimeType:'image/png',buffer:img});
 await expect(page.getByLabel('Paste notes')).toHaveValue(/커피[\s\S]*Coffee/i,{timeout:60000});
 await expect(page.getByLabel('Proposed lesson groups')).toContainText('Drinks, coffee and matcha');
});
