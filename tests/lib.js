const {JSDOM, VirtualConsole}=require('jsdom');
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
function boot(opts={}){
  const html=fs.readFileSync(path.join(ROOT, process.env.CQF ? process.env.CQF : 'index.html'),'utf8');
  const errors=[];
  const vc=new VirtualConsole();
  vc.on('jsdomError', e=>errors.push({t:'jsdom',m:(e.message||'').slice(0,180)}));
  vc.on('log', (...a)=>{ if(process.env.CQLOG) console.log('  [page]', a.map(String).join(' ').slice(0,300)); });
  vc.on('error', (...a)=>errors.push({t:'console.error',m:a.map(String).join(' ').slice(0,300)}));
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'http://localhost/app.html',
    beforeParse(w){
      // stub things jsdom lacks
      w.scrollTo=()=>{};
      w.matchMedia=w.matchMedia||(q=>({matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){},onchange:null}));
      w.HTMLCanvasElement.prototype.getContext=w.HTMLCanvasElement.prototype.getContext||function(){return null};
      if(!w.requestAnimationFrame){ w.requestAnimationFrame=cb=>setTimeout(()=>cb(Date.now()),16); w.cancelAnimationFrame=id=>clearTimeout(id); }
      w.Audio=function(){return {play(){return Promise.resolve()},pause(){},load(){},addEventListener(){},volume:0}};
    }});
  const w=dom.window, d=w.document;
  w.addEventListener('error',e=>errors.push({t:'window.error',m:String(e.message).slice(0,200),s:(e.error&&e.error.stack||'').split('\n').slice(1,3).join(' | ').slice(0,300)}));
  w.addEventListener('unhandledrejection',e=>errors.push({t:'rejection',m:String(e.reason&&e.reason.message||e.reason).slice(0,200)}));
  return {dom,w,d,errors};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function click(w,el){ if(!el) return false;
  const ev=new w.MouseEvent('click',{bubbles:true,cancelable:true,view:w});
  el.dispatchEvent(ev); return true; }
function submit(w,form){ const ev=new w.Event('submit',{bubbles:true,cancelable:true}); form.dispatchEvent(ev); return true; }
function setVal(w,el,v){ el.value=v; el.dispatchEvent(new w.Event('input',{bubbles:true})); el.dispatchEvent(new w.Event('change',{bubbles:true})); }
module.exports={boot,wait,click,submit,setVal,ROOT};
