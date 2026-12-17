import { afterEach, describe, expect, it, vi, type Mock } from "vitest";

import { GET } from "./route";

function respostaDaApi(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function simularApi(corpo: unknown, status = 200) {
  const fetchSimulado = vi.fn<typeof fetch>(async () => respostaDaApi(corpo, status));
  vi.stubGlobal("fetch", fetchSimulado);
  return fetchSimulado;
}

function urlChamada(fetchSimulado: Mock<typeof fetch>): string {
  expect(fetchSimulado).toHaveBeenCalledTimes(1);
  const [entrada] = fetchSimulado.mock.calls[0];
  return String(entrada);
}

const URL_PADRAO = "http://localhost:8000/saude";
const PONTE_INDISPONIVEL = { detail: "api_indisponivel" };

function simularFetch(implementacao: typeof fetch) {
  const fetchSimulado = vi.fn<typeof fetch>(implementacao);
  vi.stubGlobal("fetch", fetchSimulado);
  return fetchSimulado;
}

function espiarLog() {
  return vi.spyOn(console, "error").mockImplementation(() => {});
}

function signalRecebido(fetchSimulado: Mock<typeof fetch>): AbortSignal {
  expect(fetchSimulado).toHaveBeenCalledTimes(1);
  const signal = fetchSimulado.mock.calls[0][1]?.signal;
  expect(signal).toBeInstanceOf(AbortSignal);
  return signal as AbortSignal;
}

async function esperarIndisponivel(
  resposta: Response,
  log: ReturnType<typeof espiarLog>,
  motivo: string,
) {
  expect(resposta.status).toBe(503);
  expect(await resposta.json()).toEqual(PONTE_INDISPONIVEL);
  expect(log).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith(`[api/saude] API indisponível: ${motivo}`);
}

function erroDeConexaoRecusada(): TypeError {
  // Formato real do fetch do Node 22 (undici) com a porta fechada.
  const causa = Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:8000"), {
    code: "ECONNREFUSED",
  });
  return new TypeError("fetch failed", { cause: causa });
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GET /api/saude", () => {
  it("responde 200 com Ponte, sucesso quando a API devolve API, sucesso", async () => {
    vi.stubEnv("MANU_API_URL", undefined);
    const fetchSimulado = simularApi({ status: "ok" });

    const resposta = await GET();

    expect(urlChamada(fetchSimulado)).toBe("http://localhost:8000/saude");
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ status: "ok" });
  });

  it("responde 200 com Ponte, sucesso quando a API devolve campo a mais", async () => {
    vi.stubEnv("MANU_API_URL", undefined);
    const fetchSimulado = simularApi({ status: "ok", versao: "0.1.0" });

    const resposta = await GET();

    expect(urlChamada(fetchSimulado)).toBe("http://localhost:8000/saude");
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ status: "ok" });
  });

  it("chama http://localhost:8000/saude quando MANU_API_URL não está definida", async () => {
    vi.stubEnv("MANU_API_URL", undefined);
    const fetchSimulado = simularApi({ status: "ok" });

    await GET();

    expect(urlChamada(fetchSimulado)).toBe("http://localhost:8000/saude");
  });

  it("chama http://localhost:8000/saude quando MANU_API_URL está vazia", async () => {
    vi.stubEnv("MANU_API_URL", "");
    const fetchSimulado = simularApi({ status: "ok" });

    await GET();

    expect(urlChamada(fetchSimulado)).toBe("http://localhost:8000/saude");
  });

  it("chama <MANU_API_URL>/saude quando a variável está definida", async () => {
    vi.stubEnv("MANU_API_URL", "http://api.exemplo:9000");
    const fetchSimulado = simularApi({ status: "ok" });

    await GET();

    expect(urlChamada(fetchSimulado)).toBe("http://api.exemplo:9000/saude");
  });

  describe("API indisponível", () => {
    it("responde 503 e registra conexão recusada quando a conexão é recusada", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularFetch(async () => {
        throw erroDeConexaoRecusada();
      });

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "conexão recusada");
    });

    it("responde 503 e registra falha de rede com o código quando o DNS falha", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularFetch(async () => {
        // Formato real do fetch do Node 22 (undici) quando o nome não resolve.
        const causa = Object.assign(new Error("getaddrinfo ENOTFOUND api.invalida"), {
          code: "ENOTFOUND",
        });
        throw new TypeError("fetch failed", { cause: causa });
      });

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "falha de rede (ENOTFOUND)");
    });

    it("responde 503 e registra falha de rede com a mensagem da causa sem código", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularFetch(async () => {
        // Formato real do Node 22 com MANU_API_URL=localhost:8000 (sem http://).
        throw new TypeError("fetch failed", { cause: new Error("unknown scheme") });
      });

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "falha de rede (unknown scheme)");
    });

    it("aborta aos 3 s quando o cabeçalho não chega e registra tempo esgotado", async () => {
      vi.useFakeTimers();
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularFetch(
        (_entrada, opcoes) =>
          new Promise<Response>((_resolver, rejeitar) => {
            opcoes?.signal?.addEventListener("abort", () => {
              rejeitar(opcoes.signal?.reason);
            });
          }),
      );

      const pendente = GET();
      await vi.advanceTimersByTimeAsync(2999);
      const signal = signalRecebido(fetchSimulado);
      expect(signal.aborted).toBe(false);

      await vi.advanceTimersByTimeAsync(1);
      expect(signal.aborted).toBe(true);

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(await pendente, log, "tempo esgotado");
    });

    it("responde aos 3 s quando o corpo não termina e registra tempo esgotado", async () => {
      vi.useFakeTimers();
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const corpoSemFim = new ReadableStream<Uint8Array>({
        start(controlador) {
          controlador.enqueue(new TextEncoder().encode('{"status": '));
        },
      });
      const fetchSimulado = simularFetch(
        async () =>
          new Response(corpoSemFim, {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
      );

      let respondida = false;
      const pendente = GET().then((resposta) => {
        respondida = true;
        return resposta;
      });
      await vi.advanceTimersByTimeAsync(2999);
      expect(respondida).toBe(false);
      const signal = signalRecebido(fetchSimulado);
      expect(signal.aborted).toBe(false);

      await vi.advanceTimersByTimeAsync(1);
      expect(respondida).toBe(true);
      expect(signal.aborted).toBe(true);

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(await pendente, log, "tempo esgotado");
    });

    it("responde 503 e registra status 500 quando a API devolve 500", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularApi({ detail: "erro interno" }, 500);

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "status 500");
    });

    it("responde 503 e registra status 201 quando a API devolve 201 com status ok", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularApi({ status: "ok" }, 201);

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "status 201");
    });

    it("responde 503 e registra corpo inválido quando o corpo não é JSON", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularFetch(
        async () =>
          new Response("<html>não é JSON</html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          }),
      );

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "corpo inválido");
    });

    it("responde 503 e registra corpo inválido quando o JSON é null", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularApi(null);

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "corpo inválido");
    });

    it("responde 503 e registra corpo inválido quando status não é ok", async () => {
      vi.stubEnv("MANU_API_URL", undefined);
      const log = espiarLog();
      const fetchSimulado = simularApi({ status: "erro" });

      const resposta = await GET();

      expect(urlChamada(fetchSimulado)).toBe(URL_PADRAO);
      await esperarIndisponivel(resposta, log, "corpo inválido");
    });
  });
});
