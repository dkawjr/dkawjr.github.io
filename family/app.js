(() => {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'}).catch(() => {});
  const current = document.querySelector('script[src^="archive.js"]').getAttribute('src');
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let checking = false;
  async function check() {
    if (!installed() || checking || document.hidden || !navigator.onLine) return;
    checking = true;
    try {
      const page = await fetch('./', {cache:'no-store'});
      if (!page.ok) return;
      const next = (await page.text()).match(/src="(archive\.js\?v=\d+)"/)?.[1];
      if (next && Number(next.split('=')[1]) > Number(current.split('=')[1]) &&
          !document.querySelector('dialog[open],input:focus,textarea:focus')) {
        location.reload();
      }
    } catch { /* The last downloaded tree stays available. */ }
    finally { checking = false; }
  }
  if (installed()) {
    setTimeout(check, 5000);
    setInterval(check, 30 * 60 * 1000);
  }
  document.addEventListener('visibilitychange', check);
  window.addEventListener('online', () => setTimeout(check, 1500));
  window.addEventListener('pageshow', e => { if (e.persisted) check(); });
})();
