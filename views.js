// tells the server a page was opened, so it can keep a daily count for my stats page.
// it only sends the page name. skipped on localhost, and in any browser that has opened the stats page (mine)
(() => {
  if (['localhost', '127.0.0.1'].includes(location.hostname)) return;
  try { if (localStorage.getItem('skipCount')) return; } catch {}

  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  navigator.sendBeacon('/api/views', new Blob([JSON.stringify({ page })], { type: 'application/json' }));
})();
