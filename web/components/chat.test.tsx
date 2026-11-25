// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Chat } from "@/components/chat";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
// O mascote é 3D (three.js) e não importa para o comportamento do chat.
vi.mock("@/components/manu", () => ({ Manu: () => <div data-testid="manu" /> }));
vi.mock("@/lib/use-pointer", () => ({ useFinePointer: () => false }));

const electrolux = { manual_id: "electrolux-g0045837", brand: "Electrolux", category: "geladeira", model_codes: ["DB44"] };
const brastemp = { manual_id: "brastemp-bre57fe", brand: "Brastemp", category: "geladeira", model_codes: ["BRE57FE"] };

type Match = { code: string; matched: string; product: typeof electrolux; approximate?: boolean };
const DB44: Match = { code: "DB44", matched: "DB44", product: electrolux };
const BRE: Match = { code: "BRE57FE", matched: "BRE57FE", product: brastemp };

let asked: Record<string, unknown>[];
let detect: (text: string) => object | Promise<object>;
let answer: (body: Record<string, unknown>) => object | Promise<object>;

// O modo do aparelho (claro ou escuro), como o navegador o informa pela preferência de cor.
let deviceDark: boolean;
let deviceListeners: Set<() => void>;

function setDevice(mode: "claro" | "escuro") {
  deviceDark = mode === "escuro";
  act(() => deviceListeners.forEach((notify) => notify()));
}

const appliedTheme = () => document.documentElement.dataset.theme;

// O armazenamento local do navegador, onde a preferência de tema fica gravada.
let stored: Map<string, string>;
const THEME_KEY = "manu-theme";

const themeButton = () => screen.getByRole("button", { name: /^Tema/ });
const themeOption = (name: string) => screen.getByRole("menuitemradio", { name });

async function chooseTheme(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(themeButton());
  await user.click(themeOption(name));
}

beforeEach(() => {
  asked = [];
  detect = () => ({ matches: [], unrecognized: [], only_codes: false });
  answer = () => ({ answer: "Resposta do manual.", refused: false, citations: [] });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      if (url.includes("/api/products/detect")) return Response.json(await detect(body.text));
      asked.push(body);
      return Response.json(await answer(body));
    }),
  );
  deviceDark = false;
  deviceListeners = new Set();
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return query.includes("prefers-color-scheme: dark") && deviceDark;
    },
    addEventListener: (_: string, notify: () => void) => deviceListeners.add(notify),
    removeEventListener: (_: string, notify: () => void) => deviceListeners.delete(notify),
  }));
  stored = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
    removeItem: (key: string) => void stored.delete(key),
  });
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-theme");
  vi.unstubAllGlobals();
});

// O aviso também vai para a região de leitor de tela, então o texto existe duas vezes: confere na barra visível.
const productBar = () => document.querySelector("[data-slot=product-bar]");

async function ask(user: ReturnType<typeof userEvent.setup>, question: string) {
  await user.type(screen.getByRole("textbox", { name: "Sua dúvida" }), `${question}{Enter}`);
}

describe("Nova conversa e logo (feature 5)", () => {
  it("na tela inicial não há botão de nova conversa e aparecem o mascote e os exemplos", () => {
    render(<Chat initialQuestion="" />);

    expect(screen.queryByRole("button", { name: /Nova conversa/ })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Qual é a sua dúvida?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Exemplos")).toBeInTheDocument();
    expect(screen.getByText(/diga o que acontece, onde e quando/)).toBeInTheDocument(); // dica de boa pergunta (spec 0004)
  });

  it("o botão limpa as mensagens e o aparelho e fica na tela de conversa, com o foco na barra", async () => {
    detect = () => ({ matches: [DB44], unrecognized: [], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "minha DB44 esquenta?");
    expect(await screen.findByText("Resposta do manual.")).toBeInTheDocument();
    expect(screen.getByText("DB44")).toBeInTheDocument(); // o chip

    await user.click(screen.getByRole("button", { name: /Nova conversa/ }));

    expect(screen.queryByText("Resposta do manual.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tirar aparelho" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Qual é a sua dúvida?" })).not.toBeInTheDocument(); // sem tela inicial
    expect(screen.queryByLabelText("Exemplos")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Sua dúvida" })).toHaveFocus();
  });

  it("depois de limpar, a próxima pergunta vai sem o aparelho antigo", async () => {
    detect = (text) => (text.includes("DB44") ? { matches: [DB44], unrecognized: [], only_codes: false } : { matches: [], unrecognized: [], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "minha DB44 esquenta?");
    await screen.findByText("Resposta do manual.");
    await user.click(screen.getByRole("button", { name: /Nova conversa/ }));

    await ask(user, "quanto dura a garantia?");

    await waitFor(() => expect(asked).toHaveLength(2));
    expect(asked[1]).toEqual({ question: "quanto dura a garantia?" });
  });

  it("o logo volta à tela inicial, com o mascote e os exemplos", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "quanto dura a garantia?");
    await screen.findByText("Resposta do manual.");

    await user.click(screen.getByRole("link", { name: /página inicial/ }));

    expect(screen.getByRole("heading", { name: "Qual é a sua dúvida?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Exemplos")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Nova conversa/ })).not.toBeInTheDocument();
  });

  it("uma resposta que ainda estava a caminho não reaparece na conversa nova", async () => {
    let release: (value: object) => void = () => {};
    answer = () => new Promise((resolve) => (release = resolve));
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "quanto dura a garantia?");
    await waitFor(() => expect(asked).toHaveLength(1)); // a pergunta saiu e a resposta está pendente

    await user.click(screen.getByRole("button", { name: /Nova conversa/ }));
    release({ answer: "Resposta atrasada.", refused: false, citations: [] });
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(screen.queryByText("Resposta atrasada.")).not.toBeInTheDocument();
    expect(screen.queryByText("quanto dura a garantia?")).not.toBeInTheDocument();
  });
});

describe("Detecção do modelo no chat (spec 0001)", () => {
  it("o aparelho citado vira o chip e a pergunta leva manual_id e model_code (AC-8)", async () => {
    detect = () => ({ matches: [DB44], unrecognized: [], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await ask(user, "minha DB44 esquenta?");

    await screen.findByText("Resposta do manual.");
    expect(asked[0]).toEqual({ question: "minha DB44 esquenta?", manual_id: electrolux.manual_id, model_code: "DB44" });
  });

  it("só o código escolhe o aparelho sem bolha e sem chamar a resposta (AC-14)", async () => {
    detect = () => ({ matches: [DB44], unrecognized: [], only_codes: true });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await ask(user, "DB44");

    expect(await screen.findByRole("button", { name: "Tirar aparelho" })).toBeInTheDocument();
    expect(asked).toHaveLength(0);
    expect(screen.queryByText("DB44", { selector: "p.bg-fill" })).not.toBeInTheDocument();
  });

  it("dois aparelhos abrem a escolha, e escolher envia a pergunta com ele (AC-16)", async () => {
    detect = () => ({ matches: [DB44, BRE], unrecognized: [], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "DB44 ou BRE57FE, qual esquenta mais?");

    const turn = await screen.findByText("Qual destes é o seu aparelho?");
    expect(asked).toHaveLength(0);
    await user.click(within(turn.closest("article")!).getByRole("button", { name: /BRE57FE/ }));

    await screen.findByText("Resposta do manual.");
    expect(asked[0]).toMatchObject({ manual_id: brastemp.manual_id, model_code: "BRE57FE" });
  });

  it("'Nenhum destes' pergunta sem aparelho (AC-16)", async () => {
    detect = () => ({ matches: [DB44, BRE], unrecognized: [], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "DB44 ou BRE57FE, qual esquenta mais?");

    await user.click(await screen.findByRole("button", { name: "Nenhum destes" }));

    await screen.findByText("Resposta do manual.");
    expect(asked[0]).toEqual({ question: "DB44 ou BRE57FE, qual esquenta mais?" });
  });

  it("outro manual troca o chip e avisa (AC-17)", async () => {
    detect = (text) => ({ matches: [text.includes("BRE") ? BRE : DB44], unrecognized: [], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "minha DB44 esquenta?");
    await screen.findByText("Resposta do manual.");

    await ask(user, "e a BRE57FE?");

    await waitFor(() => expect(productBar()).toHaveTextContent("Troquei para BRE57FE, geladeira Brastemp."));
    expect(productBar()).toHaveTextContent("BRE57FE");
  });

  it("código desconhecido avisa e anota, sem erro (AC-18 e spec 0003)", async () => {
    detect = () => ({ matches: [], unrecognized: ["XY99"], only_codes: false });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await ask(user, "uso o XY99 aqui");

    await waitFor(() =>
      expect(productBar()).toHaveTextContent("Não reconheci XY99; respondi com todos os manuais. Anotei o modelo para a base crescer."),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("a detecção que falha não bloqueia a pergunta (AC-9)", async () => {
    detect = () => {
      throw new Error("rede fora do ar");
    };
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await ask(user, "quanto dura a garantia?");

    expect(await screen.findByText("Resposta do manual.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("a recusa mostra a dica de como perguntar melhor (spec 0004, AC-6)", async () => {
    answer = () => ({ answer: "Não encontrei essa informação.", refused: true, citations: [] });
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await ask(user, "pergunta fora do manual");

    expect(await screen.findByText(/Dica: descreva o que acontece com as palavras do manual/)).toBeInTheDocument();
  });
});

describe("Tema segue o aparelho", () => {
  it("com o aparelho no modo escuro, a tela abre no tema escuro", () => {
    deviceDark = true;

    render(<Chat initialQuestion="" />);

    expect(appliedTheme()).toBe("dark");
  });

  it("com o aparelho no modo claro, a tela abre no tema claro", () => {
    deviceDark = false;

    render(<Chat initialQuestion="" />);

    expect(appliedTheme()).toBe("light");
  });

  it("com o manu aberto, trocar o modo do aparelho troca o tema na hora, nos dois sentidos", () => {
    render(<Chat initialQuestion="" />);

    setDevice("escuro");
    expect(appliedTheme()).toBe("dark");

    setDevice("claro");
    expect(appliedTheme()).toBe("light");
  });
});

describe("Seletor de tema", () => {
  it("o cabeçalho tem o botão de tema, e o menu mostra as três opções com 'Sistema' marcada para quem nunca escolheu", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await user.click(themeButton());

    expect(themeOption("Claro")).toHaveAttribute("aria-checked", "false");
    expect(themeOption("Escuro")).toHaveAttribute("aria-checked", "false");
    expect(themeOption("Sistema")).toHaveAttribute("aria-checked", "true");
  });

  it("escolher 'Escuro' com o aparelho no claro aplica o tema escuro, marca a opção e grava a preferência", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await chooseTheme(user, "Escuro");

    expect(appliedTheme()).toBe("dark");
    expect(stored.get(THEME_KEY)).toBe("dark");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument(); // escolher fecha o menu
    await user.click(themeButton());
    expect(themeOption("Escuro")).toHaveAttribute("aria-checked", "true");
    expect(themeOption("Sistema")).toHaveAttribute("aria-checked", "false");
  });

  it("com 'Escuro' gravado, a tela abre no escuro mesmo com o aparelho no claro", async () => {
    stored.set(THEME_KEY, "dark");
    const user = userEvent.setup();

    render(<Chat initialQuestion="" />);

    expect(appliedTheme()).toBe("dark");
    await user.click(themeButton());
    expect(themeOption("Escuro")).toHaveAttribute("aria-checked", "true");
  });

  it("um valor gravado que não é um dos três vale como 'Sistema'", async () => {
    stored.set(THEME_KEY, "sepia");
    deviceDark = true;
    const user = userEvent.setup();

    render(<Chat initialQuestion="" />);

    expect(appliedTheme()).toBe("dark");
    await user.click(themeButton());
    expect(themeOption("Sistema")).toHaveAttribute("aria-checked", "true");
  });

  it("escolher 'Claro' com o aparelho no escuro aplica o tema claro e grava a preferência", async () => {
    deviceDark = true;
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    await chooseTheme(user, "Claro");

    expect(appliedTheme()).toBe("light");
    expect(stored.get(THEME_KEY)).toBe("light");
  });

  it("com tema fixo, a mudança de modo do aparelho não troca o tema", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await chooseTheme(user, "Claro");

    setDevice("escuro");

    expect(appliedTheme()).toBe("light");
  });

  it("voltar para 'Sistema' volta a seguir o aparelho", async () => {
    stored.set(THEME_KEY, "light");
    deviceDark = true;
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    expect(appliedTheme()).toBe("light");

    await chooseTheme(user, "Sistema");

    expect(appliedTheme()).toBe("dark");
    expect(stored.get(THEME_KEY)).toBe("system");
    setDevice("claro");
    expect(appliedTheme()).toBe("light");
  });

  it("trocar de tema no meio da conversa mantém as perguntas e respostas, e a conversa segue", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    await ask(user, "quanto dura a garantia?");
    await screen.findByText("Resposta do manual.");

    await chooseTheme(user, "Escuro");

    expect(appliedTheme()).toBe("dark");
    expect(screen.getByText("quanto dura a garantia?")).toBeInTheDocument();
    expect(screen.getByText("Resposta do manual.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Nova conversa/ })).toBeInTheDocument(); // os dois no cabeçalho
    await ask(user, "e a instalação?");
    await waitFor(() => expect(asked).toHaveLength(2));
  });

  it("o botão diz qual é a preferência ativa a quem usa leitor de tela", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    expect(themeButton()).toHaveAccessibleName("Tema: Sistema");

    await chooseTheme(user, "Escuro");

    expect(themeButton()).toHaveAccessibleName("Tema: Escuro");
  });

  it("só com o teclado dá para abrir o menu, percorrer as opções, escolher e fechar com Esc", async () => {
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);

    themeButton().focus();
    await user.keyboard("{Enter}");
    expect(themeOption("Claro")).toHaveFocus(); // o foco entra na primeira opção
    await user.keyboard("{ArrowDown}");
    expect(themeOption("Escuro")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(themeOption("Sistema")).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    await user.keyboard("{Enter}");

    expect(appliedTheme()).toBe("dark");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(themeButton()).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(appliedTheme()).toBe("dark");
  });

  it("com o armazenamento local bloqueado, a tela abre seguindo o aparelho e a troca funciona sem erro", async () => {
    const blocked = () => {
      throw new DOMException("bloqueado", "SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, removeItem: blocked });
    deviceDark = true;
    const user = userEvent.setup();
    render(<Chat initialQuestion="" />);
    expect(appliedTheme()).toBe("dark");

    await chooseTheme(user, "Claro");

    expect(appliedTheme()).toBe("light");
    await user.click(themeButton());
    expect(themeOption("Claro")).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
