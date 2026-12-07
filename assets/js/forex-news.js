(()=>{'use strict';
const $=s=>document.querySelector(s);
const sessions=[
{name:'سیدنی',zone:'Australia/Sydney',open:8,close:17},
{name:'توکیو',zone:'Asia/Tokyo',open:9,close:18},
{name:'لندن',zone:'Europe/London',open:8,close:17},
{name:'نیویورک',zone:'America/New_York',open:8,close:17}
];
const fmtTime=(date,zone,seconds=true)=>new Intl.DateTimeFormat('fa-IR',{timeZone:zone,hour:'2-digit',minute:'2-digit',...(seconds?{second:'2-digit'}:{}),hourCycle:'h23'}).format(date);
const parts=(date,zone)=>Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]));
function renderClocks(){
 const now=new Date(),localZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Local';
 $('#fxLocalClock').textContent=fmtTime(now,localZone,true);
 $('#fxLocalDate').textContent=new Intl.DateTimeFormat('fa-IR',{dateStyle:'full',timeZone:localZone}).format(now);
 $('#fxClockZone').textContent=localZone.replaceAll('_',' ');
 const host=$('#fxSessionGrid');if(!host)return;host.innerHTML='';
 sessions.forEach(s=>{
  const p=parts(now,s.zone),hour=Number(p.hour),minute=Number(p.minute),weekday=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),open=weekday>=1&&weekday<=5&&(hour>s.open||(hour===s.open&&minute>=0))&&hour<s.close;
  const card=document.createElement('div');card.className='fx-session-card'+(open?' is-open':'');
  const name=document.createElement('b');name.textContent=s.name;
  const time=document.createElement('strong');time.textContent=fmtTime(now,s.zone,true);
  const status=document.createElement('small');status.textContent=weekday===0||weekday===6?'تعطیل آخر هفته':open?'بازار باز است':'بازار بسته است';
  card.append(name,time,status);host.append(card);
 });
}
let feed=[],lastFetch=0,fetching=false;
const impactRank={High:0,Medium:1,high:0,medium:1};
function countdown(ms){if(ms<=0)return 'در حال انتشار / گذشته';let m=Math.floor(ms/60000),d=Math.floor(m/1440),h=Math.floor((m%1440)/60),r=m%60;if(d)return d+' روز و '+h+' ساعت دیگر';if(h)return h+' ساعت و '+r+' دقیقه دیگر';return r+' دقیقه دیگر'}
function renderFeed(){
 const el=$('#fxLiveNewsList');if(!el)return;el.innerHTML='';
 const now=Date.now(),items=feed.filter(e=>{const t=Date.parse(e.date||e.datetime||'');return Number.isFinite(t)&&t>=now-30*60000&&['high','medium'].includes(String(e.impact||'').toLowerCase())})
 .sort((a,b)=>(impactRank[a.impact]??9)-(impactRank[b.impact]??9)||Date.parse(a.date)-Date.parse(b.date)).slice(0,14);
 if(!items.length){el.innerHTML='<div class="fx-empty">در حال حاضر رویداد مهم آینده‌ای در فید موجود نیست. تقویم کامل را برای جزئیات بررسی کن.</div>';return}
 items.forEach(e=>{
  const when=new Date(e.date||e.datetime),high=String(e.impact).toLowerCase()==='high',row=document.createElement('div');row.className='fx-live-news-item';
  const time=document.createElement('div');time.className='fx-live-news-time';
  const clock=document.createElement('strong');clock.textContent=fmtTime(when,Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',false);
  const date=document.createElement('small');date.textContent=new Intl.DateTimeFormat('fa-IR',{month:'short',day:'numeric'}).format(when);time.append(clock,date);
  const copy=document.createElement('div');copy.className='fx-live-news-copy';
  const title=document.createElement('b');title.textContent=e.title||'رویداد اقتصادی';
  const meta=document.createElement('small');meta.textContent=(e.country||e.currency||'FX')+' · '+(e.forecast?'پیش‌بینی: '+e.forecast:'پیش‌بینی اعلام نشده')+(e.previous?' · قبلی: '+e.previous:'');
  copy.append(title,meta);
  const tag=document.createElement('span');tag.className='fx-live-news-tag '+(high?'high':'medium');tag.textContent=high?'تأثیر زیاد':'تأثیر متوسط';
  const left=document.createElement('div');left.className='fx-news-countdown';left.textContent=countdown(when.getTime()-now);
  row.append(time,copy,tag,left);el.append(row);
 });
}
async function loadFeed(force=false){
 const status=$('#fxNewsFeedStatus');if(fetching)return;
 if(!force&&Date.now()-lastFetch<10*60*1000){renderFeed();return}
 fetching=true;if(status)status.textContent='در حال بروزرسانی فید…';
 try{
  const response=await fetch('https://nfs.faireconomy.media/ff_calendar_thisweek.json',{cache:'no-store'});
  if(!response.ok)throw new Error('HTTP '+response.status);
  const data=await response.json();if(!Array.isArray(data))throw new Error('Invalid feed');
  feed=data;lastFetch=Date.now();if(status)status.textContent='فید زنده · '+data.length+' رویداد · آخرین دریافت '+fmtTime(new Date(),Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',false);
  renderFeed();
 }catch(error){
  if(status)status.textContent='اتصال به فید برقرار نشد؛ تقویم اصلی را باز کن.';
  if(!feed.length){const el=$('#fxLiveNewsList');if(el)el.innerHTML='<div class="fx-empty">فید خودکار در دسترس نیست. ممکن است منبع یا محدودیت شبکه مانع دریافت شده باشد؛ رویدادها را از تقویم Forex Factory بررسی کن.</div>'}
 }finally{fetching=false}
}
$('#fxNewsRefresh')?.addEventListener('click',()=>{if(Date.now()-lastFetch<5*60*1000){const s=$('#fxNewsFeedStatus');if(s)s.textContent='برای جلوگیری از محدودیت منبع، چند دقیقه بعد دوباره تلاش کن.';return}loadFeed(true)});
renderClocks();loadFeed();setInterval(renderClocks,1000);setInterval(renderFeed,30000);setInterval(()=>loadFeed(),10*60*1000);
})();