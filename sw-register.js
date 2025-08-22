let deferredPrompt; const btn = document.getElementById('installBtn');
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js'); }
window.addEventListener('beforeinstallprompt', (e)=>{ e.preventDefault(); deferredPrompt=e; if(btn) btn.style.display='block'; });
btn?.addEventListener('click', async()=>{ if(!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; btn.style.display='none'; });
