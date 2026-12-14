const {JSDOM, VirtualConsole}=require('jsdom');
const fs=require('fs'), path=require('path');
const ROOT="/home/accio/accounts/common/agents/MID-70commonU1797242-F37E05-0943-903289/project";
const file=process.env.CQF||'index.html';
const html=fs.readFileSync(path.join(ROOT,file),'utf8');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function mk(seed){
  const errors=[]; const vc=new VirtualConsole();
  vc.on('jsdomError',e=>errors.push((e.message||'').slice(0,150)));
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'http://localhost/app.html',
    beforeParse(w){ w.scrollTo=()=>{}; if(seed) Object.keys(seed).forEach(k=>{ try{ w.localStorage.setItem(k,seed[k]); }catch(e){} }); }});
  return {w:dom.window,d:dom.window.document,errors};
}
const click=(w,el)=>el&&el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,view:w}));
(async()=>{
  const a=mk(null); await wait(2600); const {w,d}=a;
  d.getElementById('rgUser').value='Tester'; d.getElementById('rgMail').value='t@e.com'; d.getElementById('rgPass').value='Test12345!';
  d.getElementById('registerForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await wait(3400);
  w.CQGame.open(); await wait(1800);
  click(w,d.querySelector('[data-cq-word="start"]')); await wait(500);
  click(w,d.querySelector('[data-cq-root="ge"]')); await wait(150);
  click(w,d.querySelector('[data-cq-root="graphein"]')); await wait(150);
  click(w,d.querySelector('[data-cq-word="check"]')); await wait(1400);
  const snap={}; for(let i=0;i<w.localStorage.length;i++){ const k=w.localStorage.key(i); snap[k]=w.localStorage.getItem(k); }
  const uid=w.Auth.current().id, uk='capitals-pro:v1:u:'+uid;
  const before=JSON.parse(snap[uk]);
  console.log('BEFORE  view=',before.capitalQuestWorld&&before.capitalQuestWorld.view,'stage=',before.capitalQuestWorld&&before.capitalQuestWorld.wordForge&&before.capitalQuestWorld.wordForge.stage);
  const b=mk(snap); await wait(4000);
  const after=JSON.parse(b.w.localStorage.getItem(uk));
  const st=b.w.CQGame.state();
  console.log('AFTER   stored view=',after.capitalQuestWorld&&after.capitalQuestWorld.view,'stage=',after.capitalQuestWorld&&after.capitalQuestWorld.wordForge&&after.capitalQuestWorld.wordForge.stage);
  console.log('AFTER   live  view=',st.view,'stage=',st.wordForge&&st.wordForge.stage,'xp=',st.xp, 'resumeRoom=',st.resumeRoom);
  const rt=b.d.getElementById('capitalquestWorld');
  console.log('room visible:', rt && rt.style.display!=='none', '| stage2 UI:', !!b.d.querySelector('.cq-wf-family'), '| score shown:', (b.d.querySelector('.cq-wf-hud-score b')||{}).textContent);
  // continue playing after reload: finish family + quiz
  const db=b.d, wb=b.w;
  const answers=[['geology','ge'],['geometry','ge'],['photography','graphy'],['biography','graphy'],['cartography','graphy']];
  for(const [word,pick] of answers){
    const idx=[...db.querySelectorAll('.cq-wf-family-word b')].findIndex(x=>x.textContent.trim()===word);
    const btn=db.querySelector('[data-cq-word="family"][data-cq-index="'+idx+'"][data-cq-pick="'+pick+'"]');
    if(btn){ click(wb,btn); await wait(250); }
  }
  for(let i=0;i<3;i++){
    const step=wb.CQGame.state().wordForge.step;
    const btn=db.querySelector('[data-cq-word="answer"][data-cq-answer="'+[0,1,1][step]+'"]');
    if(btn){ click(wb,btn); await wait(350); }
  }
  const fin=wb.CQGame.state().wordForge;
  console.log('after reload continue -> done:', fin.done, 'score:', fin.score, 'xp:', wb.CQGame.state().xp);
  console.log('errors:', b.errors.length, b.errors.slice(0,2));
  process.exit(0);
})();
