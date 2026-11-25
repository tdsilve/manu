"use client";

import { useLayoutEffect, useState } from "react";
import {
  DEVICE_DARK,
  THEME_COLOR,
  THEME_STORAGE_KEY,
  parsePreference,
  type AppliedTheme,
  type ThemePreference,
} from "@/lib/theme";

// A marcação da cor da barra do navegador: a que o script do <head> criou, ou uma nova.
function themeColorMeta() {
  const existing = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (existing) return existing;
  const meta = document.createElement("meta");
  meta.name = "theme-color";
  return document.head.appendChild(meta);
}

// Marca o tema no elemento raiz e leva a cor da barra do navegador junto.
// A troca é seca: as transições de cor ficam desligadas enquanto os tokens mudam.
function applyTheme(theme: AppliedTheme) {
  const root = document.documentElement;
  themeColorMeta().content = THEME_COLOR[theme];
  if (root.dataset.theme === theme) return;
  const freeze = document.createElement("style");
  freeze.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(freeze);
  root.dataset.theme = theme;
  // Ler um estilo calculado obriga o navegador a aplicar as cores novas já sem transição.
  void window.getComputedStyle(document.body).color;
  freeze.remove();
}

function readPreference(): ThemePreference {
  try {
    return parsePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

// A preferência de tema da pessoa e a troca dela. Em "system", o tema aplicado segue o aparelho
// e acompanha quando ele muda de modo; com tema fixo, a mudança do aparelho é ignorada.
// O script do <head> já fez a primeira marcação; aqui ela é refeita antes da pintura.
export function useTheme() {
  // Nula até a leitura do que está gravado, que só o navegador tem: o servidor desenha "Sistema".
  const [preference, setPreference] = useState<ThemePreference | null>(null);

  useLayoutEffect(() => setPreference(readPreference()), []);

  useLayoutEffect(() => {
    if (!preference) return;
    const device = window.matchMedia(DEVICE_DARK);
    const apply = () => applyTheme(preference === "system" ? (device.matches ? "dark" : "light") : preference);
    apply();
    if (preference !== "system") return;
    device.addEventListener("change", apply);
    return () => device.removeEventListener("change", apply);
  }, [preference]);

  // Sem acesso ao armazenamento, a escolha vale enquanto a página estiver aberta.
  function choose(next: ThemePreference) {
    setPreference(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
  }

  return { preference: preference ?? "system", choose };
}
