import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SUCESSO = "A API está funcionando.";
const ERRO = "Não foi possível falar com a API agora.";
const LARGURAS = [320, 390, 768, 1440];
const TAGS_WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function conferirAcessibilidadeESemRolagem(page: Page): Promise<void> {
  const resultado = await new AxeBuilder({ page }).withTags(TAGS_WCAG).analyze();
  expect(resultado.violations).toEqual([]);

  const larguras = await page.evaluate(() => ({
    conteudo: document.documentElement.scrollWidth,
    janela: window.innerWidth,
  }));
  expect(larguras.conteudo).toBeLessThanOrEqual(larguras.janela);
}

test("CA13: a página está em pt-BR e tem a meta viewport", async ({ page }) => {
  await page.goto("/");

  const idioma = await page.evaluate(() => document.documentElement.lang);
  expect(idioma).toBe("pt-BR");

  const viewport = await page
    .locator('meta[name="viewport"]')
    .getAttribute("content");
  expect(viewport).toContain("width=device-width");
});

test("CA14: a página mostra que a API está funcionando, com a API e a web reais", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("status")).toHaveText(SUCESSO);
});

for (const largura of LARGURAS) {
  test.describe(`CA15: largura de ${largura} px`, () => {
    test.use({ viewport: { width: largura, height: 800 } });

    test("com a API real, sem violação do axe e sem rolagem horizontal", async ({
      page,
    }) => {
      await page.goto("/");
      // O axe só roda depois do texto final.
      await expect(page.getByRole("status")).toHaveText(SUCESSO);

      await conferirAcessibilidadeESemRolagem(page);
    });

    test("com /api/saude respondendo 503, sem violação do axe e sem rolagem horizontal", async ({
      page,
    }) => {
      // Exemplo "Ponte, API indisponível" do Contrato.
      await page.route("**/api/saude", (rota) =>
        rota.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ detail: "api_indisponivel" }),
        }),
      );
      await page.goto("/");
      await expect(page.getByRole("status")).toHaveText(ERRO);

      await conferirAcessibilidadeESemRolagem(page);
    });
  });
}
