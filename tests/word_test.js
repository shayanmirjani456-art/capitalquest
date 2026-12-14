const {boot,wait,click,submit,setVal}=require('./lib');
(async()=>{
  const {w,d,errors}=boot();
  await wait(3000);
  setVal(w,d.getElementById('rgUser'),'Tester'); setVal(w,d.getElementById('rgMail'),'t@e.com'); setVal(w,d.getElementById('rgPass'),'Test12345!');
  submit(w,d.getElementById('registerForm')); await wait(3400);
  w.CQGame.open(); await wait(2200);
  const root=d.getElementById('capitalquestWorld');
  console.log('sections:', [...root.querySelectorAll('.cq-room-section-title > div > span')].map(s=>s.textContent.trim()).join(' | '));
  console.log('word section present:', !!d.getElementById('cqWordForge'));
  const start=d.querySelector('[data-cq-word="start"]');
  console.log('start button:', !!start, start && start.textContent.trim());
  if(!start){ console.log('ERRORS', errors.map(e=>e.t+':'+e.m).slice(0,5)); process.exit(1); }
  click(w,start); await wait(700);
  console.log('view:', w.CQGame.state().view, 'session:', JSON.stringify(w.CQGame.state().wordForge));
  console.log('stage1 tiles:', root.querySelectorAll('[data-cq-word="root"]').length, 'slots:', root.querySelectorAll('[data-cq-word="clear"]').length);
  // pick wrong pair first
  click(w,root.querySelector('[data-cq-root="lithos"]')); await wait(250);
  click(w,root.querySelector('[data-cq-root="bios"]')); await wait(250);
  click(w,root.querySelector('[data-cq-word="check"]')); await wait(350);
  console.log('after wrong check: stage', w.CQGame.state().wordForge.stage, 'mistakes', w.CQGame.state().wordForge.mistakes);
  // clear and do it right
  click(w,root.querySelector('[data-cq-word="reset"]')); await wait(300);
  click(w,root.querySelector('[data-cq-root="ge"]')); await wait(250);
  click(w,root.querySelector('[data-cq-root="graphein"]')); await wait(250);
  click(w,root.querySelector('[data-cq-word="check"]')); await wait(450);
  let s=w.CQGame.state().wordForge;
  console.log('after right check: stage', s.stage, 'score', s.score);
  // stage 2 solve
  const fam=d.querySelectorAll('[data-cq-word="family"]');
  console.log('family buttons:', fam.length);
  for(let i=0;i<5;i++){}
  const answers=[['geology','ge'],['geometry','ge'],['photography','graphy'],['biography','graphy'],['cartography','graphy']];
  for(const [word,pick] of answers){
    const idx=[...d.querySelectorAll('.cq-wf-family-word b')].findIndex(b=>b.textContent.trim()===word);
    const btn=d.querySelector('[data-cq-word="family"][data-cq-index="'+idx+'"][data-cq-pick="'+pick+'"]');
    if(!btn){ console.log('missing family btn', word); break; }
    click(w,btn); await wait(260);
  }
  s=w.CQGame.state().wordForge;
  console.log('stage2 done -> stage', s.stage, 'score', s.score);
  // stage 3 solve
  for(let i=0;i<3;i++){
    const q=w.CQGame.state().wordForge.step;
    const correct=[0,1,1][q];
    const btn=d.querySelector('[data-cq-word="answer"][data-cq-answer="'+correct+'"]');
    if(!btn){ console.log('missing answer btn step', q); break; }
    click(w,btn); await wait(400);
  }
  s=w.CQGame.state().wordForge;
  console.log('FINAL done:', s.done, 'score', s.score, 'best', w.CQGame.state().wordForgeBest, 'xp', w.CQGame.state().xp);
  console.log('result screen:', /ثابت کردی|proved/.test(root.textContent), '| recap:', /توصیف و ترسیم زمین/.test(root.textContent));
  console.log('errors:', errors.length, errors.slice(0,4).map(e=>e.t+':'+e.m));
  // restart + back
  const again=d.querySelector('[data-cq-word="restart"]'); if(again){ click(w,again); await wait(500); console.log('restart -> stage', w.CQGame.state().wordForge.stage, 'done', w.CQGame.state().wordForge.done); }
  const back=d.querySelector('.cq-room-back'); if(back){ click(w,back); await wait(700); console.log('back -> view', w.CQGame.state().view, 'hub cards', root.querySelectorAll('.cq-room-game-card').length); }
  console.log('TOTAL ERRORS', errors.length);
  process.exit(0);
})();
