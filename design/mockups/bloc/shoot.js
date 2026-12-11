const {chromium}=require("playwright");
const dir="/home/user/online-academy/design/mockups/atelier/";
(async()=>{
 const b=await chromium.launch();
 const jobs=[["index","light"],["course","light"],["dashboard","light"],["dashboard","dark"]];
 for(const [vw,vh,sfx] of [[1440,900,"desktop"],[390,844,"mobile"]]){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1});
  for(const [pg,th] of jobs){
   const page=await ctx.newPage();
   page.on("console",m=>{if(m.type()==="error")console.log("ERR",pg,m.text())});
   page.on("pageerror",e=>console.log("PAGEERR",pg,e.message));
   await page.addInitScript(t=>{localStorage.setItem("atelier-theme",t)},th);
   await page.goto("file://"+dir+pg+".html");
   await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(600);
   const ov=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
   if(ov>0)console.log("OVERFLOW",pg,sfx,ov);
   await page.screenshot({path:dir+"screens/"+pg+(th==="dark"?"-dark":"")+"-"+sfx+".png",fullPage:true});
   await page.close();
  }
  await ctx.close();
 }
 await b.close();
})();
