(() => {
  'use strict';
  const launch = document.getElementById('pwa-install');
  const status = document.getElementById('pwa-status');
  const offlineStatus = document.getElementById('pwa-offline-status');
  const offlineNotice = document.getElementById('pwa-offline-notice');
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let installEvent = null;
  const write = (element,message) => { if(element) element.textContent=message; };
  const onlineState = () => {
    if(offlineNotice) offlineNotice.hidden = navigator.onLine;
  };
  window.addEventListener('online',onlineState);
  window.addEventListener('offline',onlineState);
  onlineState();
  if (launch) {
    if (standalone()) write(status,'The academy app is already open in standalone mode.');
    window.addEventListener('beforeinstallprompt',event => {
      event.preventDefault();
      installEvent=event;
      if (!standalone()) {launch.hidden=false; write(status,'Your browser supports direct installation.');}
    });
    launch.addEventListener('click',async () => {
      const prompt=installEvent;
      if(!prompt) return;
      installEvent=null;
      launch.hidden=true;
      try {
        await prompt.prompt();
        const choice=await prompt.userChoice;
        write(status,choice.outcome==='accepted'?'Installation accepted. Check your home screen or app menu.':'Installation cancelled. Use the browser menu to try again.');
      } catch {write(status,'Use your browser menu to install the app.');}
    });
    window.addEventListener('appinstalled',() => {launch.hidden=true;installEvent=null;write(status,'Academy app installed.');});
  }
  async function prepare() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
      write(offlineStatus,'Offline storage is not supported in this browser.');return;
    }
    try {
      // A failed update check must not hide resources already available offline.
      if (navigator.onLine) {
        try { await navigator.serviceWorker.register(new URL('service-worker.js',document.baseURI),{scope:'./',updateViaCache:'none'}); }
        catch (error) { if (!await navigator.serviceWorker.getRegistration()) throw error; }
      } else if (!await navigator.serviceWorker.getRegistration()) {
        write(offlineStatus,'Connect to the internet once to prepare offline resources.');return;
      }
      if (!offlineStatus) return;
      await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('pending')),25000))]);
      // Check exact stored assets, not just the presence of a service worker.
      const cacheNames = (await caches.keys()).filter(name=>name.startsWith('iitian-ajay-maths-public-'));
      const required=[
  'index.html','install-app.html','offline-formulas.html','math-assistant.html','math-lab.html',
  'maths-games.html','games-engine.js?v=1','games.js?v=2','games.css?v=2','sudoku-engine.js?v=1','sudoku.js?v=1',
  'geometry-visualizer.html','geometry-visualizer.js?v=1','geometry-visualizer.css?v=1',
  'math-lab-engine.js?v=1','math-lab.js?v=1','math-lab.css?v=1',
  'calculator.html','calculator-engine.js?v=1','calculator.js?v=1','calculator.css?v=1',
  'flashcards.html','flashcard-engine.js?v=1','flashcard-data.js?v=1','flashcards.js?v=1','flashcards.css?v=1',
  'search.html','search-engine.js?v=iaa1','search-public.js?v=1','search.js?v=1','search.css?v=1','chapters.js',
  'iaa-notes.html','concept-notes.html','concept-notes-data.js?v=1','concept-notes.js?v=1','concept-notes.css?v=1',
  'start-here.html','start-here.js?v=concept1','start-here.css?v=1',
  'academy-v2.css?v=a11y1','academy-tools.css?v=1','app.js?v=a11y1',
  'pwa.css?v=1','pwa.js?v=1','offline-formulas.js?v=search1','academy-library-data.js?v=latex1','academy-math.js?v=1','academy-math.css?v=1',
  'math-engine.js?v=1','math-assistant.js?v=1','academy-logo-128.webp','academy-logo.webp',
  'ajay-kumar-founder-480.webp','ajay-kumar-founder-720.webp','ajay-kumar-founder.webp',
  'favicon.png','manifest.webmanifest','app-icon-192.png','app-icon-512.png','app-icon-maskable.png'
];
      let ready=false;
      for(const name of cacheNames){
        const cache=await caches.open(name);
        const results=await Promise.all(required.map(file=>cache.match(new URL(file,document.baseURI).href)));
        if(results.every(Boolean)){ready=true;break;}
      }
      write(offlineStatus,ready?'Offline resources ready. Formulas, maths solver, mathematics lab, Venn diagrams and geometry, calculator, local academy search, the getting started guide, IAA Notes catalogue, interactive concept notes, maths games and session-only flashcards can be used without internet on this device.':'Offline resources are not ready. Reload this page with an internet connection.');
    } catch {
      write(offlineStatus,'Offline preparation is not complete. Connect to the internet and reload this page.');
    }
  }
  if(document.readyState==='complete') prepare(); else window.addEventListener('load',prepare,{once:true});
})();



