import {chromium} from '@playwright/test';
import fs from 'node:fs';
const dir=process.argv[2]||'.shots/pass3/home';
fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch();
try {
  for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
    const page=await browser.newPage({viewport:{width,height}});
    await page.goto('http://127.0.0.1:4400');
    await page.waitForTimeout(1400);
    await page.locator('.island-trigger').click();
    await page.waitForTimeout(700);
    await page.screenshot({path:`${dir}/${name}-island-open.png`});
    await page.keyboard.press('Escape');
    await page.getByRole('checkbox').check();
    if(width>650) await page.locator('.studio-glass').evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY+150));
    await page.getByRole('button',{name:'Run demo extraction'}).click();
    await page.getByRole('tabpanel').getByText('Arc desk light',{exact:false}).first().waitFor();
    await page.waitForTimeout(900);
    await page.screenshot({path:`${dir}/${name}-result-island.png`});
    await page.keyboard.press('Escape');
    await page.locator('.output-panel').evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-90));
    await page.waitForTimeout(600);
    await page.screenshot({path:`${dir}/${name}-extracted.png`});
    await page.getByRole('button',{name:'Get API code'}).click();
    await page.waitForTimeout(500);
    await page.screenshot({path:`${dir}/${name}-api.png`});
    await page.keyboard.press('Escape');
    await page.close();
  }
} finally {await browser.close();}
