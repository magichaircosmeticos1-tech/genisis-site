/* Movimento da Genisis: tudo é guiado pelo scroll de quem está usando */
(function(){
  var raiz=document.documentElement, calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  raiz.classList.add('mov');
  var $=function(s,c){return (c||document).querySelector(s);}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s));};
  var lim=function(v,a,b){return v<a?a:v>b?b:v;}, mix=function(a,b,t){return a+(b-a)*t;}, suave=function(t){t=lim(t,0,1);return t*t*(3-2*t);};

  /* scroll suave no mouse/trackpad; no toque fica o scroll natural do celular */
  var lenis=null;
  if(window.Lenis && !calmo && matchMedia('(pointer:fine)').matches && !(window.Shopify&&Shopify.designMode)){
    lenis=new Lenis({lerp:.11,wheelMultiplier:1,prevent:function(n){return !!(n.closest&&n.closest('.pmodal-overlay,.fmodal-overlay,.search-results'));}});
    window.genisisLenis=lenis;
  }

  /* ---------- banners: fotos paradas; aqui só medimos onde eles terminam ---------- */
  var dia=$('.dia'), M=null;
  function topo(el){var y=0;while(el){y+=el.offsetTop;el=el.offsetParent;}return y;}
  function medir(){
    if(!dia||!dia.offsetHeight){M=null;return;}
    var y=topo(dia);
    M={H:innerHeight,base:y,fim:y+dia.offsetHeight};
  }
  function pintarDia(s){
    if(!M) return;
    var vis=s<M.fim&&s+M.H>M.base; document.body.classList.toggle('dia-visivel',vis&&s<M.fim-M.H*.6);
  }
  /* sabores do Vorax no banner */
  var bs=$$('.sabores button'), fs=$$('.cena-vorax .cena-prod img');
  bs.forEach(function(b,i){b.addEventListener('click',function(){
    bs.forEach(function(x,k){var on=k===i;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});
    fs.forEach(function(f,k){f.classList.toggle('some',k===0&&i!==0);f.classList.toggle('vem',k===i&&k>0);});
    window.genisisSabor=b.dataset.sabor;
  });});

  /* ---------- destaques: o painel ativo acompanha a leitura ---------- */
  var acc=$('.fx-acc'), pan=acc?$$('.fx-p',acc):[], at=-1;
  function pintarAcc(){
    if(!acc||!acc.offsetHeight) return; var q=acc.getBoundingClientRect(),H=innerHeight; if(q.bottom<0||q.top>H) return;
    var p=lim((H*.52-q.top)/(H*.62),0,.999), i=Math.floor(p*pan.length);
    if(i!==at){at=i;pan.forEach(function(e,k){e.classList.toggle('on',k===i);});}
  }
  /* ---------- origem ---------- */
  var ot=$('.origem-txt'), op=ot?$$('span',ot):[];
  function pintarOrigem(){
    if(!ot||!ot.offsetHeight) return; var H=innerHeight,q=ot.getBoundingClientRect();
    if(q.top<H&&q.bottom>-H){var p=calmo?1:lim((H*.86-q.top)/(q.height+H*.34),0,1),n=Math.round(p*op.length);op.forEach(function(e,k){e.classList.toggle('aceso',k<n);});}
  }
  /* ---------- cabeçalho some descendo e volta subindo ---------- */
  var cab=$('header'), ult=0;
  function pintarCab(s){
    if(cab.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){cab.classList.remove('sobe');ult=s;return;}
    if(s<140) cab.classList.remove('sobe'); else if(s>ult+6) cab.classList.add('sobe'); else if(s<ult-6) cab.classList.remove('sobe');
    if(Math.abs(s-ult)>6||s<140) ult=s;
  }
  cab.addEventListener('focusin',function(){cab.classList.remove('sobe');});

  var sujo=true;
  function pintar(){var s=window.pageYOffset;pintarDia(s);pintarAcc();pintarOrigem();pintarCab(s);}
  addEventListener('scroll',function(){sujo=true;},{passive:true});
  function remedir(){medir();sujo=true;}
  addEventListener('resize',remedir); addEventListener('load',remedir);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(remedir);
  if(window.ResizeObserver) new ResizeObserver(remedir).observe(document.body);
  window.genisisRemedir=remedir;
  function quadro(t){
    if(lenis) lenis.raf(t);
    if(sujo){sujo=false;pintar();}
    requestAnimationFrame(quadro);
  }
  medir();pintar();requestAnimationFrame(quadro);

  /* ---------- busca no celular ---------- */
  var bb=$('.hbtn-busca');
  if(bb) bb.addEventListener('click',function(){var on=cab.classList.toggle('busca-on');bb.setAttribute('aria-expanded',on);if(on){var i=$('#site-search-input');i&&i.focus();}});

  /* ---------- troca de linha: a página nova abre num círculo ---------- */
  var ux=innerWidth/2,uy=0; addEventListener('pointerdown',function(e){ux=e.clientX;uy=e.clientY;},true);
  var antiga=window.showCategory;
  if(antiga) window.showCategory=function(cat){
    var alvo=document.getElementById('page-'+cat);
    if(!alvo) return antiga(cat);
    var vai=function(){var st=window.scrollTo;window.scrollTo=function(){};try{antiga(cat);}finally{window.scrollTo=st;}
      if(lenis) lenis.scrollTo(0,{immediate:true,force:true}); st.call(window,0,0); cab.classList.remove('sobe'); remedir(); pintar();};
    raiz.style.setProperty('--cx',ux+'px');raiz.style.setProperty('--cy',uy+'px');
    if(document.startViewTransition&&!calmo) document.startViewTransition(vai); else vai();
  };

  /* ---------- janelas: trava o scroll, foco certo, botão voltar do celular fecha ---------- */
  function janela(abrir,fechar,id){
    var a=window[abrir],f=window[fechar],ov=document.getElementById(id),volta=null,aberta=false; if(!a||!f||!ov) return;
    window[abrir]=function(){
      a.apply(this,arguments); if(!ov.classList.contains('show')) return;
      if(!aberta){aberta=true;volta=document.activeElement;if(lenis)lenis.stop();try{history.pushState({janela:id},'');}catch(e){}}
      var cx=ov.firstElementChild;cx.scrollTop=0;var x=ov.querySelector('button');x&&x.focus({preventScroll:true});
    };
    function sai(){aberta=false;f();if(lenis)lenis.start();if(volta&&volta.focus)volta.focus({preventScroll:true});}
    window[fechar]=function(){if(!aberta)return f();if(history.state&&history.state.janela===id)history.back();else sai();};
    addEventListener('popstate',function(){if(aberta)sai();});
    ov.addEventListener('keydown',function(e){
      if(e.key!=='Tab')return;var fs=$$('button,a[href],input',ov).filter(function(n){return n.offsetParent;}),p=fs[0],u=fs[fs.length-1];
      if(e.shiftKey&&document.activeElement===p){e.preventDefault();u.focus();}else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus();}
    });
  }
  /* foto certa para cada sabor, na janela e na página do produto */
  var FT=window.GENISIS_FOTOS||{};
  window.genisisSabor=window.genisisSabor||'Uva'; /* Vorax abre no sabor da foto principal */
  function foto(id,sabor){var m=FT[id];return m?(m[sabor]||m['*']||''):'';}
  var abrirP=window.openProductModal;
  if(abrirP) window.openProductModal=function(id){
    abrirP.apply(this,arguments);
    var fl=$('#pmodal-flavors'), im=$('#pmodal-img'); if(!im) return;
    var poe=function(){var a=fl&&$('.active',fl),u=foto(id,a?a.textContent.trim():'');if(u)im.src=u;};
    if(id==='vorax-night-300g'&&window.genisisSabor&&fl) $$('.pmodal-flavor-btn',fl).forEach(function(b){if(b.textContent.trim()===window.genisisSabor)b.click();});
    poe(); if(fl) fl.onclick=function(){setTimeout(poe,20);};
    if(FT[id]&&FT[id]['*']){var th=$('.pmodal-thumb img');if(th)th.src=FT[id]['*'];}
  };
  var pg=$('.gp-produto'), hp=(location.pathname.match(/products\/([^\/?#]+)/)||[])[1];
  if(pg&&FT[hp]){var gi=$('#gp-img'),pg2=function(){var c=$('.gp-flavor input:checked'),u=foto(hp,c?c.parentNode.textContent.trim():'');if(u&&gi)gi.src=u;};pg.addEventListener('change',pg2);if(hp==='vorax-night-300g')$$('.gp-flavor input').forEach(function(r){if(r.parentNode.textContent.trim()===window.genisisSabor&&!r.checked&&!r.disabled)r.click();});pg2();}
  janela('openProductModal','closeProductModal','pmodalOverlay');
  janela('openFooterModal','closeFooterModal','fmodalOverlay');
  /* voltou do carrinho pelo botão voltar: recarrega para não ficar janela presa nem carrinho desatualizado */
  addEventListener('pageshow',function(e){if(e.persisted)location.reload();});
  /* tira o emoji do botão da tabela */
  var bt=$('#pmodal-btns'); if(bt&&window.MutationObserver) new MutationObserver(function(){$$('.pmodal-table-btn',bt).forEach(function(b){var l=b.textContent.replace(/^[^A-Za-zÀ-ú]+/,'');if(l!==b.textContent)b.textContent=l;});}).observe(bt,{childList:true});
})();

/* vídeos dos clientes: abre em tela cheia ao tocar */
(function(){
  var v=document.getElementById('visor'); if(!v) return;
  var cards=[].slice.call(document.querySelectorAll('.ugc-card[data-video]')), vid=v.querySelector('video'), nome=v.querySelector('.visor-n'), i=0, volta;
  document.body.appendChild(v);
  function mostra(k){
    i=(k+cards.length)%cards.length; var c=cards[i];
    vid.poster=c.querySelector('.ugc-foto').src; vid.src=c.dataset.video; nome.textContent=c.dataset.nome;
    var p=vid.play(); if(p&&p.catch) p.catch(function(){});
  }
  function abre(k,el){volta=el; v.hidden=false; document.documentElement.classList.add('visor-on'); if(window.lenis&&lenis.stop) lenis.stop(); mostra(k); v.querySelector('.visor-x').focus();}
  function fecha(){if(v.hidden) return; vid.pause(); vid.removeAttribute('src'); vid.load(); v.hidden=true; document.documentElement.classList.remove('visor-on'); if(window.lenis&&lenis.start) lenis.start(); if(volta) volta.focus();}
  document.querySelectorAll('[data-cliente]').forEach(function(b){b.addEventListener('click',function(){abre(+b.dataset.cliente,b);});});
  v.querySelector('.visor-x').onclick=fecha;
  v.querySelector('.visor-a').onclick=function(){mostra(i-1);};
  v.querySelector('.visor-p').onclick=function(){mostra(i+1);};
  v.addEventListener('click',function(e){if(e.target===v) fecha();});
  vid.addEventListener('ended',function(){mostra(i+1);});
  document.addEventListener('keydown',function(e){if(v.hidden) return; if(e.key==='Escape') fecha(); if(e.key==='ArrowLeft') mostra(i-1); if(e.key==='ArrowRight') mostra(i+1);});
})();
