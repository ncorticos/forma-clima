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
        viewer ||= import('./gaveto-renderer.js?v=2.16.11');
        const module = await viewer;
        await module.redraw(latestYaw, latestPitch);
      } catch (error) { console.warn('Visualização Blender:', error); }
    });
  };
  window.drawGavetoMap = (map, configuration) => {
    if (!configuration && !viewer) return;
    viewer ||= import('./gaveto-renderer.js?v=2.16.11');
    viewer.then(module => module.syncMapModel(map, configuration)).catch(error => console.warn('Modelo Blender no mapa:',error));
  };
  let analysisFrame=0,latestAnalysis=null;
  window.drawGavetoAnalysis = (...args) => {
    latestAnalysis=args;
    if(analysisFrame)return;
    analysisFrame=requestAnimationFrame(async()=>{
      analysisFrame=0;
      viewer ||= import('./gaveto-renderer.js?v=2.16.11');
      try{(await viewer).redrawAnalysis(...latestAnalysis);}catch(error){console.warn('Análise Blender:',error);}
    });
  };
  window.gavetoMapGlass = (map,glass) => viewer?.then(module=>module.updateMapGlass(map,glass)).catch(error=>console.warn('Vidros Blender:',error));
  window.gavetoMapSurface = (map,surface) => viewer?.then(module=>module.updateMapSurface(map,surface)).catch(error=>console.warn('Superfícies Blender:',error));
  window.addEventListener('resize', () => {window.drawGaveto(latestYaw, latestPitch);if(latestAnalysis&&document.querySelector('.gavetoAnalysisCanvas'))window.drawGavetoAnalysis(...latestAnalysis);});
})();
