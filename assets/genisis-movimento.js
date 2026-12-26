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

  /* ---------- a história do dia ---------- */
  var dia=$('.dia'), ceu=$('.dia-ceu'), cenas=$$('.cena'), rel=$('.relogio'), rb=rel?$$('b',rel):[], M=null;
  var CEU=[[10,10,10],[34,12,0],[10,10,10],[10,10,10]];
  function topo(el){var y=0;while(el){y+=el.offsetTop;el=el.offsetParent;}return y;}
  function medir(){
    if(!dia||!dia.offsetParent&&dia.offsetHeight===0){M=null;return;}
    var W=raiz.clientWidth,H=innerHeight,cel=W<=700, base=topo(dia);
    M={W:W,H:H,cel:cel,base:base,fim:base+dia.offsetHeight,c:cenas.map(function(c,i){
      var f=c.querySelector('.cena-fixa'), a=c.querySelector('.cena-prod'), im=a.querySelector('img');
      var x=0,y=0,e=a;while(e&&e!==f){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent;if(e===c)break;}
      var w=im.offsetWidth,h=im.offsetHeight; x+=im.offsetLeft+w/2; y+=im.offsetTop+h/2;
      var t0=base+c.offsetTop, topoVis=i===0?Math.max(0,t0):0;
      var tx=c.querySelector('.cena-txt'), fr=f.getBoundingClientRect(), tr=tx.getBoundingClientRect();
      /* o disco nunca encosta no texto: o raio respeita a distância até ele */
      var folga=cel?(tr.top-fr.top)-y-8:(tr.left-fr.left>x?(tr.left-fr.left)-x:x-(tr.left-fr.left)-Math.max.apply(null,$$('.ln',c).map(function(l){return l.firstChild.offsetWidth;})))-18;
      var r=i===2?Math.hypot(W,H)*1.05:Math.min(h*[.64,.66,0,.6][i],Math.max(folga,h*.5));
      return {el:c,esq:c.classList.contains('esq'),txt:c.querySelector('.cena-txt'),img:im,ln:$$('.ln>span',c),t:t0,h:c.offsetHeight,fh:f.offsetHeight,x:x,y:y,ph:h,r:r,min:+c.dataset.min,desce:topoVis};
    })};
  }
  var intro=calmo?1:0;
  function pintarDia(s){
    if(!M) return;
    var vis=s<M.fim&&s+M.H>M.base; document.body.classList.toggle('dia-visivel',vis&&s<M.fim-M.H*.6);
    if(!vis) return;
    var n=M.c.length,t=0,i;
    for(i=0;i<n;i++){
      var c=M.c[i], ini=i===0?-1e9:c.t, fimHold=c.t+c.h-M.H; if(i===0) fimHold=Math.max(fimHold,c.t);
      if(s>=ini&&s<=fimHold){t=i;break;}
      if(i<n-1&&s>fimHold&&s<M.c[i+1].t){t=i+(s-fimHold)/(M.c[i+1].t-fimHold);break;}
      if(i===n-1&&s>fimHold){t=i;}
    }
    var a=Math.min(n-1,Math.floor(t)), b=Math.min(n-1,a+1), p=t-a, A=M.c[a], B=M.c[b];
    /* o céu começa abaixo da faixa e do cabeçalho enquanto a página está no topo */
    var solto=Math.max(0,M.base-s), pe=0;
    var e=suave(p), x=mix(A.x,B.x,e), y=mix(A.y,B.y,e), er=e;
    if(a===1&&b===2) er=suave((p-.12)/.5);            /* o sol cresce até tomar a tela antes do texto chegar */
    if(a===2&&b===3) er=suave((p-.3)/.5);
    if(b===2||a===2) {x=mix(A.x,B.x,suave(a===2?(p-.3)/.7:p/.7)); y=mix(A.y,B.y,suave(a===2?(p-.3)/.7:p/.7));}
    var r=Math.exp(mix(Math.log(A.r),Math.log(B.r),er));
    var arco=(a===0?.20:0)*M.H*Math.sin(Math.PI*p); y+=arco;   /* a lua desce no horizonte e volta como sol */
    if(!M.cel&&n-1===a&&s>A.t+A.h-M.H) y+=(s-(A.t+A.h-M.H))*.35;        /* pôr do sol */
    r*=mix(.0,1,suave(intro));
    /* lua: a sombra cobre o disco e vai saindo até virar sol cheio */
    var l=a===0?lim(p/.72,0,1):1, sx=x+r*mix(.34,2.3,suave(l)), sy=y-r*mix(.16,1.1,suave(l));
    var cA=CEU[a],cB=CEU[b],cor=[0,1,2].map(function(k){return Math.round(mix(cA[k],cB[k],e));});
    var st=ceu.style, hs='rgb('+cor+')';
    st.setProperty('--ceu',hs);st.setProperty('--x',x+'px');st.setProperty('--y',y+'px');st.setProperty('--r',Math.max(0,r)+'px');
    st.setProperty('--sx',sx+'px');st.setProperty('--sy',sy+'px');st.setProperty('--sr',(l>=1?0:r*1.0)+'px');
    /* relógio */
    var m=Math.round(mix(A.min,B.min,p)), hh=Math.floor(m/60)%24, mm=m%60; mm=p>0.02&&p<.98?mm:0; if(p>=.98) hh=Math.floor(B.min/60)%24;
    var th=(hh<10?'0':'')+hh, tm=(mm<10?'0':'')+mm; if(rb[0].textContent!==th)rb[0].textContent=th; if(rb[1].textContent!==tm)rb[1].textContent=tm;
    var meio=(a===1&&er>.6)||(a===2&&er<.45); st.setProperty('--cor',meio?'#0a0a0a':'#fff');
    var rx,ry; if(M.cel){rx=M.W<=700?56:70;ry=30;}
    else{rx=mix(A.x,B.x,e);ry=M.H*.925-solto;}
    rel.style.transform='translate('+rx+'px,'+ry+'px) translate(-50%,-50%)';
    /* cada cena: produto gira e assenta, linhas do título correm em sentidos opostos */
    M.c.forEach(function(c,k){
      var d=k-t; if(Math.abs(d)>1.05) return; var ad=Math.abs(d);
      if(!calmo){
        c.img.style.setProperty('--pr',(d*-11).toFixed(2)+'deg'); c.img.style.setProperty('--ps',(1-ad*.16).toFixed(3)); c.img.style.setProperty('--py',(d*-M.H*.07).toFixed(1)+'px');
        c.ln.forEach(function(el,j){
          /* no computador as linhas chegam pelo lado de fora, sem passar por cima do sol */
          var v=M.cel?d*(j%2?-1:1)*.16:ad*(c.esq?1:-1)*(j%2?.13:.05);
          el.style.setProperty('--dx',(v*M.W).toFixed(1)+'px');});
      }
      var op;
      if(k===2) op=d>0?1-suave((d-.2)/.2):1-suave((-d-.12)/.2);
      else if(k===1&&d<0) op=1-suave((-d-.08)/.2);      /* sai antes do sol tomar a tela */
      else if(k===3&&d>0) op=1-suave((d-.12)/.2);
      else op=1-suave((ad-(M.cel&&d<0?.06:.16))/(M.cel&&d<0?.2:.26));
      c.txt.style.setProperty('--op',op.toFixed(3)); c.txt.style.visibility=op<.02?'hidden':'';
    });
  }

  /* ---------- destaques: o painel ativo acompanha a leitura ---------- */
  var acc=$('.fx-acc'), pan=acc?$$('.fx-p',acc):[], at=-1;
  function pintarAcc(){
    if(!acc||!acc.offsetHeight) return; var q=acc.getBoundingClientRect(),H=innerHeight; if(q.bottom<0||q.top>H) return;
    var p=lim((H*.52-q.top)/(H*.62),0,.999), i=Math.floor(p*pan.length);
    if(i!==at){at=i;pan.forEach(function(e,k){e.classList.toggle('on',k===i);});}
  }
  /* ---------- origem ---------- */
  var ot=$('.origem-txt'), op=ot?$$('span',ot):[], vt=$('.vitrine'), vf=$('.vitrine-fila');
  function pintarOrigem(){
    if(!ot||!ot.offsetHeight) return; var H=innerHeight,q=ot.getBoundingClientRect();
    if(q.top<H&&q.bottom>-H){var p=calmo?1:lim((H*.86-q.top)/(q.height+H*.34),0,1),n=Math.round(p*op.length);op.forEach(function(e,k){e.classList.toggle('aceso',k<n);});}
    q=vt.getBoundingClientRect(); if(q.top<H&&q.bottom>0){var g=lim((H-q.top)/(H+q.height),0,1);vf.style.setProperty('--vx',(-Math.max(0,vf.scrollWidth-raiz.clientWidth)*lim((g-.12)/.72,0,1)).toFixed(1)+'px');}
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
  var t0=null;
  function quadro(t){
    if(lenis) lenis.raf(t);
    if(intro<1){if(t0===null)t0=t;intro=lim((t-t0-120)/1100,0,1);sujo=true;}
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
  janela('openProductModal','closeProductModal','pmodalOverlay');
  janela('openFooterModal','closeFooterModal','fmodalOverlay');
  /* voltou do carrinho pelo botão voltar: recarrega para não ficar janela presa nem carrinho desatualizado */
  addEventListener('pageshow',function(e){if(e.persisted)location.reload();});
  /* tira o emoji do botão da tabela */
  var bt=$('#pmodal-btns'); if(bt&&window.MutationObserver) new MutationObserver(function(){$$('.pmodal-table-btn',bt).forEach(function(b){var l=b.textContent.replace(/^[^A-Za-zÀ-ú]+/,'');if(l!==b.textContent)b.textContent=l;});}).observe(bt,{childList:true});
})();
