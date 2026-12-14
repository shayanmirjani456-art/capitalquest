const {boot,wait,click,submit,setVal}=require('./lib');
(async()=>{
  const {w,d,errors}=boot();
  await wait(3000);
  setVal(w,d.getElementById('rgUser'),'Tester'); setVal(w,d.getElementById('rgMail'),'t@e.com'); setVal(w,d.getElementById('rgPass'),'Test12345!');
  submit(w,d.getElementById('registerForm')); await wait(3400);
  w.CQGame.open(); await wait(2000);
  const root=d.getElementById('capitalquestWorld');
  const S=()=>w.CQGame.state();
  // BORDER
  click(w,d.querySelector('[data-cq-geo-game="borderCircuit"]')); await wait(1100);
  let e0=errors.length;
  for(let i=0;i<10;i++){
    const g=S().geoLab||{}; if(S().view!=='geoLab') break;
    const need=(g.expected||[]).filter(x=>(g.links||[]).indexOf(x)<0)[0];
    if(!need) break;
    const [a,b]=need.split('-');
    const na=root.querySelector('[data-cq-geo="borderNode"][data-cq-node="'+a+'"]');
    if(!na){ console.log('BORDER missing node',a); break; }
    click(w,na); await wait(320);
    const nb=root.querySelector('[data-cq-geo="borderNode"][data-cq-node="'+b+'"]');
    if(!nb){ console.log('BORDER missing node',b); break; }
    click(w,nb); await wait(320);
  }
  let g=S().geoLab||{};
  console.log('BORDER view=',S().view,'links=',(g.links||[]).length+'/'+(g.expected||[]).length,'score=',g.score,'done=',g.done,'errs=',errors.length-e0);
  console.log('  result?', /نتیجه|دوباره بازی|امتیاز/.test(root.textContent.slice(0,400)));
  // back
  let ex=root.querySelector('[data-cq-geo="exit"]'); if(ex){click(w,ex); await wait(800);}
  if(S().view!=='games'){ w.CQGame.openRoom(true); await wait(900); }
  // FLAG RELAY
  click(w,d.querySelector('[data-cq-geo-game="flagRelay"]')); await wait(1100);
  e0=errors.length;
  for(let i=0;i<8;i++){
    const g2=S().geoLab||{}; if(S().view!=='geoLab') break;
    const left=(g2.flags||[]).filter(f=>!(g2.placed||{})[f[0]]);
    if(!left.length) break;
    const [code,cont]=left[0];
    const fb=root.querySelector('[data-cq-geo="flagPick"][data-cq-flag="'+code+'"]');
    if(!fb){ console.log('FLAG missing',code); break; }
    click(w,fb); await wait(300);
    const zb=root.querySelector('[data-cq-geo="flagZone"][data-cq-zone="'+cont+'"]');
    if(!zb){ console.log('FLAG missing zone',cont); break; }
    click(w,zb); await wait(320);
  }
  const g3=S().geoLab||{};
  console.log('FLAG view=',S().view,'placed=',Object.keys(g3.placed||{}).length+'/'+(g3.flags||[]).length,'score=',g3.score,'done=',g3.done,'errs=',errors.length-e0);
  console.log('  xp=',S().xp);
  process.exit(0);
})();
