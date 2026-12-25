const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, '../index.html')).href);
    assert.equal(await page.locator('#all').isDisabled(), true);
    const samples = await page.evaluate(() => ['#e23639','#23ab52','#2469eb'].map((color,i) => {
      const c = document.createElement('canvas');
      c.width=400; c.height=600;
      const ctx=c.getContext('2d');
      ctx.fillStyle=color; ctx.fillRect(0,0,400,600);
      ctx.fillStyle='#fff'; ctx.font='bold 70px sans-serif'; ctx.fillText(String(i+1),160,320);
      return c.toDataURL().split(',')[1];
    }));
    await page.locator('#upload').setInputFiles(samples.map((data,i)=>({name:'sample-'+(i+1)+'.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')})));
    await page.waitForFunction(()=>document.querySelectorAll('#photos img').length===3);
    for(let i=0;i<3;i++){
      const field=page.getByRole('textbox',{name:'Outfit for photo '+(i+1)});
      await field.fill('sample outfit');
      await field.press('Tab');
    }
    await page.locator('#density').selectOption('three');
    assert.equal(await page.locator('.slide').count(),1);
    assert.match(await page.locator('#summary').innerText(),/all 3 photos included/);
    const colors=await page.locator('.slide canvas').evaluate(c=>{
      const {data}=c.getContext('2d').getImageData(0,0,c.width,c.height);
      let red=0,green=0,blue=0;
      for(let i=0;i<data.length;i+=4){
        if(data[i]>180&&data[i+1]<90&&data[i+2]<90)red++;
        if(data[i]<85&&data[i+1]>140&&data[i+2]<110)green++;
        if(data[i]<100&&data[i+1]<145&&data[i+2]>180)blue++;
      }
      return [red,green,blue];
    });
    assert.ok(colors.every(n=>n>500),'All three input photos must be visibly rendered: '+colors);
    for(const [mode,height] of [['story',634],['post',446],['square',356]]){
      await page.locator('#'+mode).click();
      assert.equal(await page.locator('.slide canvas').evaluate(c=>c.height),height);
    }
    await page.locator('#post').click();
    await page.locator('.slide select').selectOption('editorial');
    await page.locator('#story').click();
    await page.locator('#post').click();
    assert.equal(await page.locator('.slide select').inputValue(),'editorial');
    const individualPromise=page.waitForEvent('download');
    await page.getByRole('button',{name:'Download HD'}).click();
    const individual=await individualPromise;
    const jpeg=await fs.readFile(await individual.path());
    assert.equal(jpeg.readUInt16BE(0),0xffd8);
    const zipPromise=page.waitForEvent('download');
    await page.locator('#all').click();
    const archive=await zipPromise;
    const zip=await fs.readFile(await archive.path());
    assert.equal(zip.readUInt32LE(0),0x04034b50);
    const len=zip.readUInt32LE(18),start=30+zip.readUInt16LE(26)+zip.readUInt16LE(28);
    assert.deepEqual(zip.subarray(start,start+len),jpeg,'ZIP and individual export must match');
    await page.locator('#style').selectOption('layer');
    const before=await page.locator('.slide canvas').evaluate(c=>c.toDataURL());
    await page.locator('#decor').uncheck();
    assert.notEqual(await page.locator('.slide canvas').evaluate(c=>c.toDataURL()),before);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Mobile page must not horizontally overflow');
    if(process.env.SCREENSHOT) await page.screenshot({path:process.env.SCREENSHOT,fullPage:true});
    await page.getByRole('button',{name:'Remove photo 3'}).click();
    assert.match(await page.locator('#summary').innerText(),/all 2 photos included/);
    await page.getByRole('button',{name:'Remove photo 2'}).click();
    await page.getByRole('button',{name:'Remove photo 1'}).click();
    assert.equal(await page.locator('#all').isDisabled(),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: upload, outfit labels, triple rendering, all image ratios, style persistence, matching JPEG/ZIP, decor, mobile sizing, removal, no page errors.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
