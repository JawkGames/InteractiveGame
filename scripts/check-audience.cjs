const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync('index.html','utf8'), build=fs.readFileSync('scripts/hazirla.js','utf8');
async function check(source,delta,mode,allow=true,paid=false){
 const log=[],els={},buttons=[];
 const c={capN:{registerPlugin(name){assert.equal(name,'AudienceGuard');return {async select(arg){assert.equal(arg.child,delta<19);log.push(['select'])}, async adultReady(){log.push(['adultReady'])}}}},getComputedStyle:e=>({display:e.style.display||'none'}),PLATFORM:'android',yerel:true,lsAl:()=> '1960',lsYaz:()=>assert.fail(),t:x=>x,
 $:id=>els[id]??={style:{},appendChild:b=>buttons.push(b),querySelectorAll:()=>[]},
 document:{createElement:()=>({classList:{add(){}},addEventListener(k,f){this.click=f}}),querySelector:()=>null,addEventListener(){}},
 MutationObserver:class{constructor(f){c.refresh=f}observe(){}},hub:{style:{display:'flex'}},durum:'menu',
 tumAcik:paid,bannerAcik:false,reklamHazir:false,setTimeout,clearTimeout,
 AdMob:new Proxy({},{get:(_,k)=>async arg=>{log.push([k,arg]);return {canRequestAds:allow,status:k==='requestConsentInfo'?'REQUIRED':'OBTAINED',isConsentFormAvailable:true}}})};
 const callbacks={};
 c.AdMob=new Proxy(c.AdMob,{get(target,key){
   if(key==='addListener')return async(name,fn)=>{callbacks[name]=fn;log.push([key,name]);return {remove(){}}};
   if(key==='showRewardVideoAd')return async()=>{log.push([key]);callbacks.onRewardedVideoAdReward();callbacks.onRewardedVideoAdDismissed()};
   return target[key];
 }});
 vm.createContext(c);
 vm.runInContext(source.slice(source.indexOf('const REKLAM_KIMLIK ='),source.indexOf('const URUN = "tum_oyunlar"')),c);
 vm.runInContext(source.slice(source.indexOf('// --- Reklam ---'),source.indexOf('// --- Satın alma')),c);
 const wait=c.yasSor();assert(vm.runInContext('yasAcik()',c));assert(c.$('yasTamam').disabled);assert.equal(c.androidYas(),null);
 assert.equal(c.minimumAge('2000'),null);assert.equal(c.minimumAge(3000),null);
 if(delta){buttons[delta-2].click(); c.$('yasTamam').onclick();await wait;assert.equal(c.androidYas(),delta-1)}
 await c.reklamBaslat();await c.gecisDene();
 if(delta<19)assert.equal(await c.odulluIzle(),false);
 const calls=()=>log.map(x=>x[0]).join(',');
 if(mode==='off')assert.equal(calls(),'');
 if(mode==='deny')assert.equal(calls(),'select,requestConsentInfo');
 if(mode==='child'){
 assert.equal(calls(),'select,requestConsentInfo,initialize,addListener,showBanner');
 log.shift();assert.equal(log[0][1].tagForUnderAgeOfConsent,true);
 assert.equal(log[1][1].tagForChildDirectedTreatment,true);assert.equal(log[1][1].maxAdContentRating,'General');
 assert.equal(log[3][1].adId,"ca-app-pub-7983529419004158/4131335473");assert.equal(log[3][1].npa,true);assert.equal(log[3][1].isTesting,false);
 c.altBosluk=()=>{};c.$('bilgiPanel').style.display='flex';c.refresh();assert.equal(log.at(-1)[0],'removeBanner');
 c.$('bilgiPanel').style.display='none';c.refresh();await new Promise(r=>setImmediate(r));assert.equal(log.at(-1)[0],'showBanner');
 c.hub.style.display='none';c.refresh();assert.equal(log.at(-1)[0],'removeBanner');
 }
 if(mode==='adult'){assert.equal(calls(),'select,requestConsentInfo,showConsentForm,adultReady,initialize,addListener,showBanner');
 assert.equal(log.at(-1)[1].adId,'ca-app-pub-7983529419004158/2652877474');
 assert.equal(await c.odulluIzle(),true);
 assert.equal(log.at(-2)[1].adId,'ca-app-pub-7983529419004158/8511708810');
 assert(!calls().includes('Interstitial'))}
 console.log('PASS','android',delta?delta-1:'unknown',mode,calls());
}
(async()=>{
 await check(html,0,'off');
 for(const d of [3,13,17,18]) await check(html,d,'child');
 await check(html,10,'deny',false);await check(html,10,'off',true,true);
 await check(html,19,'adult');
 await check(html,19,'off',true,true);
 const ctx={fs:{readFileSync:()=>'<manifest><uses-permission android:name="com.google.android.gms.permission.AD_ID" /><application></application></manifest>'},man:'x'};
 vm.runInNewContext(build.slice(build.indexOf('  let m = fs.readFileSync(man'),build.indexOf('  fs.writeFileSync(man, m)'))+';this.out=m',ctx);
 assert.equal(ctx.out.split('gms.permission.AD_ID').length,2);
 assert(ctx.out.includes('AdsSdkInitializer" tools:node="remove"'));
 assert(ctx.out.includes('DELAY_APP_MEASUREMENT_INIT'));
 console.log('PASS manifest generation');
})().catch(e=>{console.error(e);process.exitCode=1});
