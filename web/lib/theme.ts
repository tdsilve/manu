// Tema aplicado: o que a tela mostra. É marcado em `data-theme` no elemento raiz,
// e as cores de `app/globals.css` saem dele.
export type AppliedTheme = "light" | "dark";

// A preferência de cor do aparelho, como o navegador a informa.
export const DEVICE_DARK = "(prefers-color-scheme: dark)";

// Roda no <head>, antes da primeira pintura: a página já abre no tema do aparelho,
// sem mostrar o claro antes (ver `app/layout.tsx`). Faz a mesma conta de `useTheme`.
export const THEME_SCRIPT = `(function(){try{document.documentElement.setAttribute("data-theme",window.matchMedia("${DEVICE_DARK}").matches?"dark":"light")}catch(e){}})()`;
