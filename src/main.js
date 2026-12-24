import '@fontsource/saira-condensed/latin-600.css'; import '@fontsource/saira-condensed/latin-700.css'; import '@fontsource/saira-condensed/latin-800.css'; import '@fontsource/saira/latin-400.css'; import '@fontsource/saira/latin-600.css';
import './style.css';
import { Game } from './game.js';
const g = (window.game = new Game()); g.boot().catch((e) => { console.error(e); const p = document.getElementById('load'); if (p) { p.classList.add('bad'); p.querySelector('p').textContent = /webgl/i.test(String(e)) ? 'This browser cannot draw 3D (WebGL 2). Try Chrome or update your browser.' : 'The game could not load. Check your connection and reload the page.'; } });
if ('serviceWorker' in navigator && import.meta.env.PROD && !window.deck) navigator.serviceWorker.register('/sw.js').catch(() => {});
