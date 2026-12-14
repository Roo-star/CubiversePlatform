(() => {
  const soundVersion = document.currentScript.dataset.soundVersion;
  const slug = location.search.slice(1);
  const cdn = 'https://unpkg.com/';
  const darkThemes = new Set(['pixel', 'shapeDark', 'crt']);
  const noSound = { setTempo() {}, playMml() {}, stopMml() {} };

  function loadScript(src, timeout = 0) {
    return new Promise(resolve => {
      const script = document.createElement('script');
      let timer;
      function finish(loaded) {
        clearTimeout(timer);
        script.onload = script.onerror = null;
        if (!loaded) script.remove();
        resolve(loaded);
      }
      script.src = src;
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      if (timeout) timer = setTimeout(() => finish(false), timeout);
      document.head.append(script);
    });
  }

  const optional = path => loadScript(cdn + path, 1600);

  async function launch() {
    if (!/^[a-z][a-z0-9]{0,40}$/.test(slug) || !await loadScript('./' + slug + '/main.js') ||
        typeof update !== 'function') {
      throw Error('The original game files could not be loaded.');
    }

    const settings = typeof options === 'object' && options !== null ? options : (window.options = {});
    const theme = settings.theme || 'simple';
    const wantsPixi = theme !== 'simple' && theme !== 'dark';
    const sound = settings.isSoundEnabled !== false;
    const [audio, graphics] = await Promise.all([
      sound && optional('sounds-some-sounds@' + soundVersion + '/build/index.js'),
      wantsPixi && optional('pixi.js@5.3.0/dist/pixi.min.js').then(pixi =>
        pixi && optional('pixi-filters@3.1.1/dist/pixi-filters.js')),
    ]);

    if (!audio || typeof window.sss?.startAudio !== 'function') {
      settings.isSoundEnabled = false;
      window.sss = noSound;
    }
    if (wantsPixi && (!graphics || !window.PIXI?.Application)) settings.theme = darkThemes.has(theme) ? 'dark' : 'simple';

    // These exports are optional features of the upstream development player.
    settings.isCapturing = false;
    settings.isMinifying = false;
    if (settings.isRewindEnabled && typeof window.cloneDeep !== 'function') settings.isRewindEnabled = false;

    onLoad();
    document.documentElement.dataset.gameState = 'ready';
  }

  launch().catch(error => {
    console.error(error);
    document.documentElement.dataset.gameState = 'error';
    document.body.textContent = 'This game could not start. Use Reload game to try again.';
  });
})();
