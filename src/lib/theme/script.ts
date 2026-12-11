/** Script inline exécuté avant le premier rendu : applique `data-theme` (évite le flash clair/sombre). */
export const THEME_STORAGE_KEY = "oa_theme";
export const THEME_COOKIE = "oa_theme";

export const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement,k="${THEME_STORAGE_KEY}",p=null;try{p=localStorage.getItem(k)}catch(e){}if(!p){var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]*)/);if(m)p=m[1]}if(p!=="light"&&p!=="dark")p="system";var dark=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);d.setAttribute("data-theme",dark?"dark":"light");d.setAttribute("data-theme-pref",p)}catch(e){}})();`;
