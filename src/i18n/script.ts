/**
 * Runs before first paint: applies the saved (or phone's) language and theme,
 * and marks Chromium browsers, which can render the SVG refraction filter on glass.
 */
export const prefsScript = `(function(){var d=document.documentElement;try{d.classList.add('js');if(/Chrome\\//.test(navigator.userAgent))d.classList.add('refract');var l=localStorage.getItem('lang');if(!l){var n=(navigator.language||'en').slice(0,2).toLowerCase();l=n==='ru'||n==='el'?n:'en';}d.lang=l;var t=localStorage.getItem('theme');d.dataset.theme=t==='light'?'light':'dark';}catch(e){d.dataset.theme='dark';}})();`;
