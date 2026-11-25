"use client";

import { useLayoutEffect } from "react";
import { DEVICE_DARK, type AppliedTheme } from "@/lib/theme";

// Marca no elemento raiz o tema do aparelho e acompanha quando ele muda de modo.
// O script do <head> já fez a primeira marcação; aqui ela é refeita antes da pintura.
export function useTheme() {
  useLayoutEffect(() => {
    const device = window.matchMedia(DEVICE_DARK);
    const apply = () => {
      const theme: AppliedTheme = device.matches ? "dark" : "light";
      document.documentElement.dataset.theme = theme;
    };
    apply();
    device.addEventListener("change", apply);
    return () => device.removeEventListener("change", apply);
  }, []);
}
