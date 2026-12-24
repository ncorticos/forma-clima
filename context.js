/* Contexto · Adaptado de Architecture Advisor 2 PL, de Nuno Cortiços.
   https://github.com/ncorticos/architecture-advisor-2-pl
   O mapa, indicadores e referências seguem as rotinas de contexto da aplicação. */
(function(){
'use strict';
const RAD=Math.PI/180,DEG=180/Math.PI,SANS='Inter, Arial, sans-serif',MONO='Inter, Arial, sans-serif';
const SY=(en,pt)=>pt;
const fmt=(value,digits=1)=>Number.isFinite(value)?value.toLocaleString('pt-PT',{minimumFractionDigits:digits,maximumFractionDigits:digits}):'—';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function el(tag,attrs={}){
 const node=document.createElement(tag);
 for(const [key,value] of Object.entries(attrs)){
  if(key==='text')node.textContent=value;
  else if(key==='html')node.innerHTML=value;
  else if(key==='style')node.style.cssText=value;
  else if(key==='class')node.className=value;
  else if(key==='onclick')node.addEventListener('click',value);
  else node.setAttribute(key,value);
 }
 return node;
}
function inPoly(x,y,P){let inside=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
const cdCompass=a=>['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'][Math.round((a%360+360)%360/22.5)%16];
const overpassEndpoints=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
async function overpass(query){
 // The public endpoints are tried in succession, never all at once for one query.
 for(const endpoint of overpassEndpoints){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),22000);
  try{const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(query),signal:ctrl.signal});if(!response.ok)throw Error(response.status);const json=await response.json();if(!Array.isArray(json.elements)||json.remark)throw Error('Cobertura incompleta');return json;}
  catch(error){}finally{clearTimeout(timer);}
 }
 throw Error('Cartografia temporariamente indisponível');
}
const waterCache=new Map();
function placeWaterGreen(lat,lon){
 if(Math.abs(lat)>89.99)return Promise.reject(Error('Cartografia polar indisponível'));
 const key=lat.toFixed(5)+','+lon.toFixed(5);
 if(!waterCache.has(key))waterCache.set(key,placeWaterGreenRead(lat,lon).catch(error=>{waterCache.delete(key);throw error}));
 return waterCache.get(key);
}
const SY_HOURS={};
function contextDailyDate(date,high,low){
 if(!Number.isFinite(high)||!Number.isFinite(low)||high < -100||high>75||low < -100||low>75||high<low)return null;
 const compact=date.replace(/-/g,''),y=+compact.slice(0,4),m=+compact.slice(4,6),day=+compact.slice(6,8);
 const leap=Date.UTC(y+1,0,1)-Date.UTC(y,0,1)>365*86400000;
 const j=(Date.UTC(y,m-1,day)-Date.UTC(y,0,1))/86400000;
 if(leap&&j===59)return null;
 return {y,d:leap&&j>59?j-1:j,mx:high,mn:low};
}
async function fetchClimateJSON(url){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),22000);
 try{const response=await fetch(url,{signal:ctrl.signal});if(!response.ok)throw Error(response.status);return await response.json()}
 finally{clearTimeout(timer)}
}
async function historicalDays(S){
 const ll='latitude='+S.lat.toFixed(3)+'&longitude='+S.lon.toFixed(3);
 try{
  // Daily maxima and minima are the 24-hour extremes of the same reanalysis.
  const j=await fetchClimateJSON('https://archive-api.open-meteo.com/v1/archive?'+ll+'&start_date=2015-01-01&end_date=2024-12-31&daily=temperature_2m_max,temperature_2m_min&timezone=auto&models=era5_land');
  const d=j.daily;if(!Array.isArray(d?.time)||d.time.length<3500)throw Error('Série incompleta');
  const days=d.time.map((date,i)=>contextDailyDate(date,d.temperature_2m_max[i],d.temperature_2m_min[i])).filter(Boolean);
  if(days.length<3300)throw Error('Série insuficiente');
  return {days,source:'ERA5-Land · Open-Meteo',method:'Máximas e mínimas diárias da reanálise ERA5-Land, no horário local.'};
 }catch(error){
  // POWER provides an independent daily reanalysis when the European API is busy.
  const j=await fetchClimateJSON('https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN&community=RE&'+ll+'&start=20150101&end=20241231&format=JSON');
  const data=j.properties?.parameter;if(!data?.T2M_MAX||!data?.T2M_MIN)throw Error('Série indisponível');
  const days=Object.entries(data.T2M_MAX).map(([date,high])=>contextDailyDate(date,high,data.T2M_MIN[date])).filter(Boolean);
  if(days.length<3300)throw Error('Série insuficiente');
  return {days,source:'NASA POWER · MERRA-2',method:'Máximas e mínimas diárias NASA POWER (MERRA-2), no tempo solar local. Fonte alternativa de grelha regional.'};
 }
}
function synHours(S){
 const key=(+S.lat).toFixed(2)+','+(+S.lon).toFixed(2);
 if(SY_HOURS[key])return SY_HOURS[key];
 const storage='forma-context-daily-2015-2024-v2:'+key,rec=SY_HOURS[key]={pending:true};
 try{const cached=JSON.parse(localStorage.getItem(storage)||'null');if(cached?.days?.length>=3300&&cached.source){Object.assign(rec,cached,{n:cached.days.length,pending:false});return rec}}catch(error){}
 historicalDays(S).then(data=>{Object.assign(rec,data,{n:data.days.length,pending:false});try{localStorage.setItem(storage,JSON.stringify(data))}catch(error){}}).catch(()=>{rec.failed=true;rec.pending=false});
 return rec;
}

async function placeWaterGreenRead(lat, lon) {
  const a = '(around:1500,' + lat.toFixed(6) + ',' + lon.toFixed(6) + ')', dy = 1600 / 111320, dx = 1600 / (111320 * Math.cos(lat * RAD));
  /* the shapes clipped to the map's square, so an estuary or a forest does not come whole */
  const bb = [lat - dy, lon - dx, lat + dy, lon + dx].map(v => v.toFixed(5)).join(',');
  const q = '[out:json][timeout:25];(way["natural"="water"]' + a + ';relation["natural"="water"]' + a + ';way["landuse"="reservoir"]' + a + ';'
    + 'way["waterway"~"^(river|canal|riverbank)$"]' + a + ';way["natural"="wetland"]' + a + ';way["natural"~"^(wood|scrub)$"]' + a + ';'
    + 'way["landuse"="forest"]' + a + ';relation["landuse"="forest"]' + a + ';relation["natural"="wood"]' + a + ';);out geom(' + bb + ') qt;';
  const js = await overpass(q);
  const kx = 111320 * Math.cos(lat * RAD), ky = 111320, loc = g => g.map(o => [(o.lon - lon) * kx, (o.lat - lat) * ky]);
  const water = [], green = [];
  (js.elements || []).forEach(e => {
    const tg = e.tags || {}, isW = tg.natural === 'water' || tg.landuse === 'reservoir' || tg.waterway === 'riverbank', isR = tg.waterway === 'river' || tg.waterway === 'canal';
    const kind = isW || isR ? water : green;
    /* clipped to the square, a shape comes with gaps (null) where it leaves it: each run is kept as a line */
    const add = (geo, line) => { if (!Array.isArray(geo)) return; const cut = geo.some(o => !o), runs = [[]];
      geo.forEach(o => o ? runs[runs.length - 1].push(o) : runs.push([]));
      runs.forEach(r => { if (r.length < 2) return; const f = { pts:loc(r), line:line || cut || r.length < 4 };
        if (kind === green) { f.k = tg.natural === 'scrub' ? 'scrub' : tg.natural === 'wetland' ? 'wet' : 'wood';
          if (tg.leaf_type) f.lt = String(tg.leaf_type).slice(0, 14); if (tg.leaf_cycle) f.lc = String(tg.leaf_cycle).slice(0, 14); }
        /* a garden pond or a clump of trees is not the water or the wood that changes the air: under 2000 m² (water) or 1000 m² (green) it is left out */
        if (!f.line) { let A = 0; f.pts.forEach((q, i) => { const w = f.pts[(i + 1) % f.pts.length]; A += q[0] * w[1] - w[0] * q[1]; }); if (Math.abs(A) / 2 < (kind === water ? 2000 : 1000)) return; }
        kind.push(f); }); };
    if (e.type === 'way') add(e.geometry, isR);
    else if (Array.isArray(e.members)) e.members.forEach(m => { if (m.role !== 'inner') add(m.geometry, true); });
  });
  /* the distance from the house (the origin) to the nearest of each: nought inside a closed shape */
  const segD = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy, u = L ? clamp(-(p[0] * dx + p[1] * dy) / L, 0, 1) : 0; return Math.hypot(p[0] + u * dx, p[1] + u * dy); };
  const inside = P => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > 0) !== (P[j][1] > 0) && 0 < (P[j][0] - P[i][0]) * (0 - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const near = L => { let d = Infinity; L.forEach(f => { if (!f.line && inside(f.pts)) d = 0; for (let i = 1; i < f.pts.length; i++) d = Math.min(d, segD(f.pts[i - 1], f.pts[i])); }); return isFinite(d) && d <= 1500 ? d : null; };
  const o = { water, green, dW:near(water), dG:near(green) };
  const sc = (d, d0) => d === null ? 20 : d <= d0 ? 100 : Math.round(Math.max(30, 100 - (d - d0) / (1500 - d0) * 70));
  o.sc = Math.max(sc(o.dW, 300), sc(o.dG, 150));
  return o;
}

const CD_TER = {};
function cdTerrain(S, onReady) {
  if(Math.abs(S.lat)>89.99)return {pending:false,failed:true};
  const key = (+S.lat).toFixed(4) + ',' + (+S.lon).toFixed(4);
  if (CD_TER[key]) return CD_TER[key];
  try { const c = JSON.parse(localStorage.getItem('aa2-cd-ter:' + key) || 'null'); if (c) return (CD_TER[key] = c); } catch (e) {}
  const rec = CD_TER[key] = { pending:true }, la = [], lo = [], cl = Math.cos(S.lat * RAD);
  const at = (r, a) => { la.push((+S.lat + r * Math.cos(a * RAD) / 111320).toFixed(5)); lo.push((+S.lon + r * Math.sin(a * RAD) / (111320 * cl)).toFixed(5)); };
  at(0, 0); for (let a = 0; a < 360; a += 45) at(60, a); for (let a = 0; a < 360; a += 45) at(500, a);
  fetch('https://api.open-meteo.com/v1/elevation?latitude=' + la.join(',') + '&longitude=' + lo.join(','))
    .then(r => r.json()).then(j => { const z = j && j.elevation; if (!Array.isArray(z) || z.length < 17 || z.some(v => !isFinite(v))) throw new Error('dem');
      let gx = 0, gy = 0; for (let k = 0; k < 8; k++) { const a = k * 45 * RAD, dz = z[1 + k] - z[0]; gx += dz * Math.sin(a); gy += dz * Math.cos(a); }
      gx /= 4 * 60; gy /= 4 * 60;   // least squares on the ring: Σ sin² = 4
      const ring = z.slice(9, 17), tpi = z[0] - ring.reduce((a, b) => a + b, 0) / 8;
      Object.assign(rec, { z0:z[0], slope:Math.atan(Math.hypot(gx, gy)) * DEG, aspect:(Math.atan2(-gx, -gy) * DEG + 360) % 360, tpi, pending:false });
      try { localStorage.setItem('aa2-cd-ter:' + key, JSON.stringify(rec)); } catch (e) {}
    }).catch(() => { rec.failed = true; rec.pending = false; }).then(() => { if (onReady) onReady(); });
  return rec;
}

/** The Local Climate Zone of the neighbourhood (Stewart & Oke, 2012), from the buildings of OpenStreetMap within 100 m —
    their share of the ground and their mean height — and the heat island it typically adds on a calm, clear night. */
const CD_LCZ = [
  { k:'1', n:['Compact high-rise', 'Compacta de edifícios altos', 'Zwarta wysoka'], uhi:4.0, a:0.33 },
  { k:'2', n:['Compact mid-rise', 'Compacta de altura média', 'Zwarta średniowysoka'], uhi:3.0, a:0.30 },
  { k:'3', n:['Compact low-rise', 'Compacta de edifícios baixos', 'Zwarta niska'], uhi:2.5, a:0.28 },
  { k:'5', n:['Open mid-rise', 'Aberta de altura média', 'Otwarta średniowysoka'], uhi:1.8, a:0.25 },
  { k:'6', n:['Open low-rise', 'Aberta de edifícios baixos', 'Otwarta niska'], uhi:1.2, a:0.22 },
  { k:'9', n:['Sparsely built', 'Edificação dispersa', 'Rozproszona zabudowa'], uhi:0.6, a:0.18 },
  { k:'D', n:['Low plants (open land)', 'Vegetação baixa (campo aberto)', 'Niska roślinność (teren otwarty)'], uhi:0.0, a:0.15 }];
function cdLcz(nbs) {
  const R = 100; let A = 0, AH = 0;
  nbs.forEach(b => { if (Math.hypot(b.cx, b.cy) > R + b.r) return; const a = Math.abs(b.area) * (Math.hypot(b.cx, b.cy) <= R ? 1 : 0.5); A += a; AH += a * b.h; });
  const lp = A / (Math.PI * R * R), H = A ? AH / A : 0;
  const k = lp >= 0.4 ? (H > 25 ? '1' : H > 10 ? '2' : '3') : lp >= 0.2 ? (H > 10 ? '5' : '6') : lp >= 0.07 ? '9' : 'D';
  return Object.assign({ lp, H }, CD_LCZ.find(z => z.k === k));
}

function cdSvf(nbs, x, y) {
  const top = new Float32Array(36);
  nbs.forEach(b => { const pts = b.pts.concat([[b.cx, b.cy]]); for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % b.pts.length] || p;
    for (let s = 0; s <= 4; s++) { const px = p[0] + (q[0] - p[0]) * s / 4 - x, py = p[1] + (q[1] - p[1]) * s / 4 - y, d = Math.hypot(px, py); if (d < 1) continue;
      const i = Math.floor(((Math.atan2(px, py) * DEG + 360) % 360) / 10) % 36, e = Math.atan(b.h / d); if (e > top[i]) top[i] = e; } } });
  return top.reduce((a, e) => a + Math.cos(e) * Math.cos(e), 0) / 36;
}


const MC_R = 500, MC_LC = {};
/** The land cover within 500 m: parks and grass, farmland, the built land by its use. Kept for the session. */
function mcLandCover(lat, lon) {
  const key = lat.toFixed(4) + ',' + lon.toFixed(4); if (MC_LC[key]) return MC_LC[key];
  const a = '(around:' + MC_R + ',' + lat.toFixed(6) + ',' + lon.toFixed(6) + ')', dy = (MC_R + 50) / 111320, dx = (MC_R + 50) / (111320 * Math.cos(lat * RAD));
  const bb = [lat - dy, lon - dx, lat + dy, lon + dx].map(v => v.toFixed(5)).join(',');
  const q = '[out:json][timeout:25];(way["leisure"~"^(park|garden|nature_reserve|golf_course|pitch)$"]' + a + ';relation["leisure"="park"]' + a + ';'
    + 'way["landuse"~"^(grass|meadow|farmland|orchard|vineyard|allotments|recreation_ground|cemetery|residential|commercial|retail|industrial|railway)$"]' + a + ';'
    + 'way["natural"~"^(grassland|heath|beach|sand|bare_rock)$"]' + a + ';way["amenity"="parking"]' + a + ';way["natural"="coastline"](around:1500,' + lat.toFixed(6) + ',' + lon.toFixed(6) + '););out geom qt;';
  const kx = 111320 * Math.cos(lat * RAD), ky = 111320;
  const rec = MC_LC[key] = { pending:true, list:[], coast:[] };
  /* a busy server: asked again after 15 s and after a minute */
  const ask = () => overpass(q);
  ask(0).then(js => {
    (js.elements || []).forEach(e => { const tg = e.tags || {}, lu = tg.landuse, le = tg.leisure, na = tg.natural;
      /* the sea is not a water area in OpenStreetMap but the coastline: its distance is what counts */
      if (na === 'coastline') { const P = (e.geometry || []).filter(Boolean).map(o => [(o.lon - lon) * kx, (o.lat - lat) * ky]); if (P.length >= 2) rec.coast.push(P); return; }
      const k = le === 'park' || le === 'garden' || le === 'nature_reserve' || le === 'golf_course' || /grass|meadow|recreation_ground|cemetery|allotments/.test(lu || '') || na === 'grassland' || na === 'heath' ? 'green'
        : /farmland|orchard|vineyard/.test(lu || '') ? 'farm' : lu === 'industrial' || lu === 'railway' ? 'ind' : lu === 'commercial' || lu === 'retail' || tg.amenity === 'parking' || le === 'pitch' ? 'paved'
        : lu === 'residential' ? 'res' : na === 'beach' || na === 'sand' || na === 'bare_rock' ? 'bare' : null;
      if (!k) return;
      const geos = e.type === 'way' ? [e.geometry] : (e.members || []).filter(m => m.role !== 'inner').map(m => m.geometry);
      geos.forEach(g => { if (!Array.isArray(g)) return; const P = g.filter(Boolean).map(o => [(o.lon - lon) * kx, (o.lat - lat) * ky]); if (P.length >= 3) rec.list.push({ k, P, bb:mcBB(P) }); }); });
    rec.pending = false; }).catch(() => { rec.pending = false; rec.failed = true; delete MC_LC[key]; }).then(() => { (rec.wait || []).forEach(f => { try { f(); } catch (e) {} }); rec.wait = []; });
  return rec;
}
const mcBB = P => { const B = [Infinity, Infinity, -Infinity, -Infinity]; P.forEach(q => { B[0] = Math.min(B[0], q[0]); B[1] = Math.min(B[1], q[1]); B[2] = Math.max(B[2], q[0]); B[3] = Math.max(B[3], q[1]); }); return B; };
/** The day's highest and lowest from the ten years of hours, and what they make of each year: hot days (≥ 30 °C), very
    hot (≥ 35), tropical nights (lowest ≥ 20), frost (lowest < 0) and ice days (highest < 0); heat waves two ways — at
    least three days running at 30 °C or more, and the WMO's relative one, at least six days running 5 K above the
    decade's own mean for that day — and cold spells, at least three days running with the highest below 0 °C. */
function mcHeat(Hr) {
  const D=Hr.days.slice().sort((a,b)=>a.y-b.y||a.d-b.d);
  const sum = new Float64Array(365), cnt = new Uint16Array(365); D.forEach(o => { sum[o.d] += o.mx; cnt[o.d]++; });
  const base = Array.from(sum, (s, i) => cnt[i] ? s / cnt[i] : NaN), sm = base.map((_, i) => { let s = 0, c = 0; for (let k = -7; k <= 7; k++) { const v = base[(i + k + 365) % 365]; if (isFinite(v)) { s += v; c++; } } return c ? s / c : NaN; });
  const years = [...new Set(D.map(o => o.y))].filter(y => D.filter(o => o.y === y).length >= 330);
  const per = years.map(y => { const Y = D.filter(o => o.y === y), r = { y, hot:0, vhot:0, trop:0, frost:0, ice:0, hw:0, hwDays:0, longest:0, hwdi:0, cold:0, max:-99, min:99, mns:[] };
    let run = 0, rRun = 0, cRun = 0;
    const close = () => { if (run >= 3) { r.hw++; r.hwDays += run; r.longest = Math.max(r.longest, run); } run = 0; }, closeR = () => { if (rRun >= 6) r.hwdi++; rRun = 0; }, closeC = () => { if (cRun >= 3) r.cold++; cRun = 0; };
    Y.forEach((o, i) => { const prev = Y[i - 1]; if (!prev || o.d !== prev.d + 1) { close(); closeR(); closeC(); }
      if (o.mx >= 30) r.hot++; if (o.mx >= 35) r.vhot++; if (o.mn >= 20) r.trop++; if (o.mn < 0) r.frost++; if (o.mx < 0) r.ice++; r.max = Math.max(r.max, o.mx); r.min = Math.min(r.min, o.mn); r.mns.push(o.mn);
      if (o.mx >= 30) run++; else close(); if (isFinite(sm[o.d]) && o.mx >= sm[o.d] + 5) rRun++; else closeR(); if (o.mx < 0) cRun++; else closeC(); });
    close(); closeR(); closeC(); return r; });
  const avg = k => per.length ? per.reduce((a, r) => a + r[k], 0) / per.length : NaN;
  return { per, n:per.length, avg, pHw:per.length ? per.filter(r => r.hw > 0).length / per.length : NaN, pHwdi:per.length ? per.filter(r => r.hwdi > 0).length / per.length : NaN,
    pCold:per.length ? per.filter(r => r.cold > 0).length / per.length : NaN, max:Math.max(...per.map(r => r.max)), min:Math.min(...per.map(r => r.min)), longest:Math.max(0, ...per.map(r => r.longest)) };
}
/** What stands within a walk of the plot (OpenStreetMap, 500 m): culture, schools, health, public services, shops and
    markets, food and drink, offices, sport and play; the stops of buses, trams, trains and the metro; the cycleways and
    the paths for walking. Kept for the session. */
const MC_AM = {}, MC_SHOW = { lc:true, svc:true, mov:true }, MC_SEL = new Set();  // o que se escolheu na legenda; vazio = tudo
const MC_CAT = {
  cult:{ c:'#7C3AED', g:'C', n:['Culture', 'Cultura', 'Kultura'] }, edu:{ c:'#EA580C', g:'E', n:['Schools', 'Escolas', 'Szkoły'] },
  health:{ c:'#DC2626', g:'+', n:['Health', 'Saúde', 'Zdrowie'] }, pub:{ c:'#1E3A8A', g:'P', n:['Public services', 'Serviços públicos', 'Usługi publiczne'] },
  shop:{ c:'#DB2777', g:'S', n:['Shops and markets', 'Comércio e mercados', 'Sklepy i targi'] }, food:{ c:'#92400E', g:'R', n:['Food and drink', 'Restauração', 'Gastronomia'] },
  off:{ c:'#475569', g:'O', n:['Offices', 'Escritórios', 'Biura'] }, sport:{ c:'#15803D', g:'D', n:['Sport and play', 'Desporto e recreio', 'Sport i rekreacja'] },
  stop:{ c:'#0369A1', g:'T', n:['Transport stops', 'Paragens de transporte', 'Przystanki'] } };
function mcCat(tg) {
  const a = tg.amenity, sh = tg.shop, of = tg.office, le = tg.leisure, rw = tg.railway, hw = tg.highway, pt = tg.public_transport;
  if (hw === 'bus_stop' || pt === 'platform' || pt === 'station' || /^(station|halt|tram_stop|subway_entrance)$/.test(rw || '')) return 'stop';
  if (/^(theatre|cinema|arts_centre|library|concert_hall)$/.test(a || '') || tg.tourism === 'museum' || tg.tourism === 'gallery') return 'cult';
  if (/^(school|kindergarten|university|college|childcare)$/.test(a || '')) return 'edu';
  if (/^(hospital|clinic|doctors|dentist|pharmacy)$/.test(a || '')) return 'health';
  if (/^(townhall|police|fire_station|post_office|courthouse|community_centre|social_facility)$/.test(a || '') || of === 'government') return 'pub';
  if (sh || a === 'marketplace') return 'shop';
  if (/^(restaurant|cafe|bar|pub|fast_food)$/.test(a || '')) return 'food';
  if (of) return 'off';
  if (/^(sports_centre|playground|fitness_centre|swimming_pool|stadium)$/.test(le || '')) return 'sport';
  return null;
}
function mcAmen(lat, lon) {
  const key = lat.toFixed(4) + ',' + lon.toFixed(4); if (MC_AM[key]) return MC_AM[key];
  const a = '(around:' + MC_R + ',' + lat.toFixed(6) + ',' + lon.toFixed(6) + ')';
  const q = '[out:json][timeout:30];(nwr["amenity"~"^(theatre|cinema|arts_centre|library|concert_hall|school|kindergarten|university|college|childcare|hospital|clinic|doctors|dentist|pharmacy|townhall|police|fire_station|post_office|courthouse|community_centre|social_facility|marketplace|restaurant|cafe|bar|pub|fast_food)$"]' + a + ';'
    + 'nwr["shop"]' + a + ';nwr["office"]' + a + ';nwr["tourism"~"^(museum|gallery)$"]' + a + ';nwr["leisure"~"^(sports_centre|playground|fitness_centre|swimming_pool|stadium)$"]' + a + ';'
    + 'node["highway"="bus_stop"]' + a + ';node["public_transport"="platform"]' + a + ';nwr["railway"~"^(station|halt|tram_stop|subway_entrance)$"]' + a + ';);out center qt;'
    + 'way["highway"~"^(cycleway|footway|pedestrian|path|steps|living_street)$"]' + a + ';out geom qt;';
  const kx = 111320 * Math.cos(lat * RAD), ky = 111320, rec = MC_AM[key] = { pending:true, pois:[], paths:[] };
  const ask = () => overpass(q);
  ask(0).then(js => {
    (js.elements || []).forEach(e => { const tg = e.tags || {};
      if (e.type === 'way' && Array.isArray(e.geometry) && /^(cycleway|footway|pedestrian|path|steps|living_street)$/.test(tg.highway || '')) {
        const cyc = tg.highway === 'cycleway' || tg.bicycle === 'designated', P = e.geometry.filter(Boolean).map(o => [(o.lon - lon) * kx, (o.lat - lat) * ky]);
        if (P.length >= 2) rec.paths.push({ k:cyc ? 'cycle' : 'foot', P }); return; }
      const k = mcCat(tg), c = e.center || (isFinite(e.lat) ? e : null); if (!k || !c) return;
      const m = k === 'stop' ? (tg.railway === 'subway_entrance' || tg.subway === 'yes' ? 'M' : tg.railway === 'tram_stop' || tg.tram === 'yes' ? 'T' : /station|halt/.test(tg.railway || '') || tg.train === 'yes' ? 'R' : 'B') : null;
      const x = (c.lon - lon) * kx, y = (c.lat - lat) * ky;
      /* a stop is often drawn twice (the pole and the platform): one within 25 m of the same kind is the same stop */
      if (k === 'stop' && rec.pois.some(p => p.k === 'stop' && p.m === m && Math.hypot(p.x - x, p.y - y) < 25)) return;
      rec.pois.push({ k, m, x, y, n:String(tg.name || '').slice(0, 40) }); });
    rec.pending = false; }).catch(() => { rec.pending = false; rec.failed = true; delete MC_AM[key]; })
    .then(() => { (rec.wait || []).forEach(f => { try { f(); } catch (e) {} }); rec.wait = []; });
  return rec;
}
function buildMicroclimate(host, options) {
  const S=options.site,lat=+S.lat,lon=+S.lon,cl=Math.cos(lat*RAD),px=0,py=0;
  const ENV={nb:true},NB={status:'loading'};
  const drawingStatus=()=>options.buildings().status;
  const root = host.appendChild(el('div', { class:'mc contextGrid287' }));
  const left = root.appendChild(el('div')), right = root.appendChild(el('div'));
  const sw = left.appendChild(el('div', { style:'display:flex;flex-wrap:wrap;gap:4px 14px;margin:0 0 6px;font-size:12px' }));
  [['lc', SY('Land cover', 'Ocupação do solo', 'Pokrycie terenu')], ['svc', SY('Services', 'Serviços e equipamentos', 'Usługi')], ['mov', SY('Transport and paths', 'Transportes e percursos', 'Transport i ścieżki')]].forEach(([k, l]) => {
    const lb = sw.appendChild(el('label', { style:'display:inline-flex;align-items:center;gap:5px;cursor:pointer' })), cb = lb.appendChild(el('input', { type:'checkbox' })); cb.checked = MC_SHOW[k]; cb.addEventListener('change', () => { MC_SHOW[k] = cb.checked; draw(); }); lb.appendChild(el('span', { text:l })); });
  const W = 560, cv = left.appendChild(el('canvas', { style:'width:100%;max-width:' + W + 'px;aspect-ratio:1;border:1px solid var(--line,#e3e6e2);border-radius:6px;background:#F4F2EC' }));
  const legend = left.appendChild(el('div', { style:'font-size:11.5px;line-height:1.7;color:var(--muted,#7b838b);margin:6px 0 0' }));
  const tbl = right.appendChild(el('div'));
  const heatBox = host.appendChild(el('div', { style:'margin:22px 0 0' }));
  const refs = host.appendChild(el('details', { style:'margin:16px 0 0;font-size:12px' }));
  const WG = { o:null };
  const readWG = k => placeWaterGreen(lat, lon).then(o => { WG.o = o; }, () => { WG.o = { failed:true }; if (k < 2) setTimeout(() => { if (root.isConnected) { WG.o = null; readWG(k + 1); draw(); } }, k ? 60000 : 20000); }).then(() => { if (root.isConnected) draw(); });
  readWG(0);
  const AM = mcAmen(lat, lon); if (AM.pending) (AM.wait = AM.wait || []).push(() => { if (root.isConnected) draw(); });
  const LC = mcLandCover(lat, lon); if (LC.pending) (LC.wait = LC.wait || []).push(() => { if (root.isConnected) draw(); });
  const TER = cdTerrain(S, () => { if (root.isConnected) draw(); });
  let Hr = synHours(S), hrTries = 0;
  const waitHr = () => { const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); if (!Hr.pending) { clearInterval(iv); draw(); drawHeat(); if (Hr.failed && hrTries < 2) setTimeout(rereadHr, hrTries ? 60000 : 20000); } }, 1000); };
  /* Open-Meteo refuses when busy: the ten years asked again, after 20 s and after a minute, or at the student's word */
  const rereadHr = () => { if (!root.isConnected || !Hr.failed) return; hrTries++; delete SY_HOURS[(+S.lat).toFixed(2) + ',' + (+S.lon).toFixed(2)]; Hr = synHours(S); drawHeat(); waitHr(); };
  if (Hr.pending || Hr.failed) { if (Hr.failed) rereadHr(); else waitHr(); }
  // The actual map and the Context panel share the same OSM/OpenFreeMap building geometry.
  const nbs=()=>{
    const source=options.buildings();NB.status=source.status;
    return source.items.map(item=>{
      const P=item.ring, B=mcBB(P);let a=0;
      P.forEach((q,i)=>{const r=P[(i+1)%P.length];a+=q[0]*r[1]-r[0]*q[1]});
      const cx=(B[0]+B[2])/2,cy=(B[1]+B[3])/2,r=Math.hypot(B[2]-B[0],B[3]-B[1])/2;
      return {P,pts:P,h:item.h,area:a/2,bb:B,cx,cy,r};
    }).filter(b=>Math.hypot(b.cx,b.cy)<=170+b.r&&!inPoly(0,0,b.P));
  };
  /* the share of each cover within a radius of the plot, sampled every 10 m: the water and the woods (as on Place), the
     land cover, the buildings' own footprints over it */
  const shares = (R, B,tiles) => { const o = { water:0, wood:0, green:0, farm:0, built:0, n:0 }, wg = WG.o && !WG.o.failed ? WG.o : tiles.wg;
    const closed = L => (L || []).filter(f => !f.line).map(f => ({ P:f.pts, bb:f.bb || (f.bb = mcBB(f.pts)) })), Wt = closed(wg && wg.water), Wd = closed(wg && wg.green), lc = (LC.pending||LC.failed?tiles.land:LC.list).slice().sort((a,b)=>['green','farm','paved','ind','bare','res'].indexOf(a.k)-['green','farm','paved','ind','bare','res'].indexOf(b.k));
    const built=tiles.complete?tiles.built.map(P=>({P,bb:mcBB(P)})):B;
    const hit = (L, x, y) => L.some(f => x >= f.bb[0] && x <= f.bb[2] && y >= f.bb[1] && y <= f.bb[3] && inPoly(x, y, f.P));
    for (let x = -R; x <= R; x += 10) for (let y = -R; y <= R; y += 10) { if (x * x + y * y > R * R) continue; const X = x + px, Y = y + py; o.n++;
      if (hit(Wt, X, Y)) o.water++; else if (built.some(b => X >= b.bb[0] + px && X <= b.bb[2] + px && Y >= b.bb[1] + py && Y <= b.bb[3] + py && inPoly(X, Y, b.P))) o.built++;
      else if (hit(Wd, X, Y)) o.wood++; else { const f = lc.find(f => X >= f.bb[0] && X <= f.bb[2] && Y >= f.bb[1] && Y <= f.bb[3] && inPoly(X, Y, f.P));
        if (f) { if (f.k === 'green') o.green++; else if (f.k === 'farm') o.farm++; else if (f.k === 'ind' || f.k === 'paved') o.built += 0.7; } } }
    ['water', 'wood', 'green', 'farm', 'built'].forEach(k => o[k] = o.n ? o[k] / o.n : 0); return o; };
  const COL = { water:'#8EC3E6', wood:'#7FAF6A', green:'#B9D99C', farm:'#EBE2B2', res:'#E4DED3', paved:'#D3CEC6', ind:'#CFC6D6', bare:'#EFE6D0', bld:'#6B7480' };
  /* carregar na legenda mostra só o que se escolheu (várias ao mesmo tempo); «Ver tudo» limpa */
  legend.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (!k) MC_SEL.clear(); else if (!MC_SEL.delete(k)) MC_SEL.add(k);
    draw(); legend.querySelector('[data-k="' + k + '"]')?.focus(); });
  legend.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.k !== undefined) { e.preventDefault(); e.target.click(); } });
  const show = (k, group) => MC_SEL.size ? MC_SEL.has(k) : MC_SHOW[group];
  const chip = (k, mark, label) => '<span role="button" tabindex="0" data-k="' + k + '" aria-pressed="' + MC_SEL.has(k) + '" style="display:inline-flex;align-items:center;gap:4px;margin:0 4px 4px 0;padding:2px 7px;line-height:1.5;user-select:none;cursor:pointer;background:transparent;color:inherit;border-radius:12px;border:1px solid ' + (MC_SEL.has(k) ? 'currentColor' : 'transparent') + ';font-weight:' + (MC_SEL.has(k) ? 700 : 400) + ';opacity:' + (MC_SEL.size && !MC_SEL.has(k) ? .5 : 1) + '">' + mark + label + '</span>';
  function draw() {
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = W * dpr; const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = (W / 2 - 14) / MC_R, P2 = q => [W / 2 + (q[0] - px) * s, W / 2 - (q[1] - py) * s];
    const path = (P, close) => { ctx.beginPath(); P.forEach((q, i) => { const p = P2(q); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); if (close) ctx.closePath(); };
    ctx.fillStyle = '#F4F2EC'; ctx.fillRect(0, 0, W, W);
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, W / 2, MC_R * s, 0, 6.2832); ctx.clip(); ctx.fillStyle = '#FBFAF6'; ctx.fill();
    const tiles=options.tiles();
    const order = ['farm', 'res', 'paved', 'ind', 'bare', 'green']; order.filter(k => show(k, 'lc')).forEach(k => ((LC.pending||LC.failed)?tiles.land:LC.list).filter(f => f.k === k).forEach(f => { path(f.P, true); ctx.fillStyle = COL[k]; ctx.fill(); }));
    const wg=WG.o&&!WG.o.failed?WG.o:tiles.wg;
    if (wg) { if (show('wood', 'lc')) wg.green.forEach(f => { path(f.pts, !f.line); if (f.line) { ctx.strokeStyle = COL.wood; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = COL.wood; ctx.fill(); } });
      if (show('water', 'lc')) wg.water.forEach(f => { path(f.pts, !f.line); if (f.line) { ctx.strokeStyle = '#5DA2D3'; ctx.lineWidth = 3; ctx.stroke(); } else { ctx.fillStyle = COL.water; ctx.fill(); } }); }
    if (!MC_SEL.size || MC_SEL.has('water')) (LC.coast || []).forEach(P => { path(P, false); ctx.strokeStyle = '#3B82C4'; ctx.lineWidth = 3.5; ctx.stroke(); });
    if(tiles.available){ctx.lineCap='round';for(const road of tiles.roads){path(road.P,false);ctx.strokeStyle='#fbfaf6';ctx.lineWidth=road.major?4:2;ctx.stroke();}}
    const B = nbs(); if (!MC_SEL.size || MC_SEL.has('bld')) B.forEach(b => { path(b.P, true); ctx.fillStyle = MC_SHOW.svc ? '#8A929C' : COL.bld; ctx.fill(); });
    /* the paths for walking dotted, the cycleways in green */
    { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ((AM.pending||AM.failed)?tiles.paths:AM.paths).filter(p => p.k === 'foot' && show('foot', 'mov')).forEach(p => { path(p.P, false); ctx.save(); ctx.setLineDash([1.5, 3]); ctx.strokeStyle = '#6B5B45'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore(); });
      ((AM.pending||AM.failed)?tiles.paths:AM.paths).filter(p => p.k === 'cycle' && show('cycle', 'mov')).forEach(p => { path(p.P, false); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.6; ctx.stroke(); }); }
    const pin = (p, cat) => { const q = P2([p.x + 0, p.y + 0].map((v, i) => v)), C = MC_CAT[cat];
      if (cat === 'stop') { ctx.fillStyle = C.c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(q[0] - 6.5, q[1] - 6.5, 13, 13, 3); else ctx.rect(q[0] - 6.5, q[1] - 6.5, 13, 13); ctx.fill(); ctx.stroke(); }
      else { ctx.fillStyle = C.c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q[0], q[1], cat === 'food' || cat === 'shop' || cat === 'off' ? 4.6 : 6.2, 0, 6.2832); ctx.fill(); ctx.stroke(); }
      if (cat !== 'food' && cat !== 'shop' && cat !== 'off') { ctx.fillStyle = '#fff'; ctx.font = '700 8.5px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cat === 'stop' ? p.m : C.g, q[0], q[1] + 0.5); ctx.textBaseline = 'alphabetic'; } };
    const am = ((AM.pending||AM.failed)?tiles.pois:AM.pois).map(p => ({ ...p, x:p.x + px * 0, y:p.y }));
    ['off', 'food', 'shop', 'sport', 'pub', 'health', 'edu', 'cult'].filter(k => show(k, 'svc')).forEach(k => am.filter(p => p.k === k).forEach(p => pin(p, k)));
    if (show('stop', 'mov')) am.filter(p => p.k === 'stop').forEach(p => pin(p, 'stop'));
    ctx.restore();
    /* the rings: 100 m, the Local Climate Zone's; 250 m and 500 m, the cool reach of a park or of water */
    [[100, 'LCZ'], [250, '250 m'], [500, '500 m']].forEach(([r, l]) => { ctx.save(); ctx.setLineDash(r === 100 ? [] : [6, 5]); ctx.strokeStyle = r === 100 ? '#B45309' : 'rgba(40,50,60,.55)'; ctx.lineWidth = r === 100 ? 1.6 : 1;
      ctx.beginPath(); ctx.arc(W / 2, W / 2, r * s, 0, 6.2832); ctx.stroke(); ctx.restore();
      ctx.font = '600 10.5px ' + SANS; ctx.fillStyle = r === 100 ? '#B45309' : '#3b4651'; ctx.textAlign = 'left'; ctx.fillText(l, W / 2 + r * s * 0.71 + 4, W / 2 - r * s * 0.71 - 2); });
    ctx.fillStyle = '#B91C1C'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, W / 2, 5, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14171a'; ctx.font = '700 12px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('N', 22, 24); ctx.beginPath(); ctx.moveTo(22, 30); ctx.lineTo(17, 44); ctx.lineTo(22, 40); ctx.lineTo(27, 44); ctx.closePath(); ctx.fill();
    ctx.fillRect(14, W - 20, 100 * s, 2.5); ctx.font = '10px ' + SANS; ctx.textAlign = 'left'; ctx.fillText('100 m', 14, W - 26);
    ctx.textAlign = 'right'; ctx.fillStyle = '#6b7280'; ctx.font = '9.5px ' + SANS; ctx.fillText(SY('© OpenStreetMap contributors', '© contribuidores do OpenStreetMap', '© współtwórcy OpenStreetMap'), W - 8, W - 8);
    legend.innerHTML = [['water', SY('water', 'água', 'woda')], ['wood', SY('woods, scrub', 'mata, matos', 'las, zarośla')], ['green', SY('parks, grass, cemeteries', 'parques, relva, cemitérios', 'parki, trawniki, cmentarze')], ['farm', SY('farmland, orchards', 'cultivo, pomares', 'pola, sady')],
      ['res', SY('residential land', 'solo residencial', 'zabudowa mieszkaniowa')], ['paved', SY('commerce, car parks', 'comércio, parques de estacionamento', 'handel, parkingi')], ['ind', SY('industry, railway', 'indústria, ferrovia', 'przemysł, kolej')], ['bld', SY('buildings (to 170 m)', 'edifícios (até 170 m)', 'budynki (do 170 m)')]]
      .map(([k, l]) => chip(k, '<i style="display:inline-block;width:11px;height:11px;border-radius:2px;background:' + COL[k] + '"></i>', l)).join('')
      + '<br>' + Object.keys(MC_CAT).map(k => chip(k, '<i style="display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;border-radius:' + (k === 'stop' ? '3px' : '50%') + ';background:' + MC_CAT[k].c + ';color:#fff;font:700 8px ' + SANS + ';font-style:normal">' + (k === 'stop' ? 'B' : /food|shop|off/.test(k) ? '' : MC_CAT[k].g) + '</i>', MC_CAT[k].n[+SY('0', '1', '2')])).join('')
      + chip('cycle', '<i style="display:inline-block;width:16px;height:3px;background:#059669"></i>', SY('cycleway', 'ciclovia', 'droga rowerowa')) + chip('foot', '<i style="display:inline-block;width:16px;border-top:2px dotted #6B5B45"></i>', SY('path for walking', 'percurso pedonal', 'ciąg pieszy'))
      + (MC_SEL.size ? '<span role="button" tabindex="0" data-k="" style="margin:0 0 4px 4px;display:inline-block;padding:2px 10px;line-height:1.5;cursor:pointer;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit">' + SY('Show all', 'Ver tudo', 'Pokaż wszystko') + '</span>' : '<br>' + SY('Click an entry to see only that.', 'Carregue numa entrada para ver só essa.', 'Kliknij pozycję, aby zobaczyć tylko ją.'))
      + '<br>' + SY('Stops: B bus, T tram, R train, M metro.', 'Paragens: B autocarro, T elétrico, R comboio, M metro.', 'Przystanki: B autobus, T tramwaj, R pociąg, M metro.') + (AM.pending ? ' ' + SY('reading the services…', 'a ler os serviços…', 'wczytywanie usług…') : AM.failed ? ' ' + SY('the services could not be read — the public servers are busy', 'não foi possível ler os serviços — os servidores públicos estão ocupados', 'nie udało się odczytać usług — serwery są zajęte') : '')
      + '<br>' + (LC.pending || !WG.o ? SY('reading the land cover…', 'a ler a ocupação do solo…', 'wczytywanie pokrycia terenu…') : LC.failed ? SY('the land cover could not be read — the public servers are busy', 'não foi possível ler a ocupação do solo — os servidores públicos estão ocupados', 'nie udało się odczytać pokrycia terenu — serwery są zajęte') : '')
      + (!ENV.nb ? ' ' + SY('Buildings are off: turn the neighbours on in Place.', 'Os edifícios estão desligados: ligue os vizinhos em Lugar.', 'Budynki są wyłączone: włącz sąsiadów w Miejscu.') : NB.status === 'loading' ? ' ' + SY('reading the buildings…', 'a ler os edifícios…', 'wczytywanie budynków…') : '');
    if((LC.pending||LC.failed||!WG.o||WG.o.failed||AM.pending||AM.failed)&&tiles.available)legend.insertAdjacentHTML('beforeend',tiles.complete?'<br>Base vetorial OpenFreeMap em 500 m · estimativa cartográfica.':'<br>Base provisória OpenFreeMap · cobertura das camadas a confirmar.');
    table(B,tiles);
  }
  function table(B,tiles) {
    const Z = cdLcz(B), svf = B.length ? cdSvf(B.filter(b => Math.hypot(b.cx, b.cy) < 120), 0, 0) : 1, s250 = shares(250, B,tiles), s500 = shares(500, B,tiles), wg = WG.o && !WG.o.failed ? WG.o : tiles.complete?tiles.wg:null;
    const usingTiles=tiles.complete&&(LC.pending||LC.failed||!WG.o||WG.o.failed),waterTiles=tiles.complete&&(!WG.o||WG.o.failed); 
    const pc = v => fmt(100 * v, 0) + ' %', zn = Z.n ? Z.n[+SY('0', '1', '2')] : '';
    let calm = null, wsm = null; if (!Hr.pending && !Hr.failed && Hr.ws) { let c = 0, n = 0, s = 0; for (let i = 0; i < Hr.n; i++) { const v = Hr.ws[i]; if (!isFinite(v)) continue; n++; s += v; if (v < 1.5) c++; } calm = n ? c / n : null; wsm = n ? s / n : null; }
    if(calm===null){const valid=options.weather().filter(r=>Number.isFinite(r[21])&&r[21]>=0&&r[21]<999);if(valid.length){calm=valid.filter(r=>r[21]<1.5).length/valid.length;wsm=valid.reduce((sum,r)=>sum+r[21],0)/valid.length;}}
    const rows = [];
    const row = (k, v, eff, ok) => {
      const missingCover=(LC.pending||LC.failed||!WG.o||WG.o.failed)&&!tiles.complete;
      if((k==='Vegetação'||k==='Solo impermeabilizado e construído')&&missingCover){v='—';eff=LC.pending||!WG.o?'A consultar a ocupação do solo.':'Cartografia incompleta para quantificar a cobertura.';ok='';}
      if(k==='Água'&&(!WG.o||WG.o.failed)&&!tiles.complete){v='—';eff=WG.o?.failed?'Cartografia da água indisponível.':'A consultar rios, lagos e costa.';ok='';}
      if((k==='Construído à volta'||k==='Céu visto do lote')&&NB.status!=='ready'&&!B.length){v='—';eff=NB.status==='loading'?'A consultar os volumes da envolvente.':'Cartografia dos edifícios indisponível.';ok='';}
      if(usingTiles&&(k==='Vegetação'||k==='Solo impermeabilizado e construído'))v+='<br><span style="font-size:10px;color:#667466">Estimativa OpenFreeMap</span>';
      if(waterTiles&&k==='Água'){v=(wg.dW==null?'Sem água cartografada em 500 m':fmt(wg.dW,0)+' m · '+pc(s500.water)+' dos 500 m')+'<br><span style="font-size:10px;color:#667466">Estimativa OpenFreeMap</span>';if(wg.dW==null)eff='A cartografia vetorial não indica água a menos de 500 m.';}
      if(k==='O terreno'&&TER.failed){v='—';eff='Modelo digital do terreno indisponível.';ok='';}
      rows.push('<tr><td style="padding:6px 8px 6px 0;vertical-align:top;font-weight:600;width:28%">' + k + '</td><td style="padding:6px 8px;vertical-align:top;font-family:' + MONO + ';font-size:11.5px;width:30%">' + v + '</td><td style="padding:6px 0;vertical-align:top;font-size:12px;color:' + (ok === 'warm' ? '#9a3412' : ok === 'cool' ? '#1d4ed8' : '#4b5563') + '">' + eff + '</td></tr>');};
    row(SY('Built round the plot', 'Construído à volta', 'Zabudowa wokół działki'), B.length ? 'LCZ indicativa ' + Z.k + ' · ' + zn + '<br>' + SY('cover', 'ocupação', 'pokrycie') + ' ' + pc(Z.lp) + ' · ' + SY('mean height', 'altura média', 'średnia wysokość') + ' ' + fmt(Z.H, 1) + ' m' : (ENV.nb ? SY('no buildings read', 'sem edifícios lidos', 'brak budynków') : SY('neighbours off', 'vizinhos desligados', 'sąsiedzi wyłączeni')),
      SY('Heat island at night, calm and clear, against open country: up to about +' + fmt(Z.uhi, 1) + ' K (Stewart & Oke, 2012). It keeps the nights warm: fewer frosts, more tropical nights.', 'Ilha de calor de noite, com calma e céu limpo, contra o campo aberto: até cerca de +' + fmt(Z.uhi, 1) + ' K (Stewart & Oke, 2012). Mantém as noites quentes: menos geadas, mais noites tropicais.', 'Miejska wyspa ciepła nocą, przy ciszy i czystym niebie, względem otwartego terenu: do ok. +' + fmt(Z.uhi, 1) + ' K (Stewart i Oke, 2012). Nocami cieplej: mniej przymrozków, więcej nocy tropikalnych.'), Z.uhi >= 2 ? 'warm' : '');
    row(SY('Sky seen from the plot', 'Céu visto do lote', 'Niebo widoczne z działki'), 'SVF ' + fmt(svf, 2), svf < 0.7 ? SY('A narrow sky: less cooling to the night sky, less sun at the street, wind slowed.', 'Céu estreito: menos arrefecimento para o céu da noite, menos sol na rua, vento travado.', 'Wąskie niebo: słabsze nocne wychładzanie, mniej słońca na ulicy, wiatr spowolniony.') : SY('An open sky: the plot cools well on clear nights and takes the full sun and wind.', 'Céu aberto: o lote arrefece bem nas noites limpas e recebe todo o sol e o vento.', 'Otwarte niebo: działka dobrze wychładza się w pogodne noce, przyjmuje pełne słońce i wiatr.'), svf < 0.7 ? 'warm' : '');
    const segD = (p, q) => { const ax = p[0] - px, ay = p[1] - py, dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy, u = L ? clamp(-(ax * dx + ay * dy) / L, 0, 1) : 0; return Math.hypot(ax + u * dx, ay + u * dy); };
    let dC = Infinity; (LC.coast || []).forEach(P => { for (let i = 1; i < P.length; i++) dC = Math.min(dC, segD(P[i - 1], P[i])); }); dC = dC <= 1500 ? dC : null;
    const dW = wg ? wg.dW : null, wNear = (dW != null && dW <= 300 && s500.water > 0.03) || (dC != null && dC <= 1000);
    row(SY('Water', 'Água', 'Woda'), (dC != null ? SY('the sea at', 'o mar a', 'morze w odl.') + ' ' + fmt(dC, 0) + ' m<br>' : '') + (WG.o && WG.o.failed ? SY('could not be read — asked again', 'não foi possível ler — pedido de novo', 'nie udało się odczytać — ponawiam') : wg ? (dW == null ? SY('no lake or river within 1.5 km', 'sem lago nem rio a menos de 1,5 km', 'brak jeziora ani rzeki w promieniu 1,5 km') : fmt(dW, 0) + ' m · ' + pc(s500.water) + ' ' + SY('of 500 m', 'dos 500 m', 'z 500 m')) : '…'),
      wNear ? SY('Open water within ~300 m: summer afternoons about 1–2 K cooler, nights milder, the air more humid (Völker et al., 2013). A sea or a lake also turns the wind (breezes): by day from the water, by night towards it.', 'Água aberta a menos de ~300 m: tardes de verão cerca de 1–2 K mais frescas, noites mais amenas, ar mais húmido (Völker et al., 2013). Um mar ou lago também vira o vento (brisas).', 'Otwarta woda w zasięgu ~300 m: letnie popołudnia o ok. 1–2 K chłodniejsze, łagodniejsze noce, wilgotniejsze powietrze (Völker i in., 2013). Morze lub jezioro zmienia też wiatr (bryzy).')
        : SY('Too far or too small to change the plot’s air; a fountain or a pond on the plot works only within a few metres.', 'Demasiado longe ou pequena para mudar o ar do lote; uma fonte ou um tanque no lote só atua a poucos metros.', 'Zbyt daleko lub za mała, by zmienić powietrze działki; fontanna lub staw działa tylko w promieniu kilku metrów.'), wNear ? 'cool' : '');
    const gr = s250.wood + s250.green, gNear = gr >= 0.3 || (wg && wg.dG != null && wg.dG <= 100);
    row(SY('Vegetation', 'Vegetação', 'Roślinność'), pc(gr) + ' ' + SY('of 250 m', 'dos 250 m', 'z 250 m') + ' · ' + pc(s500.wood + s500.green) + ' ' + SY('of 500 m', 'dos 500 m', 'z 500 m') + (wg && wg.dG != null ? '<br>' + SY('woods at', 'mata a', 'las w odl.') + ' ' + fmt(wg.dG, 0) + ' m' : ''),
      gNear ? SY('Green enough to cool: a park is on average about 1 K cooler than the streets round it by day (Bowler et al., 2010), reaching out about one park’s width; trees shade, grass and soil evaporate.', 'Verde suficiente para arrefecer: um parque é em média cerca de 1 K mais fresco do que as ruas à volta de dia (Bowler et al., 2010), e o efeito chega a cerca de uma largura de parque; as árvores sombreiam, a relva e o solo evaporam.', 'Wystarczająco zieleni, by chłodzić: park jest średnio ok. 1 K chłodniejszy od otaczających ulic w dzień (Bowler i in., 2010), a efekt sięga ok. szerokości parku; drzewa cienią, trawa i gleba parują.')
        : SY('Little green round the plot: what the plot plants itself (trees to the south-west, a pergola, soil instead of paving) is the microclimate it will have.', 'Pouco verde à volta: o que o lote plantar (árvores a sudoeste, uma pérgula, solo em vez de pavimento) é o microclima que terá.', 'Mało zieleni wokół: to, co działka sama posadzi (drzewa od południowego zachodu, pergola, gleba zamiast nawierzchni), będzie jej mikroklimatem.'), gNear ? 'cool' : 'warm');
    row(SY('Sealed and built land', 'Solo impermeabilizado e construído', 'Grunt uszczelniony i zabudowany'), pc(s250.built) + ' ' + SY('of 250 m', 'dos 250 m', 'z 250 m'), s250.built > 0.5 ? SY('More than half sealed: the surfaces store the day’s heat and give it back at night; rain runs off instead of cooling by evaporation.', 'Mais de metade impermeabilizado: as superfícies guardam o calor do dia e devolvem-no à noite; a chuva escorre em vez de arrefecer por evaporação.', 'Ponad połowa uszczelniona: powierzchnie magazynują ciepło dnia i oddają je nocą; deszcz spływa zamiast chłodzić przez parowanie.') : SY('Mostly open ground: it cools by evaporation after rain and by radiation at night.', 'Solo sobretudo aberto: arrefece por evaporação depois da chuva e por radiação à noite.', 'Głównie otwarty grunt: chłodzi się przez parowanie po deszczu i wypromieniowanie nocą.'), s250.built > 0.5 ? 'warm' : 'cool');
    const ter = TER && !TER.pending && !TER.failed && isFinite(TER.tpi) ? TER : null;
    row(SY('The ground', 'O terreno', 'Teren'), ter ? SY('slope', 'declive', 'spadek') + ' ' + fmt(ter.slope, 1) + '° ' + SY('to', 'para', 'na') + ' ' + cdCompass(ter.aspect) + '<br>' + SY('against 500 m round', 'face aos 500 m em volta', 'względem 500 m wokół') + ' ' + (ter.tpi >= 0 ? '+' : '') + fmt(ter.tpi, 0) + ' m' : '…',
      !ter ? '' : ter.tpi <= -5 ? SY('A hollow: on calm, clear nights the cold air drains into it and pools — 2–4 K colder, the first frosts earlier, fog (Geiger et al., 2009).', 'Uma depressão: nas noites calmas e limpas o ar frio escorre para lá e acumula-se — 2–4 K mais frio, geadas mais cedo, nevoeiro (Geiger et al., 2009).', 'Zagłębienie: w ciche, pogodne noce spływa tu i zalega zimne powietrze — o 2–4 K zimniej, wcześniejsze przymrozki, mgły (Geiger i in., 2009).')
        : ter.tpi >= 8 ? SY('Above the ground round it: the night’s cold air drains away (a warm belt on the slope), but the wind blows harder.', 'Acima do terreno à volta: o ar frio da noite escoa (uma faixa quente na encosta), mas o vento sopra mais forte.', 'Ponad okolicznym terenem: nocne zimne powietrze spływa (ciepły pas na zboczu), ale wiatr wieje mocniej.')
        : ter.slope >= 5 && (ter.aspect > 112 && ter.aspect < 248) === (lat >= 0) ? SY('A slope to the sun: it warms earlier and more, a longer growing season.', 'Uma encosta virada ao sol: aquece mais cedo e mais, uma estação de crescimento mais longa.', 'Stok ku słońcu: nagrzewa się wcześniej i mocniej, dłuższy okres wegetacji.')
        : ter.slope >= 5 ? SY('A slope away from the sun: cooler, snow and damp linger.', 'Uma encosta de costas para o sol: mais fresca, a neve e a humidade demoram.', 'Stok odwrócony od słońca: chłodniej, śnieg i wilgoć zalegają dłużej.') : SY('Level ground at the height of its surroundings: no pooling, no drainage of note.', 'Terreno plano à altura da envolvente: sem acumulação nem escoamento dignos de nota.', 'Teren płaski na poziomie otoczenia: bez zastoisk ani spływu.'),
      ter && ter.tpi <= -5 ? 'cool' : '');
    row(SY('Calm', 'Calmaria', 'Cisza'), calm == null ? '…' : pc(calm) + ' ' + SY('of hours under 1.5 m/s', 'das horas abaixo de 1,5 m/s', 'godzin poniżej 1,5 m/s') + '<br>' + SY('mean', 'média', 'średnio') + ' ' + fmt(wsm, 1) + ' m/s (10 m)'+(!Hr.ws?'<br>EPW · ano típico':''),
      calm == null ? '' : calm > 0.25 ? SY('Many calm hours: the heat island, the cold pools and the cool of water and parks all show at their strongest; air pollution lingers.', 'Muitas horas calmas: a ilha de calor, os lagos de ar frio e o fresco da água e dos parques aparecem com toda a força; a poluição demora.', 'Wiele godzin ciszy: wyspa ciepła, zastoiska zimna i chłód wody i parków działają najsilniej; zanieczyszczenia zalegają.') : SY('A windy site: the wind mixes the air and evens out the local differences; shelter matters more than shade.', 'Um sítio ventoso: o vento mistura o ar e esbate as diferenças locais; o abrigo conta mais do que a sombra.', 'Miejsce wietrzne: wiatr miesza powietrze i wyrównuje lokalne różnice; osłona liczy się bardziej niż cień.'), '');
    tbl.innerHTML = '<div class="gh">' + SY('The plot’s microclimate', 'O microclima do lote', 'Mikroklimat działki') + '</div><table style="width:100%;border-collapse:collapse;border-top:1px solid var(--line,#e3e6e2)">' + rows.join('').replace(/<tr>/g, '<tr style="border-bottom:1px solid var(--line,#e3e6e2)">') + '</table>'
      + '<p style="font-size:11.5px;color:var(--muted,#7b838b);margin:6px 0 0">' + SY('Typical magnitudes from the literature, to read the site by; a measurement or a simulation (ENVI-met) gives the plot’s own.', 'LCZ indicativa a partir da ocupação e altura dos edifícios em 100 m. Alturas cartográficas e efeitos microclimáticos são estimativas da literatura; valores específicos requerem medição ou simulação.', 'Typowe wielkości z literatury do odczytania miejsca; pomiar lub symulacja (ENVI-met) da wartości samej działki.') + '</p>';
    /* what is within a walk: each kind's count within 250 m and 500 m and the nearest, at 80 m a minute; the share of the
       kinds within 500 m (about six minutes) reads the plot against the 15-minute city (Moreno et al., 2021) */
    const services=!AM.pending&&!AM.failed?AM:tiles.complete?{pois:tiles.pois,paths:tiles.paths,estimated:true}:null;
    if (services) { const ds = p => Math.hypot(p.x - px, p.y - py), wk = d => Math.max(1, Math.round(d * 1.25 / 80)), RR = [];
      const kinds = Object.keys(MC_CAT); let got = 0;
      kinds.forEach(k => { const L = (services.pois || []).filter(p => p.k === k).map(ds).sort((a, b) => a - b), n250 = L.filter(d => d <= 250).length, n500 = L.filter(d => d <= 500).length; if (n500) got++;
        RR.push('<tr style="border-bottom:1px solid var(--line,#e3e6e2)"><td style="padding:5px 8px 5px 0"><i style="display:inline-block;width:10px;height:10px;border-radius:' + (k === 'stop' ? '2px' : '50%') + ';background:' + MC_CAT[k].c + ';margin-right:6px"></i>' + MC_CAT[k].n[+SY('0', '1', '2')] + '</td><td style="padding:5px 8px;text-align:right;font-family:' + MONO + ';font-size:11.5px">' + n250 + '</td><td style="padding:5px 8px;text-align:right;font-family:' + MONO + ';font-size:11.5px">' + n500 + '</td><td style="padding:5px 0;text-align:right;font-family:' + MONO + ';font-size:11.5px;white-space:nowrap">' + (L.length ? fmt(L[0], 0) + ' m · ' + wk(L[0]) + ' min' : '—') + '</td></tr>'); });
      const len = k => (services.paths || []).filter(p => p.k === k).reduce((a, p) => { let s = 0; for (let i = 1; i < p.P.length; i++) { const m = [(p.P[i][0] + p.P[i - 1][0]) / 2 - px, (p.P[i][1] + p.P[i - 1][1]) / 2 - py]; if (Math.hypot(m[0], m[1]) <= 500) s += Math.hypot(p.P[i][0] - p.P[i - 1][0], p.P[i][1] - p.P[i - 1][1]); } return a + s; }, 0);
      tbl.insertAdjacentHTML('beforeend', '<div class="gh" style="margin-top:16px">' + SY('Within a walk', 'A uma caminhada', 'W zasięgu spaceru') + (services.estimated?' · estimativa OpenFreeMap':'') + ' · ' + got + ' / ' + kinds.length + ' ' + SY('kinds within 500 m', 'tipos a menos de 500 m', 'rodzajów w 500 m') + '</div>'
        + '<table style="width:100%;border-collapse:collapse;font-size:12.5px;border-top:1px solid var(--line,#e3e6e2)"><tr style="color:var(--muted,#7b838b);font-size:11px"><td></td><td style="text-align:right;padding:4px 8px">250 m</td><td style="text-align:right;padding:4px 8px">500 m</td><td style="text-align:right;padding:4px 0">' + SY('nearest, on foot', 'mais perto, a pé', 'najbliżej, pieszo') + '</td></tr>' + RR.join('') + '</table>'
        + '<p style="font-size:11.5px;color:var(--muted,#7b838b);margin:6px 0 0">' + SY('Cycleways', 'Ciclovias', 'Drogi rowerowe') + ' ' + fmt(len('cycle') / 1000, 2) + ' km · ' + SY('paths for walking', 'percursos pedonais', 'ciągi piesze') + ' ' + fmt(len('foot') / 1000, 2) + ' km ' + SY('within 500 m', 'a menos de 500 m', 'w promieniu 500 m') + '. '
        + (services.estimated?'Categorias disponíveis nos mosaicos vetoriais; os totais podem ser incompletos. ':'') + SY('Distances straight, walked at 80 m a minute with a quarter more for the streets’ turns. What OpenStreetMap has mapped: a shop or a stop it lacks is not counted. The more kinds within a short walk, the less the car — and the more the plot is worth (Moreno et al., 2021).', 'Distâncias em linha reta, a pé a 80 m por minuto com mais um quarto pelas voltas das ruas. O que o OpenStreetMap tem cartografado: uma loja ou paragem que lhe falte não conta. Quantos mais tipos a uma curta caminhada, menos carro — e mais vale o lote (Moreno et al., 2021).', 'Odległości w linii prostej, pieszo 80 m na minutę plus jedna czwarta na zakręty ulic. To, co jest w OpenStreetMap: brakujący sklep lub przystanek nie jest liczony. Im więcej rodzajów w krótkim spacerze, tym mniej samochodu — i tym więcej warta działka (Moreno i in., 2021).') + '</p>'); }
    MC_LAST.uhi = B.length?Z.uhi:0; drawHeat();
  }
  const MC_LAST = { uhi:0 };
  function drawHeat() {
    heatBox.innerHTML = ''; heatBox.appendChild(el('div', { class:'gh', text:SY('Heat waves and cold spells here, 2015–2024', 'Ondas de calor e de frio aqui, 2015–2024', 'Fale upałów i mrozów tutaj, 2015–2024') }));
    if (Hr.pending) { heatBox.appendChild(el('p', { text:'A carregar dez anos de máximas e mínimas diárias…' })); return; }
    if (Hr.failed || !Hr.n) { heatBox.appendChild(el('p', { text:SY('The ten years could not be read — Open-Meteo is busy. They are asked again by themselves; or ask now:', 'Não foi possível ler os dez anos — o Open-Meteo está ocupado. Voltam a ser pedidos sozinhos; ou peça agora:', 'Nie udało się odczytać dziesięciu lat — Open-Meteo jest zajęty. Zapytanie ponowi się samo; albo zapytaj teraz:') }));
      heatBox.appendChild(el('button', { type:'button', class:'btn', text:SY('Read again', 'Ler de novo', 'Odczytaj ponownie'), onclick:() => { hrTries = 0; rereadHr(); } })); return; }
    const H = Hr._mc || (Hr._mc = mcHeat(Hr)); if (!H.n) return;
    const u = MC_LAST.uhi * 0.5, tropU = H.per.reduce((a, r) => a + r.mns.filter(v => v + u >= 20).length, 0) / H.n;
    const wrap = heatBox.appendChild(el('div', { class:'contextGrid287' }));
    /* each year: its hot days, the days inside a heat wave, its tropical nights */
    const cw = 560, ch = 230, c2 = wrap.appendChild(el('canvas', { style:'width:100%;max-width:' + cw + 'px;border:1px solid var(--line,#e3e6e2);border-radius:6px;background:#fff' })), dpr = Math.min(2, window.devicePixelRatio || 1);
    c2.width = cw * dpr; c2.height = ch * dpr; const g = c2.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const vmax = Math.max(10, ...H.per.map(r => Math.max(r.hot, r.trop, r.frost))), x0 = 40, x1 = cw - 12, y0 = 20, y1 = ch - 46, bw = (x1 - x0) / H.n, Y = v => y1 - (y1 - y0) * v / vmax;
    g.font = '10px ' + SANS; g.fillStyle = '#6b7280'; g.textAlign = 'right';
    for (let v = 0; v <= vmax; v += vmax > 60 ? 20 : 10) { g.fillText(v, x0 - 6, Y(v) + 3); g.strokeStyle = '#eef0ec'; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); }
    H.per.forEach((r, i) => { const x = x0 + i * bw; g.fillStyle = '#93C5FD'; g.fillRect(x + bw * 0.08, Y(r.frost), bw * 0.26, y1 - Y(r.frost)); g.fillStyle = '#FDBA74'; g.fillRect(x + bw * 0.38, Y(r.hot), bw * 0.26, y1 - Y(r.hot));
      g.fillStyle = '#DC2626'; g.fillRect(x + bw * 0.38, Y(r.hwDays), bw * 0.26, y1 - Y(r.hwDays)); g.fillStyle = '#7C3AED'; g.fillRect(x + bw * 0.68, Y(r.trop), bw * 0.24, y1 - Y(r.trop));
      g.fillStyle = '#374151'; g.textAlign = 'center'; g.fillText(String(r.y), x + bw / 2, y1 + 13); });
    [['#93C5FD', SY('frost days', 'dias de geada', 'dni z przymrozkiem')], ['#FDBA74', SY('hot days ≥ 30 °C', 'dias ≥ 30 °C', 'dni ≥ 30 °C')], ['#DC2626', SY('in a heat wave', 'em onda de calor', 'w fali upałów')], ['#7C3AED', SY('tropical nights', 'noites tropicais', 'noce tropikalne')]]
      .forEach(([c, l], i) => { const x = x0 + i * 128; g.fillStyle = c; g.fillRect(x, ch - 18, 10, 10); g.fillStyle = '#374151'; g.textAlign = 'left'; g.fillText(l, x + 14, ch - 9); });
    const f0 = v => fmt(v, 0), f1 = v => fmt(v, 1), pc = v => fmt(100 * v, 0) + ' %', R = [];
    const r = (k, v) => R.push('<tr style="border-bottom:1px solid var(--line,#e3e6e2)"><td style="padding:5px 8px 5px 0">' + k + '</td><td style="padding:5px 0;text-align:right;font-family:' + MONO + ';font-size:11.5px;white-space:nowrap">' + v + '</td></tr>');
    r(SY('Hot days (highest ≥ 30 °C) a year', 'Dias quentes (máxima ≥ 30 °C) por ano', 'Dni gorące (maks. ≥ 30 °C) w roku'), f1(H.avg('hot')));
    r(SY('Very hot days (≥ 35 °C) a year', 'Dias muito quentes (≥ 35 °C) por ano', 'Dni bardzo gorące (≥ 35 °C) w roku'), f1(H.avg('vhot')));
    r(SY('Heat waves (3+ days ≥ 30 °C) a year', 'Ondas de calor (3+ dias ≥ 30 °C) por ano', 'Fale upałów (3+ dni ≥ 30 °C) w roku'), f1(H.avg('hw')) + ' · ' + SY('longest', 'a mais longa', 'najdłuższa') + ' ' + f0(H.longest) + ' ' + SY('days', 'dias', 'dni'));
    r('<b>' + SY('Chance of a summer with a heat wave', 'Probabilidade de um verão com onda de calor', 'Szansa na lato z falą upałów') + '</b>', '<b>' + pc(H.pHw) + '</b>');
    r(SY('Relative heat waves (6+ days 5 K above the day’s mean, WMO) a year', 'Ondas de calor relativas (6+ dias 5 K acima da média do dia, OMM) por ano', 'Względne fale upałów (6+ dni o 5 K powyżej średniej dnia, WMO) w roku'), f1(H.avg('hwdi')) + ' · ' + pc(H.pHwdi) + ' ' + SY('of years', 'dos anos', 'lat'));
    r(SY('Tropical nights (lowest ≥ 20 °C) a year', 'Noites tropicais (mínima ≥ 20 °C) por ano', 'Noce tropikalne (min. ≥ 20 °C) w roku'), f1(H.avg('trop')) + (u > 0.2 ? ' → ' + f1(tropU) + ' ' + SY('with the heat island', 'com a ilha de calor', 'z wyspą ciepła') : ''));
    r(SY('Hottest hour of the ten years', 'Temperatura máxima dos dez anos', 'Najgorętsza godzina dziesięciu lat'), f1(H.max) + ' °C');
    r(SY('Frost days (lowest < 0 °C) a year', 'Dias de geada (mínima < 0 °C) por ano', 'Dni z przymrozkiem (min. < 0 °C) w roku'), f1(H.avg('frost')));
    r(SY('Ice days (highest < 0 °C) a year', 'Dias de gelo (máxima < 0 °C) por ano', 'Dni mroźne (maks. < 0 °C) w roku'), f1(H.avg('ice')) + ' · ' + SY('cold spells (3+ ice days)', 'vagas de frio (3+ dias de gelo)', 'fale mrozów (3+ dni mroźnych)') + ' ' + pc(H.pCold) + ' ' + SY('of years', 'dos anos', 'lat'));
    r(SY('Coldest hour of the ten years', 'Temperatura mínima dos dez anos', 'Najzimniejsza godzina dziesięciu lat'), f1(H.min) + ' °C');
    wrap.appendChild(el('div', { html:'<table style="width:100%;border-collapse:collapse;font-size:12.5px;border-top:1px solid var(--line,#e3e6e2)">' + R.join('') + '</table><p style="font-size:11.5px;color:var(--muted,#7b838b);margin:6px 0 0">'
      + '<b>'+Hr.source+'</b>. '+Hr.method+' A grelha regional não resolve o microclima de cada rua. Dez anos constituem uma amostra histórica, não uma normal climatológica.' + '</p>' }));
  }
  refs.appendChild(el('summary', { text:'Fontes e metodologia' }));
  refs.appendChild(el('p',{html:'Adaptado de <a href="https://ncorticos.github.io/architecture-advisor-2-pl/" target="_blank" rel="noopener">Architecture Advisor 2</a>. Cartografia OpenStreetMap / OpenFreeMap; clima histórico ERA5 (Open-Meteo); relevo Copernicus DEM. <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Open-Meteo histórico</a> · <a href="https://power.larc.nasa.gov/docs/services/api/temporal/daily/" target="_blank" rel="noopener">NASA POWER diário</a>.'}));
  refs.appendChild(el('ul', { style:'margin:6px 0 0;padding-left:18px;line-height:1.5', html:[
    'Bowler, D. E., Buyung-Ali, L., Knight, T. M., &amp; Pullin, A. S. (2010). Urban greening to cool towns and cities: A systematic review of the empirical evidence. <i>Landscape and Urban Planning, 97</i>(3), 147–155.',
    'Geiger, R., Aron, R. H., &amp; Todhunter, P. (2009). <i>The climate near the ground</i> (7th ed.). Rowman &amp; Littlefield.',
    'Hersbach, H., et al. (2020). The ERA5 global reanalysis. <i>Quarterly Journal of the Royal Meteorological Society, 146</i>(730), 1999–2049.',
    'Moreno, C., Allam, Z., Chabaud, D., Gall, C., &amp; Pratlong, F. (2021). Introducing the “15-minute city”: Sustainability, resilience and place identity in future post-pandemic cities. <i>Smart Cities, 4</i>(1), 93–111.',
    'Oke, T. R., Mills, G., Christen, A., &amp; Voogt, J. A. (2017). <i>Urban climates</i>. Cambridge University Press.',
    'Stewart, I. D., &amp; Oke, T. R. (2012). Local Climate Zones for urban temperature studies. <i>Bulletin of the American Meteorological Society, 93</i>(12), 1879–1900.',
    'Völker, S., Baumeister, H., Classen, T., Hornberg, C., &amp; Kistemann, T. (2013). Evidence for the temperature-mitigating capacity of urban blue space: A health geographic perspective. <i>Erdkunde, 67</i>(4), 355–371.',
    'World Meteorological Organization &amp; World Health Organization. (2015). <i>Heatwaves and health: Guidance on warning-system development</i> (WMO-No. 1142).',
    'Zhang, X., et al. (2011). Indices for monitoring changes in extremes based on daily temperature and precipitation data. <i>WIREs Climate Change, 2</i>(6), 851–870.'
  ].map(x => '<li>' + x + '</li>').join('') }));
  draw(); drawHeat();
  return {update:draw};
}

/* O que há a 500 m de um ponto, sem abrir o separador: para as perguntas diretas na conversa. */
const mcPronto = r => r.pending ? new Promise((ok, falha) => (r.wait = r.wait || []).push(() => r.failed ? falha(Error('OpenStreetMap')) : ok(r))) : Promise.resolve(r);
async function servicos(lat, lon) {
  const r = await mcPronto(mcAmen(lat, lon));
  return Object.keys(MC_CAT).map(k => { const d = r.pois.filter(p => p.k === k).map(p => ({d:Math.hypot(p.x, p.y), n:p.n})).filter(p => p.d <= MC_R).sort((a, b) => a.d - b.d);
    return { nome:MC_CAT[k].n[1], total:d.length, perto:d[0] ? Math.round(d[0].d) : null, qual:d[0] ? d[0].n : '' }; });
}
async function verde(lat, lon) {
  const [lc, wg] = await Promise.all([mcPronto(mcLandCover(lat, lon)), placeWaterGreen(lat, lon)]);
  const forma = L => L.filter(f => !f.line).map(f => ({ P:f.pts || f.P, bb:mcBB(f.pts || f.P) }));
  const camadas = [['agua', forma(wg.water || [])], ['bosque', forma(wg.green || [])], ['parque', forma(lc.list.filter(f => f.k === 'green'))], ['cultivo', forma(lc.list.filter(f => f.k === 'farm'))]];
  const out = { agua:0, bosque:0, parque:0, cultivo:0 }; let n = 0;
  for (let x = -MC_R; x <= MC_R; x += 10) for (let y = -MC_R; y <= MC_R; y += 10) { if (x * x + y * y > MC_R * MC_R) continue; n++;
    const c = camadas.find(([, L]) => L.some(f => x >= f.bb[0] && x <= f.bb[2] && y >= f.bb[1] && y <= f.bb[3] && inPoly(x, y, f.P))); if (c) out[c[0]]++; }
  Object.keys(out).forEach(k => out[k] /= n); return out;
}
window.FormaContext287={mount:buildMicroclimate,servicos,verde,raio:MC_R};
})();
