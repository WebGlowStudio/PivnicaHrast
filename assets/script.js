(function(){
  var burger=document.getElementById('burger'), nav=document.getElementById('nav');
  function setOpen(o){nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o?'true':'false');burger.setAttribute('aria-label',o?'Zatvori meni':'Otvori meni');}
  burger.addEventListener('click',function(){setOpen(!nav.classList.contains('open'));});
  nav.addEventListener('click',function(e){if(e.target.closest('a')) setOpen(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);burger.focus();}});
  document.addEventListener('click',function(e){if(nav.classList.contains('open')&&!nav.contains(e.target)&&!burger.contains(e.target)) setOpen(false);});
  window.addEventListener('resize',function(){if(window.innerWidth>880) setOpen(false);});

  var form=document.getElementById('resForm'), msg=document.getElementById('formMsg');
  var d=form.elements.datum; if(d){var t=new Date();d.min=t.toISOString().slice(0,10);}
  function gostWord(v){
    var n=parseInt(v,10);
    if(!n) return 'gostiju';
    if(n===1) return 'gosta';
    var m10=n%10, m100=n%100;
    if(m10>=2&&m10<=4&&!(m100>=12&&m100<=14)) return 'gosta';
    return 'gostiju';
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var ime=form.elements.ime.value.trim(), tel=form.elements.telefon.value.trim(), datum=form.elements.datum.value, vreme=form.elements.vreme.value;
    if(!ime||!tel||!datum||!vreme){msg.textContent='Molimo unesite ime, telefon, datum i vreme.';msg.className='form-msg show err';return;}
    var dt=new Date(datum+'T00:00:00'); var ds=dt.toLocaleDateString('sr-Latn-RS',{day:'numeric',month:'long',year:'numeric'});
    var g=form.elements.gosti.value;
    msg.textContent='Hvala, '+ime+'! Vaš zahtev za '+g+' '+gostWord(g)+' dana '+ds+' u '+vreme+' je primljen (demo prikaz). Za potvrdu pozovite 060 000 00 00.';
    msg.className='form-msg show';
  });
})();
