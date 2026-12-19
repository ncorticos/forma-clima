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
  const weatherWidth = 8;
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
  const soil = layer('Solo mineral', .70, .85, 1550, 1150);
  const built = (name, group, solar, emissivity, layers) => ({name, group, solar, emissivity, layers, interior: true});
  const paving = (name, solar, emissivity, layers) => ({name, group: 'ground', solar, emissivity, layers, interior: false});
  const materials = {
    wallLight: built('Reboco claro sobre alvenaria', 'wall', .35, .90, [render, brick, wool, gypsum]),
    wallDark: built('Reboco escuro sobre alvenaria', 'wall', .80, .90, [render, brick, wool, gypsum]),
    wallBrick: built('Tijolo vermelho à vista', 'wall', .71, .87, [brick, wool, gypsum]),
    wallConcrete: built('Betão aparente', 'wall', .60, .90, [concrete, wool, gypsum]),
    wallStone: built('Granito à vista', 'wall', .60, .90, [stone, wool, gypsum]),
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
    groundSoil: paving('Solo exposto seco', .70, .92, [layer('Solo superficial seco', .10, .50, 1450, 1000), soil]),
    groundGreen: paving('Solo vegetado · seco', .75, .95, [layer('Solo superficial com vegetação', .10, .65, 1350, 1200), soil])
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
      for (let i = 0; i < count; i++) nodes.push({c: dx * item.density * item.specificHeat / stepSeconds, r: dx / (2 * item.conductivity)});
    }
    const links = nodes.slice(0, -1).map((node, i) => 1 / (node.r + nodes[i + 1].r));
    return {nodes, links, skinG: 1 / nodes[0].r, rearG: 1 / (nodes.at(-1).r + (material.interior ? (material.group === 'roof' ? .10 : .13) : 0))};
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
  function advance(column, air, wind, radiant, incident, rear) {
    const {material, nodes, links, skinG, rearG, t, upper, rhs} = column;
    const hc = 5.7 + 3.8 * wind, tk = column.skin + 273.15, rk = radiant + 273.15;
    const hr = material.emissivity * sigma * (tk + rk) * (tk * tk + rk * rk);
    const externalG = hc + hr, source = hc * air + hr * radiant + material.solar * incident;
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

  function visibleSky(normal, horizon) {
    if (normal[2] > .9999) return horizon.reduce((sum, slope) => sum + 1 / (1 + slope * slope), 0) / bins;
    let visible = 0, unobstructed = 0;
    for (let k = 0; k < bins; k++) {
      const [east, north] = directions[k], horizontal = normal[0] * east + normal[1] * north;
      const minimum = Math.atan(horizon[k]);
      for (let i = 0; i < 10; i++) {
        const altitude = (i + .5) * Math.PI / 20, ca = Math.cos(altitude);
        const weight = Math.max(0, ca * horizontal + normal[2] * Math.sin(altitude)) * ca;
        unobstructed += weight;
        if (altitude > minimum) visible += weight;
      }
    }
    return unobstructed ? (1 + normal[2]) * .5 * visible / unobstructed : 0;
  }

  function prepare({samples, heights, size, half, weather, interior}) {
    // Ground temperature at the deep boundary follows the slowly varying climate.
    const deep = new Float32Array(hourCount), averageWindow = 30 * 24;
    let rolling = 0;
    for (let i = -averageWindow; i < 0; i++) rolling += weather[modHour(i) * weatherWidth];
    for (let i = 0; i < hourCount; i++) {
      deep[i] = rolling / averageWindow;
      rolling += weather[i * weatherWidth] - weather[modHour(i - averageWindow) * weatherWidth];
    }
    const geometry = samples.map(sample => {
      const horizon = obstruction(sample.point, heights, size, half);
      return {material: sample.material, normal: sample.normal, horizon, skyView: visibleSky(sample.normal, horizon), groundView: (1 - sample.normal[2]) / 2};
    });
    return {geometry, weather, deep, interior};
  }

  function solarFlux(geometry, met, offset) {
    const direct = met[offset + 3], diffuse = met[offset + 4], east = met[offset + 5], north = met[offset + 6], z = met[offset + 7];
    const [nx, ny, nz] = geometry.normal;
    const incidence = Math.max(0, nx * east + ny * north + nz * z);
    const horizontal = Math.hypot(east, north), position = azimuth(east, north) * bins / (2 * Math.PI), bin = Math.floor(position), fraction = position - bin;
    const limit = geometry.horizon[bin % bins] * (1 - fraction) + geometry.horizon[(bin + 1) % bins] * fraction;
    const beam = z > 0 && incidence > 0 && z > limit * horizontal ? direct * incidence : 0;
    return beam + diffuse * geometry.skyView + .2 * (diffuse + direct * Math.max(0, z)) * geometry.groundView;
  }

  function solveBlock(prepared, start) {
    const count = Math.min(blockHours, hourCount - start), {geometry, weather, deep, interior} = prepared;
    const result = new Float32Array((count + 1) * geometry.length);
    for (const [sampleIndex, sample] of geometry.entries()) {
      const mat = materials[sample.material], state = column(mat), initial = modHour(start - warmupHours);
      initialize(state, weather[initial * weatherWidth], mat.interior ? interior : deep[initial]);
      for (let h = -warmupHours; h < count; h++) {
        const index = modHour(start + h), offset = index * weatherWidth;
        const air = weather[offset], wind = weather[offset + 1], skyFlux = weather[offset + 2];
        const radiant = Math.pow((sample.skyView * skyFlux + (1 - sample.skyView) * sigma * (air + 273.15) ** 4) / sigma, .25) - 273.15;
        const incident = solarFlux(sample, weather, offset), rear = mat.interior ? interior : deep[index];
        advance(state, air, wind, radiant, incident, rear);
        advance(state, air, wind, radiant, incident, rear);
        if (h >= -1) result[(h + 1) * geometry.length + sampleIndex] = state.skin;
      }
    }
    return {start, count, values: result};
  }

  const api = {materials, capacity, column, initialize, advance, prepare, solveBlock, blockHours, hourCount, weatherWidth, sigma};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof document !== 'undefined') scope.FormaThermal296 = api;
  else {
    let prepared = null;
    scope.onmessage = event => {
      try {
        const message = event.data;
        if (message.type === 'init') { prepared = prepare(message); scope.postMessage({type: 'ready'}); }
        else if (message.type === 'block' && prepared) {
          const result = solveBlock(prepared, message.start);
          scope.postMessage({type: 'block', ...result}, [result.values.buffer]);
        }
      } catch (error) { scope.postMessage({type: 'error', message: error.message}); }
    };
  }
})(globalThis);
