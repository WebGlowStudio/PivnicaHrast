(function(){
  var stage=document.getElementById('stage'), scene=document.getElementById('scene');
  var invite=document.getElementById('invite'), card=document.getElementById('card'), toastBtn=document.getElementById('toastBtn');
  var canvas=document.getElementById('fx'), ctx=canvas.getContext('2d');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=0,H=0,dpr=1, parts=[], raf=null, opened=false;

  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=window.innerWidth; H=window.innerHeight;
    canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize(); window.addEventListener('resize',resize);

  var GOLD=['#F3DFA4','#E3C27A','#D9A441','#C98A2E','#FFF4D2'];
  function rnd(a,b){return a+Math.random()*(b-a);}

  function bubble(x,y,big){
    parts.push({t:'b',x:x,y:y,r:big?rnd(3,7):rnd(1.2,4.2),vy:-rnd(28,80),vx:rnd(-8,8),ph:rnd(0,6.28),sw:rnd(6,18),life:0,max:rnd(3.2,5.6),a:rnd(.45,.9)});
  }
  function spark(x,y,speed,life){
    var ang=rnd(0,6.283), sp=rnd(speed*.25,speed);
    parts.push({t:'s',x:x,y:y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-rnd(20,60),life:0,max:life||rnd(.9,1.8),c:GOLD[Math.floor(Math.random()*GOLD.length)],len:rnd(3,8),tw:rnd(0,6.28)});
  }
  function glint(x,y){
    parts.push({t:'g',x:x,y:y,vx:rnd(-20,20),vy:rnd(-40,-10),life:0,max:rnd(1,2),c:GOLD[Math.floor(Math.random()*GOLD.length)],sz:rnd(2.5,5.5),rot:rnd(0,3)});
  }

  // zlatna iskrica (prskalica) + mehurići koji se penju
  function celebrate(cx,cy,strong){
    if(reduce) return;
    var n=strong?120:70;
    for(var i=0;i<n;i++) spark(cx,cy,strong?360:260);
    for(var j=0;j<(strong?26:16);j++) glint(cx+rnd(-30,30),cy+rnd(-20,20));
    var b=strong?70:45;
    for(var k=0;k<b;k++) setTimeout((function(){ bubble(rnd(W*.08,W*.92), H+rnd(0,60), Math.random()<.25); }), rnd(0,1400));
    start();
  }
  // zdravica: prskanje iz tačke sudara krigli
  function toastBurst(){
    if(reduce) return;
    var r=document.querySelector('.toast-stage').getBoundingClientRect();
    var cx=r.left+r.width/2, cy=r.top+r.height*.34;
    setTimeout(function(){
      for(var i=0;i<60;i++) spark(cx,cy,300,rnd(.8,1.5));
      for(var j=0;j<14;j++) glint(cx+rnd(-14,14),cy+rnd(-10,10));
      for(var k=0;k<34;k++) setTimeout((function(){ bubble(cx+rnd(-70,70), cy+rnd(40,160), Math.random()<.2); }), rnd(0,700));
      start();
    }, 700);
  }

  var last=0;
  function frame(ts){
    var dt=Math.min((ts-last)/1000||0,.05); last=ts;
    ctx.clearRect(0,0,W,H);
    var alive=[];
    for(var i=0;i<parts.length;i++){
      var p=parts[i]; p.life+=dt;
      if(p.life>p.max) continue;
      var f=p.life/p.max, fade=f<.15?f/.15:1-(f-.15)/.85;
      if(p.t==='b'){
        p.y+=p.vy*dt; p.ph+=dt*2.2;
        var x=p.x+Math.sin(p.ph)*p.sw;
        ctx.beginPath(); ctx.arc(x,p.y,p.r,0,6.283);
        ctx.fillStyle='rgba(233,196,110,'+(0.12*fade*p.a).toFixed(3)+')'; ctx.fill();
        ctx.lineWidth=1; ctx.strokeStyle='rgba(240,210,140,'+(0.75*fade*p.a).toFixed(3)+')'; ctx.stroke();
        ctx.beginPath(); ctx.arc(x-p.r*.35,p.y-p.r*.35,Math.max(.6,p.r*.28),0,6.283);
        ctx.fillStyle='rgba(255,248,225,'+(0.85*fade).toFixed(3)+')'; ctx.fill();
        if(p.y<-20) continue;
      } else if(p.t==='s'){
        p.vy+=140*dt; p.vx*=(1-.6*dt); p.vy*=(1-.3*dt);
        p.x+=p.vx*dt; p.y+=p.vy*dt; p.tw+=dt*18;
        var sp=Math.hypot(p.vx,p.vy)||1, L=p.len*Math.min(1.6,sp/120+.6);
        var tw=.55+.45*Math.abs(Math.sin(p.tw));
        ctx.strokeStyle=p.c; ctx.globalAlpha=Math.max(0,fade*tw); ctx.lineWidth=1.5; ctx.lineCap='round';
        ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx/sp*L,p.y-p.vy/sp*L); ctx.stroke();
        ctx.globalAlpha=1;
      } else {
        p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=dt*2;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
        ctx.globalAlpha=Math.max(0,fade); ctx.fillStyle=p.c;
        var s=p.sz; ctx.beginPath();
        ctx.moveTo(0,-s*1.8); ctx.quadraticCurveTo(0,0,s*.7,0); ctx.quadraticCurveTo(0,0,0,s*1.8); ctx.quadraticCurveTo(0,0,-s*.7,0); ctx.quadraticCurveTo(0,0,0,-s*1.8);
        ctx.moveTo(-s*1.8,0); ctx.quadraticCurveTo(0,0,0,s*.7); ctx.quadraticCurveTo(0,0,s*1.8,0); ctx.quadraticCurveTo(0,0,0,-s*.7); ctx.quadraticCurveTo(0,0,-s*1.8,0);
        ctx.fill(); ctx.restore(); ctx.globalAlpha=1;
      }
      alive.push(p);
    }
    parts=alive;
    if(parts.length){ raf=requestAnimationFrame(frame); } else { raf=null; ctx.clearRect(0,0,W,H); }
  }
  function start(){ if(!raf){ last=performance.now(); raf=requestAnimationFrame(frame); } }

  function toastAnim(){
    card.classList.remove('is-toasting');
    void card.offsetWidth;
    card.classList.add('is-toasting');
    toastBurst();
  }

  function open(){
    if(opened) return; opened=true;
    stage.classList.remove('is-closed-view');
    scene.classList.add('is-breaking');
    invite.setAttribute('aria-expanded','true');
    var seal=document.getElementById('seal').getBoundingClientRect();
    setTimeout(function(){
      scene.classList.add('is-open');
      invite.tabIndex=-1; invite.setAttribute('aria-hidden','true');
      card.setAttribute('aria-hidden','false');
      celebrate(seal.left+seal.width/2, seal.top+seal.height/2, true);
    }, reduce?0:620);
    setTimeout(function(){ toastAnim(); }, reduce?10:2500);
    setTimeout(function(){ try{ toastBtn.focus({preventScroll:true}); }catch(e){} }, reduce?20:3200);
  }

  stage.classList.add('is-closed-view');
  invite.setAttribute('aria-expanded','false');
  invite.addEventListener('click',open);
  toastBtn.addEventListener('click',toastAnim);
})();
