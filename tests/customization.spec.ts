import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve("test-results/ui");
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
] as const;

const TONES = ["primary", "success", "warning", "danger", "info", "neutral"] as const;

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

for (const vp of VIEWPORTS) {
  test.describe(`Customization matrix (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("light and dark themes switch surface and text tokens without overflow", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");

      const lightColors = await page.evaluate(() => {
        const s = getComputedStyle(document.body);
        return {
          bg: s.backgroundColor,
          color: s.color,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      expect(lightColors.overflow).toBe(false);

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `customization-${vp.name}-light.png`),
        fullPage: true,
      });

      await page.evaluate(() => {
        document.documentElement.dataset.theme = "dark";
      });

      const darkColors = await page.evaluate(() => {
        const s = getComputedStyle(document.body);
        return {
          bg: s.backgroundColor,
          color: s.color,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      expect(darkColors.overflow).toBe(false);
      expect(darkColors.bg).not.toBe(lightColors.bg);
      expect(darkColors.color).not.toBe(lightColors.color);

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `customization-${vp.name}-dark.png`),
        fullPage: true,
      });
    });

    test("data-tone cascades distinct accent colors into nested buttons and badges", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");

      const btnBgs = new Set<string>();
      for (const tone of TONES) {
        const row = page.getByTestId(`tone-${tone}`);
        const colors = await row.evaluate((el) => {
          const btn = el.querySelector<HTMLElement>(".mg-button:not(.mg-button--outline):not(.mg-button--soft)")!;
          const badge = el.querySelector<HTMLElement>(".mg-badge")!;
          return {
            btnBg: getComputedStyle(btn).backgroundColor,
            badgeBg: getComputedStyle(badge).backgroundColor,
          };
        });
        expect(colors.btnBg).toBe(colors.badgeBg);
        btnBgs.add(colors.btnBg);
      }

      // All 6 tones should resolve to distinct visual accent colors
      expect(btnBgs.size).toBe(TONES.length);
    });

    test("data-size cascades uniform control heights across button, input, select, .mg-input, and dropdown", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");

      const measureRow = async (testId: string) => {
        return page.getByTestId(testId).evaluate((el) => {
          const controls = [
            el.querySelector<HTMLElement>(":scope > .mg-button")!,
            el.querySelector<HTMLElement>(":scope > input")!,
            el.querySelector<HTMLElement>(":scope > select")!,
            el.querySelector<HTMLElement>(":scope > .mg-input")!,
            el.querySelector<HTMLElement>(":scope > .mg-dropdown > summary")!,
          ];
          return controls.map((c) => c.getBoundingClientRect().height);
        });
      };

      const sm = await measureRow("size-sm");
      const md = await measureRow("size-md");
      const lg = await measureRow("size-lg");

      for (const heights of [sm, md, lg]) {
        const min = Math.min(...heights);
        const max = Math.max(...heights);
        expect(max - min).toBeLessThanOrEqual(1.5);
      }

      expect(sm[0]).toBeLessThan(md[0]);
      expect(md[0]).toBeLessThan(lg[0]);
    });

    test("custom CSS token overrides propagate cleanly to controls and layout gap", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");

      const result = await page.getByTestId("token-override").evaluate((el) => {
        const cluster = el.querySelector<HTMLElement>("[data-testid='token-cluster']")!;
        const btn = cluster.querySelector<HTMLElement>(".mg-button")!;
        const input = cluster.querySelector<HTMLElement>(":scope > input")!;
        const composed = cluster.querySelector<HTMLElement>(".mg-input")!;

        return {
          gap: getComputedStyle(cluster).columnGap,
          btnBg: getComputedStyle(btn).backgroundColor,
          btnRadius: getComputedStyle(btn).borderTopLeftRadius,
          btnHeight: btn.getBoundingClientRect().height,
          inputRadius: getComputedStyle(input).borderTopLeftRadius,
          inputHeight: input.getBoundingClientRect().height,
          composedRadius: getComputedStyle(composed).borderTopLeftRadius,
          composedHeight: composed.getBoundingClientRect().height,
        };
      });

      expect(result.gap).toBe("24px");
      expect(result.btnBg).toBe("rgb(217, 70, 239)");
      expect(result.btnRadius).toBe("0px");
      expect(result.inputRadius).toBe("0px");
      expect(result.composedRadius).toBe("0px");
      expect(Math.abs(result.btnHeight - 48)).toBeLessThanOrEqual(1);
      expect(Math.abs(result.inputHeight - 48)).toBeLessThanOrEqual(1);
      expect(Math.abs(result.composedHeight - 48)).toBeLessThanOrEqual(1);
    });
  });
}
