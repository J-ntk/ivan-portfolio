/**
 * Runs before first paint: applies the saved theme, marks Chromium (which can render
 * the SVG refraction on glass), and sends a visitor who prefers Russian or Greek
 * (saved choice, or their phone's language on a first visit) from an English page
 * to the same page in their language. Russian and Greek addresses are never redirected,
 * so shared links always open in the language they were shared in.
 */
export const prefsScript = `(function(){var d=document.documentElement;try{d.classList.add('js');if(/Chrome\\//.test(navigator.userAgent))d.classList.add('refract');var t=localStorage.getItem('theme');d.dataset.theme=t==='light'?'light':'dark';if(d.lang==='en'){var l=localStorage.getItem('lang');if(!l){var n=(navigator.language||'en').slice(0,2).toLowerCase();l=n==='ru'||n==='el'?n:'en';}if(l==='ru'||l==='el'){var p=location.pathname;location.replace('/'+l+(p==='/'?'':p)+location.search+location.hash);}}}catch(e){d.dataset.theme='dark';}})();`;
