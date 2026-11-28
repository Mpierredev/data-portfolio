import { expect, test, type Page } from "@playwright/test";

function trackRuntimeErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`);
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      errors.push(`http ${response.status()}: ${response.url()}`);
    }
  });
  return errors;
}

test.describe("navigation, MDX project page, SEO, 404, and mobile layout", () => {
  test("navigates across home, MDX project, language switch, and about without console errors", async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);

    await page.goto("/pt");
    const homeCover = page.locator("article img").first();
    await expect(homeCover).toBeVisible();
    await expect(async () => {
      const width = await homeCover.evaluate((img: HTMLImageElement) => img.naturalWidth);
      expect(width).toBeGreaterThan(0);
    }).toPass();

    await page.getByRole("link", { name: /Exemplo fictício: análise de retenção/i }).click();
    await expect(page).toHaveURL(/\/pt\/projects\/exemplo-ficticio$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Exemplo fictício");
    await expect(page.getByRole("heading", { level: 2, name: "Pergunta" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Resultado" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir visualização externa" })).toBeVisible();

    await expect(page).toHaveTitle(/Exemplo fictício: análise de retenção de clientes/);
    await expect(page.locator('link[rel="alternate"][hreflang="pt"]')).toHaveAttribute(
      "href",
      /\/pt\/projects\/exemplo-ficticio$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      /\/en\/projects\/exemplo-ficticio$/,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /Exemplo fictício/,
    );

    await page.getByRole("link", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/projects\/exemplo-ficticio$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 2, name: "Question" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Result" })).toBeVisible();

    await page.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/en\/about$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About");

    expect(errors).toEqual([]);
  });

  test("serves localized 404 pages with HTTP 404 status", async ({ page }) => {
    const ptResponse = await page.goto("/pt/rota-que-nao-existe");
    expect(ptResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Página não encontrada");

    const enResponse = await page.goto("/en/missing-page");
    expect(enResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  });

  test("avoids horizontal overflow at 360px viewport width", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });

    await page.goto("/pt");
    const homeScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(homeScrollWidth).toBeLessThanOrEqual(360);

    await page.goto("/pt/projects/exemplo-ficticio");
    const projectScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(projectScrollWidth).toBeLessThanOrEqual(360);
  });
});
