import {chromium} from '@playwright/test';
import sharp from 'sharp';
import fs from 'node:fs';
fs.mkdirSync('.shots/release/motion',{recursive:true});
const browser=await chromium.launch();
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.goto('http://127.0.0.1:4400');
 await page.waitForTimeout(1400);
 await page.evaluate(()=>{
   window.__motionStart=performance.now(); window.__motionSamples=[];
   const timer=setInterval(()=>{
     const el=document.querySelector('.route-curtain');
     window.__motionSamples.push({ms:Math.round(performance.now()-window.__motionStart),transform:el?getComputedStyle(el).transform:null,path:location.pathname});
     if(performance.now()-window.__motionStart>1800)clearInterval(timer);
   },16);
 });
 const start=Date.now();
 await page.getByRole('link',{name:'Docs',exact:true}).click();
 const tiles=[];
 for(let i=0;i<9;i++){
   if(i)await page.waitForTimeout(80);
   const ms=Date.now()-start;
   const buffer=await page.screenshot();
   fs.writeFileSync(`.shots/release/motion/frame-${i}.png`,buffer);
   const thumbnail=await sharp(buffer).resize(420,292,{fit:'contain'}).png().toBuffer();
   const label=Buffer.from(`<svg width="420" height="28"><rect width="420" height="28" fill="#252c36"/><text x="12" y="19" font-family="Arial" font-size="12" fill="white">Navigation after click · ${ms} ms</text></svg>`);
   tiles.push({input:label,left:(i%3)*420,top:Math.floor(i/3)*320},{input:thumbnail,left:(i%3)*420,top:Math.floor(i/3)*320+28});
 }
 await page.waitForTimeout(300);
 const samples=await page.evaluate(()=>window.__motionSamples);
 fs.writeFileSync('evidence/redesign/motion-timing.json',JSON.stringify({samples,finalURL:page.url()},null,2));
 await sharp({create:{width:1260,height:960,channels:4,background:'#08090b'}}).composite(tiles).png().toFile('evidence/redesign/motion-sequence.png');
 console.log({samples:samples.length,distinctTransforms:new Set(samples.map(s=>s.transform)).size,finalURL:page.url()});
}finally{await browser.close();}
