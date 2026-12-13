/* Gold Live automatic-feed adapter. No broker or order connection. */
(function(root){
'use strict';
const durations={'5m':300,'15m':900,'1h':3600,'4h':14400,'1d':86400};
function normalize(payload,interval,now=Date.now()){
 if(!durations[interval]||payload?.symbol!=='XAUUSD'||payload.interval!==interval||!Array.isArray(payload.bars))throw Error('Unexpected feed response');
 const seen=new Set();
 const rows=payload.bars.map(b=>{
  const time=Date.parse(b.openTime)/1000;
  const vals=[b.open,b.high,b.low,b.close];
  if(!Number.isSafeInteger(time)||time>now/1000+60||seen.has(time)||!vals.every(v=>typeof v==='number'&&Number.isFinite(v)&&v>0)||typeof b.isOpen!=='boolean'||b.low>Math.min(b.open,b.close)||b.high<Math.max(b.open,b.close))throw Error('Invalid candle');
  seen.add(time);return {time,open:b.open,high:b.high,low:b.low,close:b.close,isOpen:b.isOpen};
 }).sort((a,b)=>a.time-b.time);
 if(!rows.length||rows.filter(b=>b.isOpen).length>1||rows.slice(0,-1).some(b=>b.isOpen))throw Error('Missing or inconsistent candle state');
 return rows;
}
function summary(daily){
 const closed=daily.filter(b=>!b.isOpen);
 const prev=closed.at(-1);
 if(!prev)return null;
 const sample=closed.slice(-20);
 return {referenceTime:prev.time,pdh:prev.high,pdl:prev.low,pdc:prev.close,adr:sample.length===20?sample.reduce((s,b)=>s+b.high-b.low,0)/20:null,adrCount:sample.length};
}
function status(rows,interval,now=Date.now()){
 const last=rows.at(-1),age=Math.max(0,now/1000-last.time);
 return {age,stale:age>durations[interval]+180,closedCount:rows.filter(b=>!b.isOpen).length};
}
async function getBars(interval,limit,fetcher=fetch){
 if(!durations[interval])throw Error('Unsupported timeframe');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
 const r=await fetcher('https://biquote.io/api/XAUUSD/ohlc?interval='+interval+'&limit='+limit,{signal:controller.signal,cache:'no-store',credentials:'omit'});
 if(!r.ok)throw Error('Feed HTTP '+r.status);
 return normalize(await r.json(),interval);
 }finally{clearTimeout(timer);}
}
const api={normalize,summary,status,getBars};
if(typeof module!=='undefined')module.exports=api;else root.GoldLive=api;
})(globalThis);
