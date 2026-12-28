var PRODUCTS = window.PRODUCTS || {};
function parseBody(p){
  if(p._parsed) return p;
  var d = new DOMParser().parseFromString('<div>' + (p.body || '') + '</div>', 'text/html');
  var g = function(sel){ var e = d.querySelector(sel); return e ? e.innerText || e.textContent : ''; };
  p.desc = g('.g-desc'); p.uso = g('.g-uso').replace(/^\s*Sugest[aã]o de uso:\s*/i, '');
  p.tables = [].map.call(d.querySelectorAll('table.g-tab'), function(t){
    var cap = t.querySelector('caption');
    return { label: t.getAttribute('data-label') || 'Tabela', caption: cap ? cap.textContent : '',
      rows: [].map.call(t.querySelectorAll('tr'), function(tr){ var td = tr.querySelectorAll('td'); return [td[0] ? td[0].textContent : '', td[1] ? td[1].textContent : '']; }) };
  });
  if(!p.desc && !p.uso && !p.tables.length){ p.desc = (d.body.innerText || '').trim(); }
  p._parsed = true; return p;
}
function openProductModal(id){
  var p = PRODUCTS[id];
  if(!p){ window.location.href = '/products/' + id; return; }
  parseBody(p);
  var mainImg = document.getElementById('pmodal-img');
  mainImg.src = p.img;
  mainImg.alt = p.name;
  var thumbsEl = document.getElementById('pmodal-thumbs');
  thumbsEl.innerHTML = '';
  (p.gallery || []).forEach(function(src, gi){
    if((p.gallery || []).length < 2) return;
    var th = document.createElement('button');
    th.className = 'pmodal-thumb' + (gi === 0 ? ' active' : '');
    th.setAttribute('aria-label', 'Foto ' + (gi + 1));
    th.innerHTML = '<img src="' + src + '" alt="" loading="lazy">';
    th.onclick = function(){
      mainImg.src = src;
      thumbsEl.querySelectorAll('.pmodal-thumb').forEach(function(x){ x.classList.remove('active'); });
      th.classList.add('active');
    };
    thumbsEl.appendChild(th);
  });
  document.getElementById('pmodal-title').textContent = p.name;
  document.getElementById('pmodal-desc').textContent = p.desc || '';
  var usoEl = document.getElementById('pmodal-uso');
  if(p.uso){ usoEl.innerHTML = '<strong style="color:var(--laranja)">Sugestão de uso:</strong> ' + p.uso; usoEl.style.display='block'; }
  else { usoEl.style.display='none'; }
  document.getElementById('pmodal-price').innerHTML = p.price + (p.old ? ' <span class="pmodal-old">' + p.old + '</span>' : '');
  document.getElementById('pmodal-inst').textContent = 'ou ' + p.inst;

  // flavors
  var flavorsEl = document.getElementById('pmodal-flavors');
  flavorsEl.innerHTML = '';
  p.flavors.forEach(function(f, i){
    var btn = document.createElement('button');
    btn.className = 'pmodal-flavor-btn' + (i === 0 ? ' active' : '');
    btn.textContent = f;
    btn.onclick = function(){
      flavorsEl.querySelectorAll('.pmodal-flavor-btn').forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      currentFlavor = f;
    };
    flavorsEl.appendChild(btn);
  });
  var currentFlavor = p.flavors.length ? p.flavors[0] : null;

  // buy button
  var btnsEl = document.getElementById('pmodal-btns');
  btnsEl.innerHTML = '';
  var buyBtn = document.createElement('button');
  buyBtn.type = 'button';
  buyBtn.className = 'bcomp';
  buyBtn.style.width = 'auto';
  buyBtn.style.padding = '13px 28px';
  buyBtn.setAttribute('data-product', id);
  var pickVariant = function(){
    var v = (p.variants || []).filter(function(x){ return !currentFlavor || x.title === currentFlavor; })[0] || (p.variants || [])[0];
    return v;
  };
  var refreshBuy = function(){
    var v = pickVariant();
    var ok = v && v.available;
    buyBtn.disabled = !ok;
    buyBtn.textContent = ok ? 'Comprar' : 'Esgotado';
    buyBtn.style.opacity = ok ? '1' : '.55';
    buyBtn.style.cursor = ok ? 'pointer' : 'not-allowed';
  };
  refreshBuy();
  flavorsEl.addEventListener('click', function(){ setTimeout(function(){ refreshBuy(); var v = pickVariant(); if(v && v.img){ document.getElementById('pmodal-img').src = v.img; } }, 0); });
  buyBtn.onclick = function(){
    var v = pickVariant(); if(!v || !v.available) return;
    buyBtn.disabled = true; buyBtn.textContent = 'Adicionando…';
    fetch((window.Shopify && Shopify.routes ? Shopify.routes.root : '/') + 'cart/add.js', {
      method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify({ items: [{ id: v.id, quantity: 1 }] })
    }).then(function(r){ if(!r.ok) throw r; return r.json(); })
      .then(function(){ window.location.href = (window.Shopify && Shopify.routes ? Shopify.routes.root : '/') + 'cart'; })
      .catch(function(){ buyBtn.disabled = false; buyBtn.textContent = 'Tente de novo'; });
  };
  btnsEl.appendChild(buyBtn);

  // table toggle buttons
  var tablesEl = document.getElementById('pmodal-tables');
  tablesEl.innerHTML = '';
  p.tables.forEach(function(t, ti){
    var tblId = 'pmodal-table-' + String(id).replace(/[^a-zA-Z0-9]/g,'') + '-' + ti;
    var tbtn = document.createElement('button');
    tbtn.className = 'pmodal-table-btn';
    tbtn.textContent = t.label;
    tbtn.onclick = function(){
      var tbl = document.getElementById(tblId);
      var wasShown = tbl.classList.contains('show');
      tablesEl.querySelectorAll('.pmodal-table').forEach(function(x){ x.classList.remove('show'); });
      tablesEl.querySelectorAll('.pmodal-table-btn').forEach(function(x){ x.classList.remove('active'); });
      if(!wasShown){ tbl.classList.add('show'); tbtn.classList.add('active'); }
    };
    btnsEl.appendChild(tbtn);

    var table = document.createElement('table');
    table.className = 'pmodal-table';
    table.id = tblId;
    var cap = document.createElement('caption');
    cap.textContent = t.caption;
    table.appendChild(cap);
    t.rows.forEach(function(row){
      var tr = document.createElement('tr');
      var td1 = document.createElement('td'); td1.textContent = row[0];
      var td2 = document.createElement('td'); td2.textContent = row[1];
      tr.appendChild(td1); tr.appendChild(td2);
      table.appendChild(tr);
    });
    tablesEl.appendChild(table);
  });

  document.getElementById('pmodalOverlay').classList.add('show');
  document.body.classList.add('pmodal-lock');
}

function closeProductModal(){
  document.getElementById('pmodalOverlay').classList.remove('show');
  document.body.classList.remove('pmodal-lock');
}
document.getElementById('pmodalOverlay').addEventListener('click', function(e){
  if (e.target === this) closeProductModal();
});
document.addEventListener('keydown', function(e){
  if (e.key === 'Escape') closeProductModal();
});

// === Busca do cabeçalho ===
(function(){
  var input = document.getElementById('site-search-input');
  var resultsBox = document.getElementById('site-search-results');
  var searchBox = document.getElementById('site-search-box');
  if(!input || !resultsBox) return;

  function normalize(str){
    return (str||'').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }

  function renderResults(query){
    var q = normalize(query);
    if(!q){ resultsBox.classList.remove('show'); resultsBox.innerHTML=''; return; }
    var matches = [];
    for(var id in PRODUCTS){
      if(!PRODUCTS.hasOwnProperty(id)) continue;
      var p = PRODUCTS[id];
      if(p && p.variants && !p.variants.some(function(v){ return v.available; })) continue;
      if(p && p.name && normalize(p.name).indexOf(q) !== -1){
        matches.push({id:id, p:p});
      }
      if(matches.length >= 8) break;
    }
    if(matches.length === 0){
      resultsBox.innerHTML = '<div class="sr-empty">Nenhum produto encontrado</div>';
    } else {
      resultsBox.innerHTML = matches.map(function(m){
        var price = m.p.price || '';
        return '<div class="sr-item" data-id="'+m.id+'">'+
          '<img src="'+m.p.img+'" alt="">'+
          '<div class="sr-item-info"><div class="sr-item-name">'+m.p.name+'</div>'+
          '<div class="sr-item-price">'+price+'</div></div></div>';
      }).join('');
    }
    resultsBox.classList.add('show');
  }

  input.addEventListener('input', function(){ renderResults(input.value); });
  input.addEventListener('keydown', function(e){ if(e.key === 'Enter' && input.value.trim()){ window.location.href = '/search?type=product&q=' + encodeURIComponent(input.value.trim()); } });
  input.addEventListener('focus', function(){ if(input.value) renderResults(input.value); });

  resultsBox.addEventListener('click', function(e){
    var item = e.target.closest('.sr-item');
    if(!item) return;
    var id = item.getAttribute('data-id');
    resultsBox.classList.remove('show');
    input.value = '';
    if(PRODUCTS[id] && document.getElementById('pmodalOverlay')) openProductModal(id); else window.location.href = '/products/' + id;
  });

  document.addEventListener('click', function(e){
    if(searchBox && !searchBox.contains(e.target)){
      resultsBox.classList.remove('show');
    }
  });

  input.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ resultsBox.classList.remove('show'); input.blur(); }
  });
})();
