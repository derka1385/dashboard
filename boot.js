if ('serviceWorker' in navigator && location.protocol !== 'file:') {
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(registration=>{
  let lastCheck=-Infinity
  function checkUpdate(){
   if(document.visibilityState==='hidden'||!navigator.onLine||performance.now()-lastCheck<10000)return
   lastCheck=performance.now()
   registration.update().catch(()=>{})
  }
  window.addEventListener('pageshow',checkUpdate)
  window.addEventListener('online',checkUpdate)
  document.addEventListener('visibilitychange',checkUpdate)
  checkUpdate()
 }).catch(() => {
  const hint = document.getElementById('offline')
  if (hint) hint.textContent = 'Le mode hors connexion est indisponible sur cet appareil.'
 })
}

