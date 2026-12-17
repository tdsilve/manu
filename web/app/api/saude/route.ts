const URL_PADRAO_DA_API = "http://localhost:8000";
const PRAZO_MS = 3000;

function urlDaApi(): string {
  // Vazia vale como não definida (CA8).
  return process.env.MANU_API_URL || URL_PADRAO_DA_API;
}

function indisponivel(motivo: string): Response {
  console.error(`[api/saude] API indisponível: ${motivo}`);
  return Response.json({ detail: "api_indisponivel" }, { status: 503 });
}

// Rejeita quando o signal é abortado. Garante o prazo também na leitura do
// corpo, mesmo que quem entrega o corpo não respeite o signal.
function aoAbortar(signal: AbortSignal): Promise<never> {
  return new Promise((_resolver, rejeitar) => {
    signal.addEventListener("abort", () => rejeitar(signal.reason), { once: true });
  });
}

function motivoDoErroDeRede(erro: unknown): string {
  const causa = erro instanceof Error ? erro.cause : undefined;
  const codigo =
    typeof causa === "object" && causa !== null && "code" in causa ? causa.code : undefined;
  if (codigo === "ECONNREFUSED") {
    return "conexão recusada";
  }
  // Sem código, a mensagem da causa diz o que houve; a do erro é sempre
  // "fetch failed" no Node 22 (CA6).
  const detalhe =
    codigo ??
    (causa instanceof Error
      ? causa.message
      : erro instanceof Error
        ? erro.message
        : String(erro));
  return `falha de rede (${String(detalhe)})`;
}

function corpoValido(corpo: unknown): boolean {
  return (
    typeof corpo === "object" &&
    corpo !== null &&
    "status" in corpo &&
    corpo.status === "ok"
  );
}

export async function GET(): Promise<Response> {
  const controlador = new AbortController();
  // AbortController + setTimeout, e não AbortSignal.timeout: o relógio
  // simulado do Vitest controla o setTimeout (CA4).
  const prazo = setTimeout(() => controlador.abort(), PRAZO_MS);
  const abortado = aoAbortar(controlador.signal);
  // Evita rejeição não tratada quando o aborto chega sem ninguém esperando.
  abortado.catch(() => {});

  try {
    let texto: string;
    try {
      const resposta = await Promise.race([
        fetch(`${urlDaApi()}/saude`, { signal: controlador.signal }),
        abortado,
      ]);
      if (resposta.status !== 200) {
        return indisponivel(`status ${resposta.status}`);
      }
      texto = await Promise.race([resposta.text(), abortado]);
    } catch (erro) {
      if (controlador.signal.aborted) {
        return indisponivel("tempo esgotado");
      }
      return indisponivel(motivoDoErroDeRede(erro));
    }

    let corpo: unknown;
    try {
      corpo = JSON.parse(texto);
    } catch {
      return indisponivel("corpo inválido");
    }
    if (!corpoValido(corpo)) {
      return indisponivel("corpo inválido");
    }
    return Response.json({ status: "ok" });
  } finally {
    clearTimeout(prazo);
  }
}
