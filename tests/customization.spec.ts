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

    test("mapped brand accents (secondary..quinary) track semantic tokens across light, dark, and scoped palettes", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");

      const readMappedAccents = () =>
        page.evaluate(() => {
          const probe = (cssVar: string) => {
            const el = document.createElement("div");
            el.style.backgroundColor = `var(${cssVar})`;
            document.body.appendChild(el);
            const c = getComputedStyle(el).backgroundColor;
            el.remove();
            return c;
          };
          const inspectTone = (testId: string) => {
            const row = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!;
            const btn = row.querySelector<HTMLElement>(".mg-button")!;
            const cs = getComputedStyle(btn);
            return { bg: cs.backgroundColor, fg: cs.color };
          };
          return {
            text: probe("--mg-text"),
            textMuted: probe("--mg-text-muted"),
            border: probe("--mg-border"),
            surfaceSubtle: probe("--mg-surface-subtle"),
            secondary: inspectTone("tone-secondary"),
            tertiary: inspectTone("tone-tertiary"),
            quaternary: inspectTone("tone-quaternary"),
            quinary: inspectTone("tone-quinary"),
          };
        });

      const light = await readMappedAccents();
      expect(light.secondary.bg).toBe(light.text);
      expect(light.tertiary.bg).toBe(light.textMuted);
      expect(light.quaternary.bg).toBe(light.border);
      expect(light.quinary.bg).toBe(light.surfaceSubtle);
      expect(light.secondary.fg).not.toBe(light.secondary.bg);
      expect(light.quinary.fg).toBe(light.text);

      // Switch to dark mode and ensure mapped accents re-evaluate automatically with readable contrast
      await page.evaluate(() => {
        document.documentElement.dataset.theme = "dark";
      });
      // Wait for .mg-button's 0.18s background-color/color transition to settle
      await expect(page.getByTestId("tone-secondary").locator(".mg-button")).toHaveCSS(
        "background-color",
        "rgb(225, 229, 235)"
      );
      const dark = await readMappedAccents();
      expect(dark.secondary.bg).toBe(dark.text);
      expect(dark.secondary.bg).not.toBe(light.secondary.bg);
      expect(dark.tertiary.bg).toBe(dark.textMuted);
      expect(dark.quaternary.bg).toBe(dark.border);
      expect(dark.quinary.bg).toBe(dark.surfaceSubtle);
      expect(dark.secondary.fg).not.toBe(dark.secondary.bg);
      expect(dark.quinary.fg).toBe(dark.text);

      // Scoped child [data-palette="dracula"] container also re-evaluates mapped accents
      const scopedMatch = await page.evaluate(() => {
        const scope = document.createElement("div");
        scope.setAttribute("data-palette", "dracula");
        const a = document.createElement("span");
        a.style.color = "var(--mg-secondary)";
        const b = document.createElement("span");
        b.style.color = "var(--mg-text)";
        scope.append(a, b);
        document.body.appendChild(scope);
        const sec = getComputedStyle(a).color;
        const txt = getComputedStyle(b).color;
        scope.remove();
        return { sec, txt };
      });
      expect(scopedMatch.sec).toBe(scopedMatch.txt);
      expect(scopedMatch.sec).toBe("rgb(248, 248, 242)");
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

    test("opt-in data-skin presets (brutal, editorial, terminal, glass, bento, minimal, material) compose orthogonally with data-palette", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");
      await expect(page.getByTestId("skin-brutal").locator(".mg-button")).toHaveCSS("background-color", "rgb(255, 224, 51)");

      const skins = await page.evaluate(() => {
        const inspect = (testId: string) => {
          const root = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!;
          const card = root.querySelector<HTMLElement>(".mg-card")!;
          const heading = root.querySelector<HTMLElement>("h4")!;
          const btn = root.querySelector<HTMLElement>(".mg-button")!;
          const mark = root.querySelector<HTMLElement>("mark")!;
          return {
            surface: getComputedStyle(root).backgroundColor,
            cardBg: getComputedStyle(card).backgroundColor,
            cardBackdrop: getComputedStyle(card).backdropFilter,
            cardBorderWidth: getComputedStyle(card).borderTopWidth,
            cardBorderColor: getComputedStyle(card).borderTopColor,
            cardRadius: getComputedStyle(card).borderTopLeftRadius,
            cardShadow: getComputedStyle(card).boxShadow,
            headingFont: getComputedStyle(heading).fontFamily,
            headingWeight: getComputedStyle(heading).fontWeight,
            btnBg: getComputedStyle(btn).backgroundColor,
            btnBackdrop: getComputedStyle(btn).backdropFilter,
            btnBorderColor: getComputedStyle(btn).borderTopColor,
            btnRadius: getComputedStyle(btn).borderTopLeftRadius,
            markBg: getComputedStyle(mark).backgroundColor,
            gridRowStart: getComputedStyle(root).gridRowStart,
          };
        };
        const bentoGrid = document.querySelector<HTMLElement>("[data-testid='bento-grid']")!;
        return {
          bentoAutoFlow: getComputedStyle(bentoGrid).gridAutoFlow,
          brutal: inspect("skin-brutal"),
          editorial: inspect("skin-editorial"),
          terminal: inspect("skin-terminal"),
          glass: inspect("skin-glass"),
          bento: inspect("skin-bento"),
          minimalOled: inspect("skin-minimal-oled"),
          material: inspect("skin-material"),
        };
      });

      // Brutal × Pop: thick 2px ink border derived from --mg-text, hard shadow, heavy heading, yellow mark
      expect(skins.brutal.cardBorderWidth).toBe("2px");
      expect(skins.brutal.btnBg).toBe("rgb(255, 224, 51)");
      expect(skins.brutal.btnBorderColor).toBe("rgb(26, 22, 37)");
      expect(skins.brutal.cardBorderColor).toBe("rgb(26, 22, 37)");
      expect(skins.brutal.cardShadow).not.toBe("none");
      expect(Number(skins.brutal.headingWeight)).toBeGreaterThanOrEqual(800);
      expect(skins.brutal.markBg).toBe("rgb(255, 224, 51)");

      // Editorial × Paper: serif heading, zero card shadow
      expect(skins.editorial.headingFont.toLowerCase()).toContain("serif");
      expect(skins.editorial.cardShadow).toBe("none");

      // Terminal × Phosphor: sharp 0px corners, monospace font
      expect(skins.terminal.cardRadius).toBe("0px");
      expect(skins.terminal.headingFont.toLowerCase()).toContain("mono");

      // Glass × Tokyo Night: backdrop-filter blur active on card and button
      expect(skins.glass.cardBackdrop).toContain("blur");
      expect(skins.glass.btnBackdrop).toContain("blur");

      // Bento × Catppuccin Mocha: dense grid + row-span-2 + rounded flat card
      expect(skins.bentoAutoFlow).toContain("dense");
      expect(skins.bento.gridRowStart).toBe("span 2");
      expect(skins.bento.cardShadow).toBe("none");

      // Minimal × OLED: true #000000 canvas + zero card shadow
      expect(skins.minimalOled.surface).toBe("rgb(0, 0, 0)");
      expect(skins.minimalOled.cardShadow).toBe("none");

      // Material × GitHub: pill button + rounded (non-pill) card + layered card shadow
      expect(parseFloat(skins.material.btnRadius)).toBeGreaterThanOrEqual(999);
      expect(parseFloat(skins.material.cardRadius)).toBeLessThanOrEqual(16);
      expect(skins.material.cardShadow).not.toBe("none");
    });

    test("named data-palette presets adapt dual-mode palettes to data-theme while keeping dark-native & pinned flavors fixed", async ({ page }) => {
      await page.goto("/tests/fixtures/customization.html");

      const readPalettes = () =>
        page.evaluate(() => {
          const ids = [
            "catppuccin",
            "catppuccin-latte",
            "catppuccin-frappe",
            "catppuccin-macchiato",
            "catppuccin-mocha",
            "dracula",
            "tokyo-night",
            "nord",
            "one-dark",
            "github",
            "rose-pine",
            "rose-pine-moon",
            "solarized",
            "night-owl",
            "oled",
          ];
          const out: Record<string, string> = {};
          for (const id of ids) {
            const el = document.querySelector<HTMLElement>(`[data-testid="palette-${id}"]`)!;
            out[id] = getComputedStyle(el).backgroundColor;
          }
          return out;
        });

      const lightPass = await readPalettes();

      // Catppuccin's 4 explicit flavors are all distinct
      const catFlavors = new Set([
        lightPass["catppuccin-latte"],
        lightPass["catppuccin-frappe"],
        lightPass["catppuccin-macchiato"],
        lightPass["catppuccin-mocha"],
      ]);
      expect(catFlavors.size).toBe(4);
      // Adaptive catppuccin in light mode matches Latte
      expect(lightPass["catppuccin"]).toBe(lightPass["catppuccin-latte"]);
      // OLED is true black even when page is light
      expect(lightPass["oled"]).toBe("rgb(0, 0, 0)");

      // Flip page to dark mode
      await page.evaluate(() => {
        document.documentElement.dataset.theme = "dark";
      });
      const darkPass = await readPalettes();

      // Dual-mode palettes switch surfaces between light and dark
      for (const dual of ["catppuccin", "tokyo-night", "nord", "github", "rose-pine", "solarized", "night-owl"]) {
        expect(darkPass[dual]).not.toBe(lightPass[dual]);
      }
      // Adaptive catppuccin in dark mode matches Mocha
      expect(darkPass["catppuccin"]).toBe(darkPass["catppuccin-mocha"]);

      // Dark-native & pinned palettes stay identical regardless of data-theme
      for (const fixed of ["dracula", "one-dark", "oled", "catppuccin-latte", "catppuccin-frappe", "catppuccin-macchiato", "catppuccin-mocha", "rose-pine-moon"]) {
        expect(darkPass[fixed]).toBe(lightPass[fixed]);
      }
    });
  });
}
