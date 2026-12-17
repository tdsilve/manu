// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

import Home from "./page";

const VERIFICANDO = "Verificando a API…";
const SUCESSO = "A API está funcionando.";
const ERRO = "Não foi possível falar com a API agora.";

const PONTE_SUCESSO = { status: "ok" };
const PONTE_INDISPONIVEL = { detail: "api_indisponivel" };

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function simularFetch(implementacao: typeof fetch): Mock<typeof fetch> {
  const fetchSimulado = vi.fn<typeof fetch>(implementacao);
  vi.stubGlobal("fetch", fetchSimulado);
  return fetchSimulado;
}

function respostaJson(corpo: unknown, status: number): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function conferirChamada(fetchSimulado: Mock<typeof fetch>) {
  expect(fetchSimulado).toHaveBeenCalledTimes(1);
  expect(String(fetchSimulado.mock.calls[0][0])).toBe("/api/saude");
}

async function abrirPagina() {
  await act(async () => {
    root.render(<Home />);
  });
}

async function esperarResposta() {
  await act(async () => {
    await new Promise((resolver) => setTimeout(resolver, 0));
  });
}

function regiaoStatus(): HTMLElement {
  const regioes = container.querySelectorAll<HTMLElement>('[role="status"]');
  expect(regioes).toHaveLength(1);
  return regioes[0];
}

describe("página inicial", () => {
  it("mostra 'Verificando a API…' na região de status enquanto a API não responde", async () => {
    const fetchSimulado = simularFetch(() => new Promise<Response>(() => {}));

    await abrirPagina();

    conferirChamada(fetchSimulado);
    expect(regiaoStatus().textContent).toBe(VERIFICANDO);
  });

  it("mostra 'A API está funcionando.' com o exemplo 'Ponte, sucesso'", async () => {
    const fetchSimulado = simularFetch(async () => respostaJson(PONTE_SUCESSO, 200));

    await abrirPagina();
    await esperarResposta();

    conferirChamada(fetchSimulado);
    expect(regiaoStatus().textContent).toBe(SUCESSO);
  });

  describe("mostra a mensagem de erro, sem erro na tela", () => {
    const casos: Array<[string, typeof fetch]> = [
      [
        "exemplo 'Ponte, API indisponível' (503)",
        async () => respostaJson(PONTE_INDISPONIVEL, 503),
      ],
      ["status 500", async () => new Response("Internal Server Error", { status: 500 })],
      [
        "200 com corpo que não é JSON",
        async () => new Response("<html>não é json</html>", { status: 200 }),
      ],
      ["200 com status diferente de ok", async () => respostaJson({ status: "erro" }, 200)],
      [
        "falha de rede",
        async () => {
          throw new TypeError("Failed to fetch");
        },
      ],
    ];

    it.each(casos)("%s", async (_nome, implementacao) => {
      const fetchSimulado = simularFetch(implementacao);

      await abrirPagina();
      await esperarResposta();

      conferirChamada(fetchSimulado);
      expect(regiaoStatus().textContent).toBe(ERRO);
      expect(container.textContent).toBe(ERRO);
    });
  });

  it("troca a mensagem dentro da mesma região de status, presente desde o primeiro estado", async () => {
    let responder: (resposta: Response) => void = () => {};
    const fetchSimulado = simularFetch(
      () =>
        new Promise<Response>((resolver) => {
          responder = resolver;
        }),
    );

    await abrirPagina();
    const regiaoInicial = regiaoStatus();
    expect(regiaoInicial.textContent).toBe(VERIFICANDO);

    await act(async () => {
      responder(respostaJson(PONTE_SUCESSO, 200));
    });
    await esperarResposta();

    conferirChamada(fetchSimulado);
    expect(regiaoStatus()).toBe(regiaoInicial);
    expect(regiaoInicial.isConnected).toBe(true);
    expect(regiaoInicial.textContent).toBe(SUCESSO);
  });
});
