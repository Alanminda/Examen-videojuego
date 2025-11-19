// script.js - tienda demo que muestra ofertas (CheapShark API)
const API_BASE = 'https://www.cheapshark.com/api/1.0/deals';
let pageNumber = 0;
const pageSize = 30;

const storeFilter = document.getElementById('storeFilter');
const sortSelect = document.getElementById('sortSelect');
const searchInput = document.getElementById('searchInput');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const gamesGrid = document.getElementById('gamesGrid');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');
const modalClose = document.getElementById('modalClose');

function setLoading(show){ loadingEl.classList.toggle('hidden', !show); }
function showError(msg){ errorEl.textContent = msg || 'Error al cargar los datos.'; errorEl.classList.remove('hidden'); }
function hideError(){ errorEl.classList.add('hidden'); }
function clearGrid(){ gamesGrid.innerHTML = ''; }

function storeNameFromId(id){
  const map = { '1':'Steam','3':'GOG','7':'Epic','11':'Humble' };
  return map[id] || `Store ${id}`;
}

function createCard(deal){
  const el = document.createElement('article');
  el.className = 'card';

  const img = document.createElement('img');
  img.src = deal.thumb || '';
  img.alt = deal.title || 'Juego';
  img.loading = 'lazy';
  img.onerror = ()=>{ img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="100%" height="100%" fill="%230b1220"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239aa4b2" font-size="18">Sin imagen</text></svg>' };

  const h3 = document.createElement('h3'); h3.textContent = deal.title;

  const prices = document.createElement('div'); prices.className='prices';
  const sale = document.createElement('div'); sale.className='sale'; sale.textContent = `$${deal.salePrice}`;
  const normal = document.createElement('div'); normal.className='normal'; normal.textContent = `$${deal.normalPrice}`;
  const savings = document.createElement('div'); savings.className='savings'; savings.textContent = deal.savings ? `${deal.savings}%` : '';
  prices.appendChild(sale); prices.appendChild(normal); prices.appendChild(savings);

  const footer = document.createElement('div'); footer.style.display='flex'; footer.style.justifyContent='space-between'; footer.style.alignItems='center';
  const btn = document.createElement('button'); btn.className='btn'; btn.textContent='Ver detalle'; btn.addEventListener('click', ()=> openModal(deal));
  const storeSpan = document.createElement('div'); storeSpan.textContent = storeNameFromId(deal.storeID); storeSpan.style.opacity=0.8; storeSpan.style.fontSize='0.9rem';
  footer.appendChild(storeSpan); footer.appendChild(btn);

  el.appendChild(img); el.appendChild(h3); el.appendChild(prices); el.appendChild(footer);
  return el;
}

function renderDealsList(deals, append=false){
  if(!append) clearGrid();
  deals.forEach(d=>{ gamesGrid.appendChild(createCard(d)); });
}

function openModal(deal){
  modalContent.innerHTML='';
  const body = document.createElement('div'); body.className='body';
  const img = document.createElement('img'); img.className='thumb'; img.src=deal.thumb; img.alt=deal.title; img.onerror=()=>{};
  const info = document.createElement('div'); info.className='info';
  const h2 = document.createElement('h2'); h2.textContent = deal.title;
  const p = document.createElement('p'); p.innerHTML = `Oferta: <strong>$${deal.salePrice}</strong> — Normal: $${deal.normalPrice} — Ahorro: ${deal.savings}%`;
  const link = document.createElement('a'); link.href = `https://www.cheapshark.com/redirect?dealID=${deal.dealID}`; link.target='_blank'; link.rel='noopener'; link.className='btn'; link.style.display='inline-block'; link.style.marginTop='10px'; link.textContent='Ir a la tienda';
  info.appendChild(h2); info.appendChild(p); info.appendChild(link);
  body.appendChild(img); body.appendChild(info);
  modalContent.appendChild(body);
  modal.classList.remove('hidden');
}

modalClose.addEventListener('click', ()=> modal.classList.add('hidden'));
modal.addEventListener('click',(e)=>{ if(e.target===modal) modal.classList.add('hidden'); });

async function fetchDeals({append=false} = {}){
  setLoading(true); hideError();
  try{
	const params = new URLSearchParams({ pageNumber:String(pageNumber), pageSize:String(pageSize) });
	if(storeFilter.value) params.set('storeID', storeFilter.value);
	if(searchInput.value) params.set('title', searchInput.value);
	const url = `${API_BASE}?${params.toString()}`;
	const res = await fetch(url);
	if(!res.ok) throw new Error('HTTP '+res.status);
	let data = await res.json();
	if(!Array.isArray(data)) throw new Error('Respuesta inesperada');
	
	// Aplicar orden si se seleccionó
	if(sortSelect.value){
	  if(sortSelect.value === 'salePrice_asc'){
		data.sort((a,b) => parseFloat(a.salePrice) - parseFloat(b.salePrice));
	  }else if(sortSelect.value === 'salePrice_desc'){
		data.sort((a,b) => parseFloat(b.salePrice) - parseFloat(a.salePrice));
	  }
	}
	
	renderDealsList(data, append);
  }catch(err){ console.error(err); showError('No se pudo cargar. Comprueba conexión.'); }
  finally{ setLoading(false); }
}

loadMoreBtn.addEventListener('click', async ()=>{ pageNumber++; await fetchDeals({append:true}); });
storeFilter.addEventListener('change', async ()=>{ pageNumber=0; await fetchDeals({append:false}); });
sortSelect.addEventListener('change', async ()=>{ pageNumber=0; await fetchDeals({append:false}); });
searchInput.addEventListener('keydown', async (e)=>{ if(e.key==='Enter'){ pageNumber=0; await fetchDeals({append:false}); } });

// Inicio
fetchDeals();
