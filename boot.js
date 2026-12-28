if ('serviceWorker' in navigator && location.protocol !== 'file:') {
 navigator.serviceWorker.register('./sw.js').catch(() => {
  const hint = document.getElementById('offline')
  if (hint) hint.textContent = 'Le mode hors connexion est indisponible sur cet appareil.'
 })
}
