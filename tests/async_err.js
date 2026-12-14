const {boot,wait,click,submit,setVal}=require('./lib');
const GAMES=(process.env.GLIST||'match,balloons,mole,tf,slide').split(',');
const POOL={match:'[data-c]',balloons:'[data-ok]',mole:'[data-h]',tf:'[data-bucket]',slide:'[data-w]',sentence:'[data-tile],[data-slot]',connect:'[data-l],[data-r]',hunt:'[data-i]',ladder:'[data-tile],[data-slot]'};
(async()=>{
  const {w,d,errors}=boot();
  await wait(2800);
  setVal(w,d.getElementById('rgUser'),'Tester'); setVal(w,d.getElementById('rgMail'),'t@e.com'); setVal(w,d.getElementById('rgPass'),'Test12345!');
  submit(w,d.getElementById('registerForm')); await wait(3400);
  w.CQGame.open(); await wait(1900);
  for(const g of GAMES){
    const quit=d.getElementById('acGameQuit'); if(quit){ click(w,quit); await wait(1600); }
    if(w.CQGame.state().view!=='games'||d.getElementById('capitalquestWorld').style.display==='none'){ w.CQGame.openRoom(true); await wait(700); }
    const b=d.querySelector('[data-cq-play="'+g+'"]'); if(!b){ console.log('['+g+'] no start'); continue; }
    const e0=errors.length;
    click(w,b); await wait(1000);
    const quiz=d.getElementById('quiz');
    for(let i=0;i<26;i++){
      const pool=[...quiz.querySelectorAll(POOL[g])];
      if(!pool.length) break;
      click(w,pool[(i*11+3)%pool.length]); await wait(130);
    }
    await wait(6000);              // idle: let timers fire
    const newErrs=errors.slice(e0);
    console.log('['+g+'] async errors after idle:', newErrs.length);
    newErrs.slice(0,3).forEach(e=>console.log('   ', e.t, '::', (e.m||'').slice(0,140), '::', (e.s||'').slice(0,200)));
  }
  process.exit(0);
})();
