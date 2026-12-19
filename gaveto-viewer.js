/* The original model is loaded only when the reference is selected. */
(() => {
  let viewer, frame = 0, latestYaw = 129, latestPitch = 20;
  window.drawGaveto = (yaw, pitch) => {
    latestYaw = yaw;
    latestPitch = pitch;
    if (!document.querySelector('.gavetoCanvas')) return;
    if (frame) return;
    frame = requestAnimationFrame(async () => {
      frame = 0;
      try {
        viewer ||= import('./gaveto-renderer.js');
        const module = await viewer;
        await module.redraw(latestYaw, latestPitch);
      } catch (error) { console.warn('Visualização Blender:', error); }
    });
  };
  window.drawGavetoMap = (map, configuration) => {
    if (!configuration && !viewer) return;
    viewer ||= import('./gaveto-renderer.js');
    viewer.then(module => module.syncMapModel(map, configuration)).catch(error => console.warn('Modelo Blender no mapa:',error));
  };
  window.gavetoThermal = (map, values) => viewer?.then(module => module.updateMapThermal(map,values)).catch(error => console.warn('Temperatura Blender:',error));
  window.addEventListener('resize', () => window.drawGaveto(latestYaw, latestPitch));
})();
