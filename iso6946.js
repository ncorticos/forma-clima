/* ISO 6946 · resistência e coeficiente de transmissão térmica de camadas homogéneas. Vale em qualquer
 * território. Sem pontes térmicas, fixações, camadas heterogéneas nem caixas de ar. */
(function (scope) {
'use strict';
// Resistências superficiais (m²·K/W) por sentido do fluxo de calor.
const RSI = {parede: .13, cobertura: .10, pavimento: .17}, RSE = .04;
function valorU(camadas, elemento) {
  if (!(elemento in RSI)) throw Error('elemento desconhecido: ' + elemento);
  return 1 / (RSI[elemento] + RSE + camadas.reduce((s, c) => s + c.thickness / c.conductivity, 0));
}
const api = {RSI, RSE, valorU};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else scope.FormaISO6946 = api;
})(typeof window !== 'undefined' ? window : globalThis);
