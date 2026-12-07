(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const A=[
['BTCUSDT','BTC','Bitcoin','Bitcoin','Bitcoin & Store of Value'],['ETHUSDT','ETH','Ethereum','Ethereum','Layer 1'],['SOLUSDT','SOL','Solana','Solana','Layer 1'],['BNBUSDT','BNB','BNB','BNB Chain','Layer 1'],['XRPUSDT','XRP','XRP','XRP Ledger','Payments'],['DOGEUSDT','DOGE','Dogecoin','Dogecoin','Meme'],['ADAUSDT','ADA','Cardano','Cardano','Layer 1'],['AVAXUSDT','AVAX','Avalanche','Avalanche','Layer 1'],['LINKUSDT','LINK','Chainlink','Ethereum','Infrastructure'],['DOTUSDT','DOT','Polkadot','Polkadot','Layer 1'],['TRXUSDT','TRX','TRON','TRON','Payments'],['TONUSDT','TON','Toncoin','TON','Layer 1'],['LTCUSDT','LTC','Litecoin','Litecoin','Payments'],['SUIUSDT','SUI','Sui','Sui','Layer 1'],['BCHUSDT','BCH','Bitcoin Cash','Bitcoin Cash','Payments'],['PEPEUSDT','PEPE','Pepe','Ethereum','Meme'],['SHIBUSDT','SHIB','Shiba Inu','Ethereum','Meme'],['UNIUSDT','UNI','Uniswap','Ethereum','DeFi'],['AAVEUSDT','AAVE','Aave','Ethereum','DeFi'],['MKRUSDT','MKR','Maker','Ethereum','DeFi'],['ARBUSDT','ARB','Arbitrum','Arbitrum','Layer 2'],['OPUSDT','OP','Optimism','Optimism','Layer 2'],['NEARUSDT','NEAR','NEAR Protocol','NEAR','Layer 1'],['FETUSDT','FET','Artificial Superintelligence','Ethereum','AI'],['RNDRUSDT','RENDER','Render','Ethereum','AI'],['GALAUSDT','GALA','Gala','Ethereum','Gaming'],['SANDUSDT','SAND','The Sandbox','Ethereum','Gaming'],['PAXGUSDT','PAXG','PAX Gold','Ethereum','RWA & Gold'],['ONDOUSDT','ONDO','Ondo','Ethereum','RWA & Gold'],['INJUSDT','INJ','Injective','Injective','DeFi']];
const IDS='bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,avalanche-2,chainlink,polkadot,tron,the-open-network,litecoin,bitcoin-cash,pepe,shiba-inu,uniswap,aave,maker,arbitrum,optimism,near,fetch-ai,render-token,gala,the-sandbox,pax-gold,ondo-finance,injective-protocol';
let tf='4h',mode='simple',metric='volume',group='category',direction='all',selected='',data=[],caps={},coinImages={},busy=false;
const money=n=>{let v=Math.abs(n||0);return(n<0?'−':'+')+(v>=1e9?'$'+(v/1e9).toFixed(2)+'B':v>=1e6?'$'+(v/1e6).toFixed(2)+'M':v>=1e3?'$'+(v/1e3).toFixed(1)+'K':'$'+v.toFixed(0))},fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const req=u=>{if(!window.TAIZOMarketProxy)throw Error('Proxy missing');return window.TAIZOMarketProxy.get(u)};
async function load(){if(busy)return;busy=true;$('#flowStatus').textContent='در حال دریافت داده…';$('#flowMap').innerHTML='<div class="crypto-empty">در حال دریافت داده زنده…</div>';try{
const res=await Promise.allSettled(A.map(async a=>{const rows=await req('https://api.binance.com/api/v3/klines?symbol='+a[0]+'&interval='+tf+'&limit=100');if(!rows?.length)throw Error('No candles');let total=0,buy=0;rows.forEach(k=>{total+=+k[7]||0;buy+=+k[11]||0});const sell=Math.max(0,total-buy),open=+rows[0][1],close=+rows.at(-1)[4];return{symbol:a[0],ticker:a[1],name:a[2],network:a[3],category:a[4],buy,sell,volume:total,momentum:open?(close-open)/open*100:0}}));
data=res.filter(x=>x.status==='fulfilled').map(x=>x.value);try{const cs=await req('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids='+IDS);cs.forEach(x=>{caps[x.symbol.toUpperCase()]=+x.market_cap||0;coinImages[x.symbol.toUpperCase()]=x.image||''})}catch(e){}if(!data.length)throw Error('No data');render();$('#flowStatus').textContent=data.length+' / '+A.length+' دارایی';$('#flowUpdated').textContent='آخرین بروزرسانی '+new Date().toLocaleTimeString('fa-IR');
}catch(e){$('#flowStatus').textContent='دریافت ناموفق';$('#flowMap').innerHTML='<div class="crypto-empty">داده جریان دریافت نشد؛ اتصال بازار را بررسی کن.</div>'}finally{busy=false}}
function agg(name,items){let g={name,items,buy:0,sell:0,volume:0,cap:0,momentum:0};items.forEach(d=>{g.buy+=d.buy;g.sell+=d.sell;g.volume+=d.volume;g.cap+=caps[d.ticker]||0;g.momentum+=d.momentum});g.net=g.buy-g.sell;return g}
function groups(){let m=new Map();data.forEach(d=>{let k=mode==='simple'?d.ticker:(group==='category'?d.category:d.network);if(!m.has(k))m.set(k,[]);m.get(k).push(d)});return[...m].map(([k,v])=>agg(k,v)).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net))}
function render(){if(!data.length)return;let buy=data.reduce((s,d)=>s+d.buy,0),sell=data.reduce((s,d)=>s+d.sell,0),sum=buy+sell;$('#flowIn').textContent=money(buy);$('#flowOut').textContent=money(-sell);$('#flowNet').textContent=money(buy-sell);$('#flowNet').style.color=buy>=sell?'#5ddd9b':'#ef7189';$('#flowInMeta').textContent='خرید تهاجمی · '+data.length+' کوین';$('#flowOutMeta').textContent='فروش تهاجمی · '+data.length+' کوین';$('#flowBuyPressure').textContent=sum?fmt(buy/sum*100)+'%':'—';$('#flowSellPressure').textContent=sum?fmt(sell/sum*100)+'%':'—';$('#flowAssetCount').textContent=data.length;$('#flowIntervalLabel').textContent=tf;$$('[data-flow-direction]').forEach(x=>x.classList.toggle('active',x.dataset.flowDirection===direction));
let gs=groups(),view=gs;if(mode==='advanced'&&selected){let g=gs.find(x=>x.name===selected);view=g?g.items.map(d=>agg(d.ticker,[d])):gs}if(direction==='in')view=view.filter(x=>x.buy>0);if(direction==='out')view=view.filter(x=>x.sell>0);
$('#flowMapTitle').textContent=mode==='simple'?'جریان ورودی و خروجی کوین‌ها':selected?selected+' · ورود و خروج کوین‌ها':(group==='category'?'جریان دسته‌بندی‌ها':'جریان بلاکچین‌ها');$('#flowDetailTitle').textContent=selected?selected+' · کوین‌های دسته':mode==='simple'?'برترین کوین‌ها':'برترین دسته‌ها';$('#flowDetailSubtitle').textContent=direction==='in'?'فقط دارایی‌های دارای ورود':direction==='out'?'فقط دارایی‌های دارای خروج':'تفکیک ورود، خروج و خالص جریان';picker(gs);const viewBuy=view.reduce((s,x)=>s+x.buy,0),viewSell=view.reduce((s,x)=>s+x.sell,0);draw(view,viewBuy,viewSell);details(view)}
function picker(gs){let host=$('#flowCategoryPicker');host.innerHTML='';host.style.display=mode==='advanced'?'flex':'none';if(mode!=='advanced')return;let all=document.createElement('button');all.textContent='همه دسته‌ها';all.className=!selected?'active':'';all.onclick=()=>{selected='';render()};host.append(all);gs.forEach(g=>{let x=document.createElement('button');x.textContent=g.name+' · '+g.items.length;x.className=selected===g.name?'active':'';x.onclick=()=>{selected=selected===g.name?'':g.name;direction='all';render()};host.append(x)})}
function draw(items,buy,sell){
 const host=$('#flowMap');host.innerHTML='';
 const outs=items.filter(x=>x.sell>0).sort((a,b)=>b.sell-a.sell).slice(0,10);
 const ins=items.filter(x=>x.buy>0).sort((a,b)=>b.buy-a.buy).slice(0,10);
 const visual=document.createElement('div');visual.className='flow-visual';
 function makeColumn(title,subtitle,list,side){
  const col=document.createElement('section');col.className='flow-side '+side;
  const head=document.createElement('header');head.className='flow-side-head';
  const dot=document.createElement('i');dot.className='flow-side-dot';
  const labels=document.createElement('div'),h=document.createElement('b'),p=document.createElement('small');
  h.textContent=title;p.textContent=subtitle;labels.append(h,p);head.append(dot,labels);
  const total=document.createElement('strong');total.textContent=money(side==='flow-in'?buy:-sell);head.append(total);col.append(head);
  const listEl=document.createElement('div');listEl.className='flow-side-list';
  list.forEach((g,index)=>{
   const row=document.createElement('button');row.type='button';row.className='flow-asset-row';
   const rank=document.createElement('span');rank.className='flow-rank';rank.textContent=String(index+1).padStart(2,'0');
   const icon=document.createElement('span');icon.className='flow-asset-logo';
   g.items.slice(0,g.items.length>1?3:1).forEach(coin=>{
    const img=document.createElement('img');img.alt=coin.ticker;img.loading='lazy';
    img.src=coinImages[coin.ticker]||'https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/'+({BTC:'btc',ETH:'eth',BNB:'bnb',XRP:'xrp',DOGE:'doge',ADA:'ada',SOL:'sol',AVAX:'avax',LINK:'link',DOT:'dot',TRX:'trx',TON:'ton',LTC:'ltc',SUI:'sui',BCH:'bch',PEPE:'pepe',SHIB:'shib',UNI:'uni',AAVE:'aave',MKR:'mkr',ARB:'arb',OP:'op',NEAR:'near',FET:'fet',RENDER:'rndr',GALA:'gala',SAND:'sand',PAXG:'paxg',ONDO:'ondo',INJ:'inj'}[coin.ticker]||coin.ticker.toLowerCase())+'.png';
    img.onerror=()=>{img.style.display='none'};icon.append(img);
   });
   const info=document.createElement('span');info.className='flow-asset-info';const name=document.createElement('b'),meta=document.createElement('small');
   name.textContent=g.name;meta.textContent=g.items.length>1?g.items.map(x=>x.ticker).join(' · '):g.items[0].name;info.append(name,meta);
   const value=document.createElement('span');value.className='flow-asset-value';value.textContent=money(side==='flow-in'?g.buy:-g.sell);
   const bar=document.createElement('span');bar.className='flow-asset-bar';const fill=document.createElement('i');fill.style.width=(Math.max(4,(side==='flow-in'?g.buy:g.sell)/Math.max(1,...list.map(x=>side==='flow-in'?x.buy:x.sell))*100))+'%';bar.append(fill);
   row.append(rank,icon,info,value,bar);row.onclick=()=>{if(mode==='advanced'&&!selected&&g.items.length>1){selected=g.name;direction='all';render()}else detail(g)};listEl.append(row);
  });
  if(!list.length){const empty=document.createElement('div');empty.className='flow-side-empty';empty.textContent='در این بازه جریانی ثبت نشده';listEl.append(empty)}
  col.append(listEl);return col;
 }
 const center=document.createElement('div');center.className='flow-hub';
 const halo=document.createElement('span');halo.className='flow-hub-halo';
 const symbol=document.createElement('b');symbol.textContent='USDT';
 const caption=document.createElement('small');caption.textContent='MARKET FLOW';
 const stats=document.createElement('div');stats.className='flow-hub-stats';
 const net=document.createElement('strong');net.textContent=money(buy-sell);net.className=buy>=sell?'is-positive':'is-negative';
 const netLabel=document.createElement('small');netLabel.textContent='NET FLOW';
 const split=document.createElement('div');split.className='flow-hub-split';
 const inText=document.createElement('span');inText.textContent='IN '+money(buy);
 const outText=document.createElement('span');outText.textContent='OUT '+money(-sell);
 split.append(inText,outText);stats.append(netLabel,net,split);center.append(halo,symbol,caption,stats);
 visual.append(makeColumn('ورودی بازار','BUY PRESSURE · ورود تهاجمی',ins,'flow-in'),center,makeColumn('خروجی بازار','SELL PRESSURE · خروج تهاجمی',outs,'flow-out'));
 host.append(visual);
 $('#flowMapHint').textContent=selected?'نمایش کوین‌های '+selected+'؛ برای بازگشت «همه دسته‌ها» را انتخاب کن':'برای مشاهده جزئیات هر کوین یا دسته روی ردیف آن بزن';
}
function details(items){let host=$('#flowDetails');host.innerHTML='';items.slice(0,15).forEach(g=>{let row=document.createElement('div');row.className='flow-detail-row';let n=document.createElement('b'),v=document.createElement('span'),net=document.createElement('small');n.textContent=g.name+' · '+g.items.map(x=>x.ticker).join(', ');v.textContent='IN '+money(g.buy)+' / OUT '+money(-g.sell);net.textContent='NET '+money(g.net);net.className=g.net>=0?'positive':'negative';row.append(n,v,net);row.onclick=()=>detail(g);host.append(row)});if(!items.length)host.innerHTML='<div class="crypto-empty">در این فیلتر داده‌ای وجود ندارد.</div>'}
function detail(g){let host=$('#flowDetails');host.innerHTML='';$('#flowDetailTitle').textContent=g.name+' · جریان کوین‌ها';$('#flowDetailSubtitle').textContent='ورودی و خروجی جداگانه دارایی‌های این دسته';g.items.forEach(d=>{let row=document.createElement('div');row.className='flow-detail-row';let n=document.createElement('b'),v=document.createElement('span'),net=document.createElement('small');n.textContent=d.ticker+' · '+d.name;v.textContent='IN '+money(d.buy)+' / OUT '+money(-d.sell);net.textContent='NET '+money(d.buy-d.sell);net.className=d.buy>=d.sell?'positive':'negative';row.append(n,v,net);host.append(row)})}
$$('[data-flow-mode]').forEach(x=>x.onclick=()=>{mode=x.dataset.flowMode;selected='';$$('[data-flow-mode]').forEach(y=>y.classList.toggle('active',x===y));$$('[data-flow-group]').forEach(y=>y.style.display=mode==='advanced'?'':'none');render()});$$('[data-flow-group]').forEach(x=>x.onclick=()=>{group=x.dataset.flowGroup;selected='';$$('[data-flow-group]').forEach(y=>y.classList.toggle('active',x===y));render()});$$('[data-flow-tf]').forEach(x=>x.onclick=()=>{tf=x.dataset.flowTf;$$('[data-flow-tf]').forEach(y=>y.classList.toggle('active',x===y));load()});$$('[data-flow-metric]').forEach(x=>x.onclick=()=>{metric=x.dataset.flowMetric;$$('[data-flow-metric]').forEach(y=>y.classList.toggle('active',x===y));render()});$$('[data-flow-direction]').forEach(x=>x.onclick=()=>{direction=direction===x.dataset.flowDirection?'all':x.dataset.flowDirection;render()});$('#refreshFlow')?.addEventListener('click',load);window.TAIZOCryptoFlow={load,render};load();
})();