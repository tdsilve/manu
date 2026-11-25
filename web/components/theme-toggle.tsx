"use client";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ThemePreference } from "@/lib/theme";
import { useTheme } from "@/lib/use-theme";

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Icons.sun }[] = [
  { value: "light", label: "Claro", Icon: Icons.sun },
  { value: "dark", label: "Escuro", Icon: Icons.moon },
  { value: "system", label: "Sistema", Icon: Icons.monitor },
];

// Seletor de tema do cabeçalho: o ícone mostra a preferência ativa e o menu troca entre as três.
export function ThemeToggle() {
  const { preference, choose } = useTheme();
  const active = OPTIONS.find((option) => option.value === preference) ?? OPTIONS[2];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="w-9 px-0" aria-label={`Tema: ${active.label}`}>
          <active.Icon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label="Tema">
        <DropdownMenuRadioGroup value={preference} onValueChange={(value) => choose(value as ThemePreference)}>
          {OPTIONS.map(({ value, label, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
