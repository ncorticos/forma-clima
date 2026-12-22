/* One-dimensional hourly transient heat conduction for exterior surfaces.
 * Material values and example constructions are indicative design inputs.
 * The same solver runs in a worker and is available for numerical verification.
 */
(function (scope) {
  'use strict';
  const sigma = 5.670374419e-8;
  const bins = 72;
  const hourCount = 8760;
  const blockHours = 168;
  const warmupHours = 30 * 24;
  const weatherWidth = 11; // air, wind, longwave, DNI, DHI, solar vector, RH, precipitation, pressure
  const stepSeconds = 1800;
  const layer = (name, thickness, conductivity, density, specificHeat) => ({name, thickness, conductivity, density, specificHeat});
  const render = layer('Reboco', .02, .80, 1800, 850);
  const brick = layer('Alvenaria cerâmica', .18, .89, 1920, 790);
  const concrete = layer('Betão', .18, 1.75, 2400, 880);
  const stone = layer('Granito', .20, 2.8, 2650, 790);
  const wool = layer('Lã mineral', .10, .037, 40, 1000);
  const gypsum = layer('Gesso cartonado', .015, .25, 850, 1090);
  const wood = layer('Madeira', .025, .14, 550, 1600);
  const ceramic = layer('Telha cerâmica', .02, 1.0, 1800, 920);
  const asphalt = layer('Asfalto', .07, 1.15, 2300, 920);
  const substrate = layer('Base granular', .20, 1.3, 2000, 850);
  const soil = {...layer('Solo mineral (seco)', .70, .85, 1550, 1150), porous: true};
  const surfaceSoil = (name, thickness, conductivity, density, specificHeat) => ({...layer(name, thickness, conductivity, density, specificHeat), porous: true});
  const soilTextures = {
    sand: {name: 'Arenoso', field: .17, wilting: .07, dry: .03, infiltration: 24, wetK: 2.0},
    loam: {name: 'Franco', field: .30, wilting: .13, dry: .06, infiltration: 12, wetK: 1.65},
    clay: {name: 'Argiloso', field: .40, wilting: .23, dry: .10, infiltration: 5, wetK: 1.45}
  };
  const hydrology = {
    sealed: {type: 'sealed', film: .6, resistance: 0, aerodynamic: 140},
    soil: {type: 'soil', depth: .15, resistance: 100, aerodynamic: 208, depletion: .5},
    grass: {type: 'plant', depth: .30, resistance: 70, aerodynamic: 208, depletion: .5},
    trees: {type: 'plant', depth: .70, resistance: 100, aerodynamic: 145, depletion: .5},
    greenRoof: {type: 'plant', depth: .12, resistance: 100, aerodynamic: 208, depletion: .45}
  };
  const built = (name, group, solar, emissivity, layers) => ({name, group, solar, emissivity, layers, interior: true});
  const paving = (name, solar, emissivity, layers, hydro=hydrology.sealed) => ({name, group: 'ground', solar, emissivity, layers, interior: false, hydro});
  const materials = {
    wallLight: built('Reboco claro sobre alvenaria', 'wall', .35, .90, [render, brick, wool, gypsum]),
    wallDark: built('Reboco escuro sobre alvenaria', 'wall', .80, .90, [render, brick, wool, gypsum]),
    wallBrick: built('Tijolo vermelho à vista', 'wall', .71, .87, [brick, wool, gypsum]),
    wallConcrete: built('Betão aparente', 'wall', .60, .90, [concrete, wool, gypsum]),
    wallStone: built('Granito à vista', 'wall', .60, .90, [stone, wool, gypsum]),
    wallPorto: built('Porto · granito e azulejo (referência)', 'wall', .42, .90, [layer('Azulejo cerâmico', .012, 1.0, 1800, 920), render, {...stone, thickness: .50}, render]),
    wallETICS: built('Reboco claro sobre isolamento exterior', 'wall', .35, .90, [layer('Reboco armado', .008, .8, 1800, 850), wool, brick, gypsum]),
    wallWood: built('Revestimento de madeira', 'wall', .55, .90, [wood, wool, gypsum]),
    roofTile: built('Telha cerâmica vermelha', 'roof', .65, .84, [ceramic, wood, wool, gypsum]),
    roofWhite: built('Membrana branca TPO', 'roof', .21, .84, [layer('Membrana TPO', .002, .22, 1100, 1250), wool, concrete, gypsum]),
    roofDark: built('Membrana escura EPDM', 'roof', .93, .86, [layer('Membrana EPDM', .002, .22, 1100, 1250), wool, concrete, gypsum]),
    roofConcrete: built('Cobertura de betão aparente', 'roof', .60, .90, [concrete, wool, gypsum]),
    roofMetal: built('Chapa metálica pintada', 'roof', .70, .85, [layer('Aço pintado', .001, 45, 7850, 500), wool, gypsum]),
    roofSlate: built('Ardósia escura', 'roof', .80, .90, [layer('Ardósia', .02, 2.2, 2700, 760), wood, wool, gypsum]),
    groundAsphalt: paving('Asfalto', .90, .93, [asphalt, substrate, soil]),
    groundConcrete: paving('Betão / lancis e passeios', .60, .90, [layer('Betão de pavimento', .10, 1.75, 2400, 880), substrate, soil]),
    groundStone: paving('Calçada / pedra clara', .40, .90, [layer('Granito de pavimento', .10, 2.8, 2650, 790), substrate, soil]),
    groundSoil: paving('Solo exposto permeável', .70, .92, [surfaceSoil('Solo superficial', .10, .50, 1450, 1000), soil], hydrology.soil),
    groundGreen: paving('Relva / vegetação baixa', .77, .95, [surfaceSoil('Solo superficial com vegetação', .10, .65, 1350, 1200), soil], hydrology.grass),
    groundWood: paving('Solo sob árvores', .75, .96, [surfaceSoil('Solo superficial arborizado', .12, .60, 1300, 1200), soil], hydrology.trees),
    roofGreen: {...built('Cobertura verde extensiva', 'roof', .75, .95, [surfaceSoil('Substrato vegetal', .12, .45, 1150, 1150), wool, concrete, gypsum]), hydro: hydrology.greenRoof}
  };

  function capacity(material) {
    return material.layers.reduce((sum, item) => sum + item.thickness * item.density * item.specificHeat, 0);
  }

  function discretize(material) {
    const nodes = [];
    for (const [index, item] of material.layers.entries()) {
      const target = index === 0 ? .025 : !material.interior && index === material.layers.length - 1 ? .10 : .055;
      const count = Math.max(1, Math.ceil(item.thickness / target));
      const dx = item.thickness / count;
      for (let i = 0; i < count; i++) nodes.push({c: dx * item.density * item.specificHeat / stepSeconds, r: dx / (2 * item.conductivity), dx, dryCapacity: item.density * item.specificHeat, dryK: item.conductivity, porous: !!item.porous});
    }
    const links = nodes.slice(0, -1).map((node, i) => 1 / (node.r + nodes[i + 1].r));
    const rearFilm = material.interior ? (material.group === 'roof' ? .10 : .13) : 0;
    return {nodes, links, skinG: 1 / nodes[0].r, rearG: 1 / (nodes.at(-1).r + rearFilm), rearFilm};
  }

  function column(material) {
    const mesh = discretize(material), count = mesh.nodes.length;
    return {material, ...mesh, t: new Float64Array(count), upper: new Float64Array(count), rhs: new Float64Array(count), skin: 20};
  }

  function initialize(column, exterior, rear) {
    column.skin = exterior;
    column.t.forEach((_, i) => { column.t[i] = exterior + (rear - exterior) * (i + .5) / column.t.length; });
  }

  // Backward Euler, with linearized longwave radiation and a massless outer face.
  // The implicit tridiagonal balance is stable for thin/high-conductivity layers.
  function advance(column, air, wind, radiant, incident, rear, latentFlux = 0) {
    const {material, nodes, links, skinG, rearG, t, upper, rhs} = column;
    const hc = 5.7 + 3.8 * wind, tk = column.skin + 273.15, rk = radiant + 273.15;
    const hr = material.emissivity * sigma * (tk + rk) * (tk * tk + rk * rk);
    const externalG = hc + hr, source = hc * air + hr * radiant + material.solar * incident - latentFlux;
    const outerG = skinG * externalG / (skinG + externalG), outerSource = skinG * source / (skinG + externalG);
    for (let i = 0; i < nodes.length; i++) {
      const left = i ? links[i - 1] : outerG, right = i + 1 < nodes.length ? links[i] : rearG;
      const diagonal = nodes[i].c + left + right - (i ? left * upper[i - 1] : 0);
      const load = nodes[i].c * t[i] + (i ? left * rhs[i - 1] : outerSource) + (i + 1 === nodes.length ? rearG * rear : 0);
      upper[i] = right / diagonal;
      rhs[i] = load / diagonal;
    }
    for (let i = nodes.length - 1; i >= 0; i--) t[i] = rhs[i] + (i + 1 < nodes.length ? upper[i] * t[i + 1] : 0);
    column.skin = (source + skinG * t[0]) / (externalG + skinG);
    return column.skin;
  }

  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const latentHeat = air => 2501000 - 2361 * air;
  function updateMoisture(column, theta, texture) {
    if (!column.nodes.some(n => n.porous) || theta === column.theta) return;
    column.theta = theta;
    // Volumetric heat capacity adds the water phase (4.18 MJ/m³K per unit θ).
    // Conductivity uses a bounded dry-to-wet interpolation for the soil texture.
    for (const node of column.nodes) if (node.porous) {
      const wet = clamp(theta / texture.field, 0, 1);
      node.c = node.dx * (node.dryCapacity + 4180000 * theta) / stepSeconds;
      node.r = node.dx / (2 * (node.dryK + Math.max(0, texture.wetK - node.dryK) * wet));
    }
    for (let i = 0; i < column.links.length; i++) column.links[i] = 1 / (column.nodes[i].r + column.nodes[i + 1].r);
    column.skinG = 1 / column.nodes[0].r;
    column.rearG = 1 / (column.nodes.at(-1).r + column.rearFilm);
  }
  function evapClimate(air, rh, wind, pressure) {
    const es = 610.8 * Math.exp(17.27 * air / (air + 237.3)), slope = 4098 * es / (air + 237.3) ** 2;
    const density = pressure / (287.05 * (air + 273.15)), gamma = 1005 * pressure / (.622 * latentHeat(air));
    // Weather wind at 10 m is converted to the 2 m reference height (FAO-56).
    return {air, slope, density, gamma, vpd: es * (1 - clamp(rh, 0, 100) / 100), wind2: Math.max(.15, .748 * wind)};
  }
  function evapDemand(material, climate, incident, longwave, daylight, vegetationActivity = 1) {
    if (climate.air <= 0) return 0;
    const hydro = material.hydro, ra = hydro.aerodynamic / climate.wind2;
    const rs = hydro.resistance / (hydro.type === 'plant' ? vegetationActivity : 1);
    const radiation = material.solar * incident + material.emissivity * (longwave - sigma * (climate.air + 273.15) ** 4);
    // General Penman–Monteith resistance form. FAO hourly ground-flux fractions
    // approximate the energy available to a reference surface during day/night.
    const available = radiation * (daylight ? .9 : .5);
    const latent = (climate.slope * available + climate.density * 1005 * climate.vpd / ra) / (climate.slope + climate.gamma * (1 + rs / ra));
    return Math.max(0, latent) * 3600 / latentHeat(climate.air); // kg/m² = mm water per hour
  }
  function waterLimits(material, texture) {
    const hydro = material.hydro;
    if (hydro.type === 'sealed') return {capacity: hydro.film, minimum: 0, depth: 0};
    const minimum = hydro.type === 'plant' ? texture.wilting : texture.dry;
    return {capacity: 1000 * hydro.depth * (texture.field - minimum), minimum, depth: hydro.depth};
  }
  function waterStep(state, hydro, limits, texture, rain, demand, air, hour, mode) {
    const initial = state.water + state.snow, sealed = hydro.type === 'sealed', dry = mode === 'dry' && !sealed;
    let irrigation = 0, runoff = 0, drainage = 0, liquid = dry ? 0 : rain;
    if (air <= 0 && !dry) {state.snow += liquid;liquid = 0;}
    else if (!dry && state.snow > 0) {const melt = Math.min(state.snow, Math.max(0, air) * .125);state.snow -= melt;liquid += melt;}
    if (!sealed) {runoff = Math.max(0, liquid - texture.infiltration);liquid -= runoff;}
    state.water += liquid;
    const excess = Math.max(0, state.water - limits.capacity);state.water -= excess;
    if (sealed) runoff += excess;else drainage += excess;
    if (mode === 'irrigated' && hydro.type === 'plant' && air > 5 && hour === 5 && state.water < limits.capacity * (1 - hydro.depletion)) {
      irrigation = limits.capacity - state.water;state.water += irrigation;
    }
    const stress = sealed ? 1 : clamp(state.water / (limits.capacity * (1 - hydro.depletion)), 0, 1);
    const evaporation = Math.min(state.water, demand * stress);state.water -= evaporation;
    return {evaporation, irrigation, runoff, drainage, input: dry ? 0 : rain, conservation: initial + (dry ? 0 : rain) + irrigation - runoff - drainage - evaporation - state.water - state.snow};
  }

  const modHour = i => (i % hourCount + hourCount) % hourCount;
  const azimuth = (east, north) => (Math.atan2(east, north) + 2 * Math.PI) % (2 * Math.PI);
  const directions = Array.from({length: bins}, (_, k) => [Math.sin(k * 2 * Math.PI / bins), Math.cos(k * 2 * Math.PI / bins)]);

  function obstruction(point, heights, size, half) {
    const result = new Float32Array(bins);
    for (let k = 0; k < bins; k++) {
      const [east, north] = directions[k];
      let slope = 0;
      for (let distance = 1; distance < size * 1.5; distance += 1.5) {
        const x = point[0] + east * distance + half, y = point[1] - north * distance + half;
        if (x < 0 || y < 0 || x >= size || y >= size) break;
        const h = heights[Math.floor(y) * size + Math.floor(x)];
        slope = Math.max(slope, (h - point[2]) / distance);
      }
      result[k] = slope;
    }
    return result;
  }

  function visibleSky(normal, horizon, slabs=[]) {
    if (normal[2] > .9999) return horizon.reduce((sum, slope,k) => {let low=Math.max(0,slope),value=0;for(const [a,b] of slabs[k]||[]){if(b<=low)continue;if(a>low)value+=1/(1+low*low)-1/(1+a*a);low=Math.max(low,b);}return sum+value+1/(1+low*low);},0) / bins;
    let visible = 0, unobstructed = 0;
    for (let k = 0; k < bins; k++) {
      const [east, north] = directions[k], horizontal = normal[0] * east + normal[1] * north;
      const minimum = Math.atan(horizon[k]);
      for (let i = 0; i < 10; i++) {
        const altitude = (i + .5) * Math.PI / 20, ca = Math.cos(altitude);
        const weight = Math.max(0, ca * horizontal + normal[2] * Math.sin(altitude)) * ca;
        unobstructed += weight;
        if (altitude > minimum&&!(slabs[k]||[]).some(([a,b])=>Math.tan(altitude)>a&&Math.tan(altitude)<b)) visible += weight;
      }
    }
    return unobstructed ? (1 + normal[2]) * .5 * visible / unobstructed : 0;
  }

  // Use observed EPW liquid precipitation where available. Compact weather files
  // can be supplemented by a representative ERA5 daily sequence.
  function precipitationFromWeather(series,D){
   const raw=series.map(r=>Number.isFinite(r[33])&&r[33]>=0&&r[33]<999?r[33]:null),valid=raw.filter(v=>v!==null),months=Array.from({length:12},()=>new Map())
   if(D?.time)for(let i=0;i<D.time.length;i++){
    const [year,month,day]=D.time[i].split('-').map(Number),rain=D.precipitation_sum?.[i]
    if(!Number.isFinite(rain)||rain<0||month===2&&day===29)continue
    const table=months[month-1];if(!table.has(year))table.set(year,[]);table.get(year)[day-1]=rain
   }
   const representative=months.map(table=>{
    const complete=[...table.values()].filter(v=>v.filter(Number.isFinite).length>=28),mean=complete.length?complete.reduce((a,v)=>a+v.reduce((sum,n)=>sum+n,0),0)/complete.length:0
    return complete.sort((a,b)=>Math.abs(a.reduce((sum,n)=>sum+n,0)-mean)-Math.abs(b.reduce((sum,n)=>sum+n,0)-mean))[0]||[]
   })
   const climateTotal=representative.reduce((a,m)=>a+m.reduce((sum,n)=>sum+n,0),0),validTotal=valid.reduce((sum,n)=>sum+n,0),placeholder=valid.length>0&&validTotal<.01&&climateTotal>50
   const values=new Float32Array(hourCount);let epwHours=0,eraDays=0,unknownDays=0
   for(let h=0;h<hourCount;h+=24){
    const [year,month,day]=series[h],observed=placeholder?Array(24).fill(null):raw.slice(h,h+24),count=observed.filter(v=>v!==null).length,known=observed.reduce((sum,v)=>sum+(v??0),0)
    for(let k=0;k<24;k++)if(observed[k]!==null){values[h+k]=observed[k];epwHours++}
    if(count===24)continue
    const table=months[month-1],rain=table.get(year)?.[day-1]??representative[month-1][day-1]
    if(!Number.isFinite(rain)){unknownDays++;continue}
    eraDays++;const missing=observed.map((v,i)=>v===null?i:-1).filter(i=>i>=0),amount=Math.max(0,rain-known)
    if(amount<=0)continue
    const score=i=>(series[h+i][8]||0)-.035*(series[h+i][13]||0),peak=missing.reduce((best,i)=>score(i)>score(best)?i:best,missing[0]),slots=missing.sort((i,j)=>Math.abs(i-peak)-Math.abs(j-peak)).slice(0,Math.min(missing.length,Math.max(3,Math.min(12,Math.ceil(amount/3)))))
    for(const i of slots)values[h+i]+=amount/slots.length
   }
   // An EPW field can describe a multi-hour accumulation. Distribute that
   // observation into the preceding interval if those values were recorded as zero.
   if(!placeholder)for(let i=0;i<series.length;i++){const duration=series[i][34],amount=raw[i];if(Number.isInteger(duration)&&duration>1&&duration<=24&&amount>0&&i>=duration-1&&raw.slice(i-duration+1,i).every(v=>v===0)){for(let j=i-duration+1;j<=i;j++)values[j]=amount/duration}}
   return {values,source:eraDays?(epwHours?'EPW + ERA5 diário de referência':'ERA5 diário de referência · repartição horária'):epwHours?'Precipitação horária EPW / ERA5':'Precipitação indisponível · cenário sem aporte',epwHours,eraDays,unknownDays,annual:values.reduce((sum,v)=>sum+v,0)}
  }

  function prepare({samples, heights, canopy=null, crowns=null, size, half, weather, interior, moistureMode='rainfed', soilTexture='loam'}) {
    // Ground temperature at the deep boundary follows the slowly varying climate.
    const deep = new Float32Array(hourCount), averageWindow = 30 * 24;
    let rolling = 0;
    for (let i = -averageWindow; i < 0; i++) rolling += weather[modHour(i) * weatherWidth];
    for (let i = 0; i < hourCount; i++) {
      deep[i] = rolling / averageWindow;
      rolling += weather[i * weatherWidth] - weather[modHour(i - averageWindow) * weatherWidth];
    }
    const geometry = samples.map(sample => {
      const horizon = obstruction(sample.point, heights, size, half), trees = canopy ? obstruction(sample.point, canopy, size, half) : new Float32Array(bins);
      const slabs=sample.slabs||[],unobstructedSky = visibleSky(sample.normal, horizon,slabs), shelteredSky = visibleSky(sample.normal, horizon.map((s, i) => Math.max(s, trees[i])),slabs);
      const crown = crowns && crowns.length ? crownTable(sample, crowns) : null;
      return {material: sample.material, normal: sample.normal, horizon, trees, slabs, crown, skyView: crown ? unobstructedSky * crown.sky : shelteredSky, openSky: unobstructedSky, groundView: (1 - sample.normal[2]) / 2};
    });
    const climate = Array.from({length: hourCount}, (_, i) => {const o = i * weatherWidth;return evapClimate(weather[o], weather[o+8], weather[o+1], weather[o+10] > 30000 ? weather[o+10] : 101325);});
    return {geometry, weather, deep, interior, climate, moistureMode, texture: soilTextures[soilTexture] || soilTextures.loam, waterProfiles: new Map()};
  }

  // Transmissão das copas por célula de céu (72 azimutes x 18 alturas), com folha e sem folha.
  const AZ = 72, EL = 18, STEP = Math.PI / 36;
  function crownTable(sample, crowns) {
    const [px, py, pz] = sample.point, leafy = new Float32Array(AZ * EL).fill(1), bare = new Float32Array(AZ * EL).fill(1);
    let hit = false;
    for (const t of crowns) {
      const x = t.x - px, south = t.y - py, dist = Math.hypot(x, south), cz = (t.tr + t.h) / 2, rz = (t.h - t.tr) / 2;
      if (dist > 70 || t.h <= pz) continue;
      const inside = dist <= t.r, centre = Math.atan2(x, -south), half = inside ? Math.PI : Math.asin(t.r / dist);
      const low = Math.max(0, Math.floor(Math.atan2(cz - rz - pz, dist + t.r) / STEP));
      const high = Math.min(EL - 1, Math.floor((inside ? Math.PI / 2 : Math.atan2(cz + rz - pz, dist - t.r)) / STEP));
      const first = Math.floor((centre - half) / STEP), last = Math.min(Math.floor((centre + half) / STEP), first + AZ - 1);
      for (let a = first; a <= last; a++) for (let e = low; e <= high; e++) {
        const az = (a + .5) * STEP, el = (e + .5) * STEP;
        const dx = Math.cos(el) * Math.sin(az) / t.r, dy = -Math.cos(el) * Math.cos(az) / t.r, dz = Math.sin(el) / rz;
        const ox = -x / t.r, oy = -south / t.r, oz = (pz - cz) / rz;
        const A = dx*dx + dy*dy + dz*dz, B = ox*dx + oy*dy + oz*dz, C = ox*ox + oy*oy + oz*oz - 1, disc = B*B - A*C;
        if (disc <= 0 || (-B + Math.sqrt(disc)) <= 0) continue;
        const i = e * AZ + ((a % AZ) + AZ) % AZ;
        leafy[i] *= 1 - t.d; bare[i] *= 1 - t.d * t.w; hit = true;
      }
    }
    if (!hit) return null;
    let sum = 0, total = 0;
    const [nx, ny, nz] = sample.normal;
    for (let e = 0; e < EL; e++) for (let a = 0; a < AZ; a++) {
      const az = (a + .5) * STEP, el = (e + .5) * STEP;
      const w = Math.max(0, nx * Math.cos(el) * Math.sin(az) + ny * Math.cos(el) * Math.cos(az) + nz * Math.sin(el)) * Math.cos(el);
      total += w; sum += w * leafy[e * AZ + a];
    }
    return {leafy, bare, sky: total ? sum / total : 1};
  }
  const crownThrough = (crown, east, north, z, leaf) => {
    const a = Math.floor(((Math.atan2(east, north) + 2 * Math.PI) % (2 * Math.PI)) / STEP) % AZ;
    const e = Math.min(EL - 1, Math.max(0, Math.floor(Math.asin(Math.min(1, z)) / STEP)));
    return (leaf ? crown.leafy : crown.bare)[e * AZ + a];
  };

  function solarFlux(geometry, met, offset, treeTransmission = .25, leaf = true) {
    const direct = met[offset + 3], diffuse = met[offset + 4], east = met[offset + 5], north = met[offset + 6], z = met[offset + 7];
    const [nx, ny, nz] = geometry.normal;
    const incidence = Math.max(0, nx * east + ny * north + nz * z);
    const horizontal = Math.hypot(east, north), position = azimuth(east, north) * bins / (2 * Math.PI), bin = Math.floor(position), fraction = position - bin;
    const limit = geometry.horizon[bin % bins] * (1 - fraction) + geometry.horizon[(bin + 1) % bins] * fraction;
    const treeLimit = geometry.trees[bin % bins] * (1 - fraction) + geometry.trees[(bin + 1) % bins] * fraction;
    const slope=z/Math.max(1e-9,horizontal),blocked=(geometry.slabs?.[Math.round(position)%bins]||[]).some(([a,b])=>slope>a&&slope<b);
    const beam = z > 0 && incidence > 0 && z > limit * horizontal && !blocked ? direct * incidence * (z > treeLimit * horizontal ? 1 : treeTransmission) * (geometry.crown ? crownThrough(geometry.crown, east, north, z, leaf) : 1) : 0;
    const sky = geometry.skyView + treeTransmission * (geometry.openSky - geometry.skyView);
    return beam + diffuse * sky + .2 * (diffuse + direct * Math.max(0, z)) * geometry.groundView;
  }

  function annualWaterProfile(prepared, sample, material) {
    const {weather, climate, deep, texture, moistureMode} = prepared, hydro = material.hydro;
    const limits = waterLimits(material, texture), sealed = hydro.type === 'sealed';
    const state = {water: moistureMode === 'dry' && !sealed ? 0 : limits.capacity, snow: 0};
    const demand = new Float32Array(hourCount), moisture = new Uint16Array(hourCount + 1), evap = new Uint16Array(hourCount);
    for (let h=0;h<hourCount;h++) {
      const o=h*weatherWidth, transmission=deep[h]<5?.50:.25, incident=solarFlux(sample,weather,o,transmission,h>=2160&&h<8016);
      const longwave = sample.skyView * weather[o+2] + (1-sample.skyView)*sigma*(weather[o]+273.15)**4;
      const activity = clamp((deep[h]+5)/15,.15,1);
      demand[h]=evapDemand(material,climate[h],incident,longwave,weather[o+7]>0,activity);
    }
    const theta=()=>sealed?texture.wilting+.25*(texture.field-texture.wilting):limits.minimum+state.water/(1000*limits.depth);
    const totals={rain:0,irrigation:0,evaporation:0,runoff:0,drainage:0,storageChange:0};
    for(let pass=0;pass<2;pass++) {
      const initial=state.water+state.snow;
      if(pass===1)moisture[0]=Math.round(theta()*10000);
      for(let h=0;h<hourCount;h++) {
        const o=h*weatherWidth, flux=waterStep(state,hydro,limits,texture,Math.max(0,weather[o+9]),demand[h],weather[o],h%24,moistureMode);
        if(pass===1) {
          evap[h]=Math.round(flux.evaporation*10000);moisture[h+1]=Math.round(theta()*10000);
          totals.rain+=flux.input;totals.irrigation+=flux.irrigation;totals.evaporation+=flux.evaporation;totals.runoff+=flux.runoff;totals.drainage+=flux.drainage;
        }
      }
      if(pass===1)totals.storageChange=state.water+state.snow-initial;
    }
    return {moisture,evap,totals,sealed};
  }

  function solveBlock(prepared, start) {
    const count = Math.min(blockHours, hourCount - start), {geometry, weather, deep, interior} = prepared;
    const result = new Float32Array((count + 1) * geometry.length), moisture = new Float32Array(result.length).fill(NaN), evap = new Float32Array(result.length).fill(NaN);
    for (const [sampleIndex, sample] of geometry.entries()) {
      const mat = materials[sample.material], state = column(mat), initial = modHour(start - warmupHours);
      let water = prepared.waterProfiles.get(sampleIndex);
      if(!water && mat.hydro){water=annualWaterProfile(prepared,sample,mat);prepared.waterProfiles.set(sampleIndex,water);}
      initialize(state, weather[initial * weatherWidth], mat.interior ? interior : deep[initial]);
      for (let h = -warmupHours; h < count; h++) {
        const index = modHour(start + h), offset = index * weatherWidth;
        const air = weather[offset], wind = weather[offset + 1], skyFlux = weather[offset + 2];
        const radiant = Math.pow((sample.skyView * skyFlux + (1 - sample.skyView) * sigma * (air + 273.15) ** 4) / sigma, .25) - 273.15;
        const incident = solarFlux(sample, weather, offset, deep[index] < 5 ? .50 : .25, index >= 2160 && index < 8016), rear = mat.interior ? interior : deep[index];
        const waterLoss=water?water.evap[index]/10000:0, latent=waterLoss*latentHeat(air)/3600;
        if(water)updateMoisture(state,(water.moisture[index]+water.moisture[index+1])/20000,prepared.texture);
        advance(state, air, wind, radiant, incident, rear,latent);
        advance(state, air, wind, radiant, incident, rear,latent);
        if (h >= -1) {
          const slot=(h+1)*geometry.length+sampleIndex;result[slot]=state.skin;
          if(water){if(!water.sealed)moisture[slot]=water.moisture[index+1]/10000;evap[slot]=waterLoss;}
        }
      }
    }
    return {start, count, values: result, moisture, evap};
  }

  const api = {materials, soilTextures, precipitationFromWeather, capacity, column, initialize, advance, updateMoisture, evapClimate, evapDemand, annualWaterProfile, waterLimits, waterStep, prepare, solveBlock, blockHours, hourCount, weatherWidth, bins, sigma};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof document !== 'undefined') scope.FormaThermal296 = api;
  else {
    scope.FormaThermal296=api;
    if(scope.FormaBlockThermal)return;
    let prepared = null;
    scope.onmessage = event => {
      try {
        const message = event.data;
        if (message.type === 'init') { prepared = prepare(message); scope.postMessage({type: 'ready'}); }
        else if (message.type === 'block' && prepared) {
          const result = solveBlock(prepared, message.start);
          scope.postMessage({type: 'block', ...result}, [result.values.buffer,result.moisture.buffer,result.evap.buffer]);
        }
      } catch (error) { scope.postMessage({type: 'error', message: error.message}); }
    };
  }
})(globalThis);
