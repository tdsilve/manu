import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

function respostaDaApi(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function simularApi(corpo: unknown, status = 200) {
  const fetchSimulado = vi.fn(async () => respostaDaApi(corpo, status));
  vi.stubGlobal("fetch", fetchSimulado);
  return fetchSimulado;
}

function urlChamada(fetchSimulado: ReturnType<typeof simularApi>): string {
  expect(fetchSimulado).toHaveBeenCalledTimes(1);
  const [entrada] = fetchSimulado.mock.calls[0] as unknown as [unknown];
  return String(entrada);
}

afterEach(() => {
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
});
