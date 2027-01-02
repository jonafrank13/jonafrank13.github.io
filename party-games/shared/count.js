// Counts visits to the party games with Cloudflare Web Analytics. It sets no cookies.
// It sends the page's address without the part after # or ?, so game codes stay private.
// Only the party games load this. The toddler games promise no tracking.
(() => {
  const token = {
    'jonafrank.in': '6feb2e884e884284bbc1a90552c7d909',
    'jonafrank13.github.io': 'aa79ecdcbbef497db1dcb12b659dfcb2',
  }[location.hostname];
  if (!token) return;
  const s = document.createElement('script');
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.defer = true;
  s.dataset.cfBeacon = JSON.stringify({ token, spa: false });
  document.head.append(s);
})();
