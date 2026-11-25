// Tema aplicado: o que a tela mostra. É marcado em `data-theme` no elemento raiz,
// e as cores de `app/globals.css` saem dele.
export type AppliedTheme = "light" | "dark";

// Preferência: o que a pessoa escolheu. Em "system", o tema aplicado vem do aparelho.
export type ThemePreference = AppliedTheme | "system";

// Onde a preferência fica gravada, no armazenamento local do navegador.
export const THEME_STORAGE_KEY = "manu-theme";

// Cor da barra do navegador em cada tema: o fundo (`--bg` em `app/globals.css`).
export const THEME_COLOR: Record<AppliedTheme, string> = { light: "#f8f6fc", dark: "#171229" };

// A preferência de cor do aparelho, como o navegador a informa.
export const DEVICE_DARK = "(prefers-color-scheme: dark)";

// Um valor gravado que não seja um dos três vale como ausência de preferência: "system".
export const parsePreference = (stored: string | null): ThemePreference =>
  stored === "light" || stored === "dark" ? stored : "system";

// Roda no <head>, antes da primeira pintura: a página já abre no tema certo, sem mostrar
// o claro antes (ver `app/layout.tsx`). Faz a mesma conta de `useTheme`: a preferência gravada
// e, sem ela (ou sem acesso ao armazenamento), o modo do aparelho. Também cria a marcação da cor
// da barra do navegador, que `useTheme` atualiza a cada troca; ela fica fora do React de propósito,
// porque ele duplicaria uma marcação sua que tivesse sido alterada antes da hidratação.
export const THEME_SCRIPT = `(function(){var p=null;try{p=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}try{var t=p==="light"||p==="dark"?p:window.matchMedia("${DEVICE_DARK}").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t);var m=document.createElement("meta");m.name="theme-color";m.content=t==="dark"?"${THEME_COLOR.dark}":"${THEME_COLOR.light}";document.head.appendChild(m)}catch(e){}})()`;
