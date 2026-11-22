import { expect, test } from "@playwright/test";
import { pages } from "./routes";

test("skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("theme toggle switches and persists", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toggle = page.locator("[data-theme-toggle]");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("language link leads to the translated page", async ({
  page,
  isMobile,
}) => {
  await page.goto("/proyectos/quikko/");
  if (isMobile) {
    await page
      .getByRole("button", { name: "Abrir menú de navegación" })
      .click();
    await page
      .locator("#site-menu")
      .getByRole("link", { name: "English" })
      .click();
  } else {
    await page
      .locator(".site-header__actions")
      .getByRole("link", { name: "English" })
      .click();
  }
  await expect(page).toHaveURL(/\/en\/projects\/quikko\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("mobile menu opens, closes with Escape and closes after navigating", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "The menu button is only shown on small screens");
  await page.goto("/");
  const menu = page.locator("#site-menu");
  const button = page.getByRole("button", { name: "Abrir menú de navegación" });

  await button.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await button.click();
  await menu.getByRole("link", { name: "Quién soy" }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#formacion$/);
});

test("periodic table works with arrow keys", async ({ page }) => {
  await page.goto("/#stack");
  await page.locator("#el-go").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#el-python")).toBeChecked();
  await expect(page.locator("#el-detalle-python")).toBeVisible();
  await expect(page.locator("#el-detalle-go")).toBeHidden();
});

test("the tour moves between project steps with the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ver proyectos" }).click();
  // the chapter is active once the scroll reaches it
  await expect(page.locator("#proyectos")).toHaveClass(/visto/);
  const counter = page.locator("#proyectos [data-contador]");
  await expect(counter).toHaveText("1 de 7");
  await page.keyboard.press("ArrowRight");
  await expect(counter).toHaveText("2 de 7");
  await expect(
    page.locator('[data-vista="unitru-academic"].vista--activa'),
  ).toBeVisible();
});

test("exploring opens a card for a place and returns to the tour", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("[data-explorar]").click();
  await expect(page.locator("#explora")).toBeVisible();
  await page.locator('#explora [data-lugar="sala-de-control:sala"]').click();
  await expect(page.locator("#ficha")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#ficha")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("#explora")).toBeHidden();
});

test("reduced motion keeps the tour still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const name = await page
    .locator(".estado__punto")
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe("none");
});

test("pages have no horizontal overflow or console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 320, height: 720 });
  for (const { path } of pages) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${path} overflows horizontally`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("content and core navigation still work", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Andreé Vargas",
    );
    // Every project is listed when the tour cannot run
    await expect(page.locator("#proyectos [data-vista]")).toHaveCount(7);
    await expect(page.locator('[data-vista="la-previa"] h3')).toBeVisible();
    await page.locator('label[for="el-redis"]').click();
    await expect(page.locator("#el-detalle-redis")).toBeVisible();
    // Controls that need JavaScript are hidden instead of broken.
    await expect(page.locator("[data-theme-toggle]")).toBeHidden();
    await expect(page.locator("[data-explorar]")).toBeHidden();
  });
});

test.describe("CV", () => {
  for (const [path, pdf] of [
    ["/cv/", "/cv/Johel-Andree-Vargas-Villanueva-CV.pdf"],
    ["/en/cv/", "/cv/Johel-Andree-Vargas-Villanueva-Resume.pdf"],
  ] as const) {
    test(`${path} offers its PDF and keeps ATS-friendly structure`, async ({
      page,
      request,
    }) => {
      await page.goto(path);
      await expect(
        page.locator(`.cv-toolbar a[href="${pdf}"][download]`),
      ).toBeVisible();
      const response = await request.get(pdf);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");

      // Single column of real text: standard headings, no images inside the sheet.
      const sheet = page.locator(".sheet");
      await expect(sheet.locator("h2")).toHaveCount(4);
      await expect(sheet.locator("img, svg, canvas")).toHaveCount(0);
    });
  }

  test("dark theme softens the paper on screen only", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/cv/");
    const paper = () =>
      page
        .locator(".sheet")
        .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await paper()).toBe("rgb(243, 241, 236)");
    await page.emulateMedia({ colorScheme: "dark", media: "print" });
    expect(await paper()).toBe("rgb(255, 255, 255)");
  });

  test("printing shows only the A4 sheet", async ({ page }) => {
    await page.goto("/cv/");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".site-header")).toBeHidden();
    await expect(page.locator(".cv-toolbar")).toBeHidden();
    const size = await page
      .locator(".sheet")
      .evaluate((el) => [el.clientWidth, el.clientHeight]);
    expect(size[0]).toBeCloseTo(794, -1); // 210 mm at 96 dpi
    expect(size[1]).toBeCloseTo(1123, -1); // 297 mm
  });
});
