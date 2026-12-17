"use client";

import { useEffect, useState } from "react";

type Estado = "verificando" | "funcionando" | "indisponivel";

const MENSAGENS: Record<Estado, string> = {
  verificando: "Verificando a API…",
  funcionando: "A API está funcionando.",
  indisponivel: "Não foi possível falar com a API agora.",
};

async function consultarSaude(): Promise<Estado> {
  try {
    const resposta = await fetch("/api/saude", { cache: "no-store" });
    if (resposta.status !== 200) {
      return "indisponivel";
    }
    const corpo: unknown = await resposta.json();
    const ok =
      typeof corpo === "object" &&
      corpo !== null &&
      (corpo as { status?: unknown }).status === "ok";
    return ok ? "funcionando" : "indisponivel";
  } catch {
    // Falha de rede ou corpo que não é JSON: a página mostra a mensagem de erro (CA10).
    return "indisponivel";
  }
}

export default function Home() {
  const [estado, setEstado] = useState<Estado>("verificando");

  useEffect(() => {
    let ativo = true;
    consultarSaude().then((resultado) => {
      if (ativo) {
        setEstado(resultado);
      }
    });
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <main>
      <p role="status">{MENSAGENS[estado]}</p>
    </main>
  );
}
