import { expect, test } from "@playwright/test";

test.describe("EmbedFrame on-demand interaction, accessibility, errors, and headers", () => {
  test("does not render iframe before click, loads HTML embed on click, and renders interactive controls", async ({
    page,
  }) => {
    await page.goto("/pt/projects/exemplo-ficticio");

    await expect(page.locator("iframe")).toHaveCount(0);
    const interactButton = page.getByRole("button", { name: /^Interagir/ });
    await expect(interactButton).toBeVisible();

    const openNewTab = page.getByRole("link", { name: "Abrir em nova aba" });
    await expect(openNewTab).toBeVisible();
    await expect(openNewTab).toHaveAttribute("href", "/embeds/exemplo-ficticio.html");
    await expect(openNewTab).toHaveAttribute("target", "_blank");

    await interactButton.click();

    const iframe = page.locator('iframe[title^="Visualização interativa:"]');
    await expect(iframe).toHaveCount(1);
    await expect(iframe).toHaveAttribute("src", "/embeds/exemplo-ficticio.html");

    const frame = page.frameLocator('iframe[title^="Visualização interativa:"]');
    await expect(frame.getByRole("heading", { level: 1 })).toContainText("Retenção simulada");
    await frame.getByRole("button", { name: "1º semestre" }).click();
    await expect(frame.getByRole("button", { name: "1º semestre" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByText("Carregando visualização interativa...")).toHaveCount(0);
  });

  test("supports keyboard activation via Enter in English locale", async ({ page }) => {
    await page.goto("/en/projects/exemplo-ficticio");

    const interactButton = page.getByRole("button", { name: /^Interact/ });
    await interactButton.focus();
    await expect(interactButton).toBeFocused();
    await page.keyboard.press("Enter");

    const iframe = page.locator('iframe[title^="Interactive visualization:"]');
    await expect(iframe).toHaveCount(1);
    await expect(iframe).toHaveAttribute("src", "/embeds/exemplo-ficticio.html");
  });

  test("shows error alert with retry and keeps open-in-new-tab visible when embed fails", async ({
    page,
  }) => {
    await page.clock.install();
    let shouldHang = true;
    const pendingReleases: Array<() => void> = [];

    await page.route("**/embeds/exemplo-ficticio.html", async (route) => {
      if (shouldHang) {
        await new Promise<void>((resolve) => {
          pendingReleases.push(() => {
            route.abort("aborted").catch(() => {});
            resolve();
          });
        });
        return;
      }
      await route.continue();
    });

    await page.goto("/pt/projects/exemplo-ficticio");
    await page.getByRole("button", { name: /^Interagir/ }).click();
    await expect(page.getByText("Carregando visualização interativa...")).toBeVisible();

    await page.clock.fastForward(16_000);

    const alert = page
      .getByRole("alert")
      .filter({ hasText: "Não foi possível carregar a visualização incorporada" });
    await expect(alert).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir em nova aba" })).toBeVisible();

    shouldHang = false;
    while (pendingReleases.length > 0) {
      pendingReleases.pop()?.();
    }
    await page.getByRole("button", { name: "Tentar novamente" }).click();

    const iframe = page.locator('iframe[title^="Visualização interativa:"]');
    await expect(iframe).toHaveCount(1);
    await expect(
      page.frameLocator('iframe[title^="Visualização interativa:"]').getByRole("heading", {
        level: 1,
      }),
    ).toBeVisible();
  });

  test("displays mobile notice and avoids overflow at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/pt/projects/exemplo-ficticio");

    await expect(
      page.getByText("Visualização interativa: melhor experiência no computador."),
    ).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);
  });

  test("returns expected security and CSP headers for embeds", async ({ request }) => {
    const response = await request.get("/pt/projects/exemplo-ficticio");
    expect(response.status()).toBe(200);

    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["content-security-policy"]).toContain("https://public.tableau.com");
    expect(headers["content-security-policy"]).toContain("https://*.streamlit.app");
  });
});
