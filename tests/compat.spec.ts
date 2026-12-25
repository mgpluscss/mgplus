import fs from "fs";
import path from "path";
import { test, expect } from "@playwright/test";
import type { CompatResult } from "../packages/core/src/plugins/mgCompat";

interface ChromeProfile {
  name: string;
  version: number;
  supports: {
    dialog: boolean;
    popover: boolean;
    cssHas: boolean;
    details: boolean;
    lightDark: boolean;
    cascadeLayers: boolean;
  };
  expectedMissing: string[];
  expectedPlugins: string[];
}

const CHROME_PROFILES: ChromeProfile[] = [
  {
    name: "chrome-12",
    version: 12,
    supports: {
      dialog: false,
      popover: false,
      cssHas: false,
      details: true,
      lightDark: false,
      cascadeLayers: false,
    },
    expectedMissing: ["dialog", "popover", "cssHas", "lightDark", "cascadeLayers"],
    expectedPlugins: ["modal", "dropdown", "tabs", "nav", "darkmode"],
  },
  {
    name: "chrome-37",
    version: 37,
    supports: {
      dialog: true,
      popover: false,
      cssHas: false,
      details: true,
      lightDark: false,
      cascadeLayers: false,
    },
    expectedMissing: ["popover", "cssHas", "lightDark", "cascadeLayers"],
    expectedPlugins: ["dropdown", "tabs", "nav", "darkmode"],
  },
  {
    name: "chrome-90",
    version: 90,
    supports: {
      dialog: true,
      popover: false,
      cssHas: false,
      details: true,
      lightDark: false,
      cascadeLayers: false,
    },
    expectedMissing: ["popover", "cssHas", "lightDark", "cascadeLayers"],
    expectedPlugins: ["dropdown", "tabs", "nav", "darkmode"],
  },
  {
    name: "chrome-99",
    version: 99,
    supports: {
      dialog: true,
      popover: false,
      cssHas: false,
      details: true,
      lightDark: false,
      cascadeLayers: true,
    },
    expectedMissing: ["popover", "cssHas", "lightDark"],
    expectedPlugins: ["dropdown", "tabs", "nav", "darkmode"],
  },
  {
    name: "chrome-105",
    version: 105,
    supports: {
      dialog: true,
      popover: false,
      cssHas: true,
      details: true,
      lightDark: false,
      cascadeLayers: true,
    },
    expectedMissing: ["popover", "lightDark"],
    expectedPlugins: ["dropdown", "darkmode"],
  },
  {
    name: "chrome-114",
    version: 114,
    supports: {
      dialog: true,
      popover: true,
      cssHas: true,
      details: true,
      lightDark: false,
      cascadeLayers: true,
    },
    expectedMissing: ["lightDark"],
    expectedPlugins: ["darkmode"],
  },
  {
    name: "chrome-123",
    version: 123,
    supports: {
      dialog: true,
      popover: true,
      cssHas: true,
      details: true,
      lightDark: true,
      cascadeLayers: true,
    },
    expectedMissing: [],
    expectedPlugins: [],
  },
];

const SCREENSHOT_DIR = path.resolve("test-results/compat");

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

for (const profile of CHROME_PROFILES) {
  test.describe(`Emulated ${profile.name} (Chrome ${profile.version})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((supports) => {
        const originalCssSupports = CSS.supports.bind(CSS);
        CSS.supports = ((...args: [string] | [string, string]) => {
          const joined = args.join(" ");
          if (!supports.cssHas && joined.includes(":has(")) return false;
          if (!supports.lightDark && joined.includes("light-dark("))
            return false;
          return originalCssSupports(...(args as [string, string]));
        }) as typeof CSS.supports;

        if (!supports.cascadeLayers) {
          Object.defineProperty(window, "CSSLayerBlockRule", {
            value: undefined,
            configurable: true,
          });
          Object.defineProperty(window, "CSSLayerStatementRule", {
            value: undefined,
            configurable: true,
          });
        }

        if (!supports.dialog) {
          try {
            delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal;
            delete (HTMLDialogElement.prototype as { close?: unknown }).close;
          } catch {
            Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
              value: undefined,
              configurable: true,
            });
            Object.defineProperty(HTMLDialogElement.prototype, "close", {
              value: undefined,
              configurable: true,
            });
          }
          Object.defineProperty(window, "HTMLDialogElement", {
            value: undefined,
            configurable: true,
          });
        }

        if (!supports.popover) {
          try {
            delete (HTMLElement.prototype as { showPopover?: unknown })
              .showPopover;
            delete (HTMLElement.prototype as { hidePopover?: unknown })
              .hidePopover;
            delete (HTMLElement.prototype as { togglePopover?: unknown })
              .togglePopover;
            delete (HTMLElement.prototype as { popover?: unknown }).popover;
          } catch {
            Object.defineProperty(HTMLElement.prototype, "showPopover", {
              value: undefined,
              configurable: true,
            });
          }
        }
      }, profile.supports);
    });

    test("detects features, logs compat mode, and runs interactive components", async ({
      page,
    }, testInfo) => {
      const saveScreenshot = async (component: string) => {
        const componentDir = path.join(SCREENSHOT_DIR, component);
        fs.mkdirSync(componentDir, { recursive: true });
        const filePath = path.join(componentDir, `${profile.name}.png`);
        await page.screenshot({ path: filePath });
        await testInfo.attach(`${component}/${profile.name}`, {
          path: filePath,
          contentType: "image/png",
        });
      };
      const consoleLogs: string[] = [];
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });
      page.on("console", (msg) => {
        if (msg.type() === "info" || msg.type() === "log") {
          consoleLogs.push(msg.text());
        }
      });

      await page.goto("/", { waitUntil: "domcontentloaded" });

      // Run autoCompat / registerCompat directly against the emulated environment
      const result = await page.evaluate(async (): Promise<CompatResult> => {
        const compatUrl = "/packages/core/src/plugins/mgCompat.ts";
        const mod = (await import(compatUrl)) as { registerCompat: () => CompatResult };
        return mod.registerCompat();
      });

      expect(result.missingFeatures).toEqual(profile.expectedMissing);
      expect(result.loadedPlugins).toEqual(profile.expectedPlugins);

      // Verify console log message
      const compatLog = consoleLogs.find((line) =>
        line.includes("mgplus - compat mode enabled"),
      );
      expect(compatLog).toBeDefined();
      if (profile.expectedMissing.length > 0) {
        expect(compatLog).toContain(
          `missing features: ${profile.expectedMissing.join(", ")}`,
        );
        expect(compatLog).toContain(
          `loaded plugins: ${profile.expectedPlugins.join(", ")}`,
        );
      } else {
        expect(compatLog).toContain("all modern features supported natively");
      }

      // 1. Dark mode theme switching via CSS [data-theme] rules (no inline color overrides)
      if (!profile.supports.lightDark) {
        const themeResult = await page.evaluate(() => {
          const root = document.documentElement;
          const prevTheme = root.getAttribute("data-theme");
          root.setAttribute("data-theme", "light");
          const lightBg = getComputedStyle(document.body).backgroundColor;
          root.setAttribute("data-theme", "dark");
          const darkBg = getComputedStyle(document.body).backgroundColor;
          if (prevTheme) root.setAttribute("data-theme", prevTheme);
          else root.removeAttribute("data-theme");
          return { lightBg, darkBg };
        });
        expect(themeResult.darkBg).not.toBe(themeResult.lightBg);
      }

      // 2. Modal open & close
      const openModalBtn = page.locator(
        '#modal button[onclick*="dialog-default"]',
      );
      await openModalBtn.scrollIntoViewIfNeeded();
      await openModalBtn.click();
      const dialog = page.locator("#dialog-default");
      await expect(dialog).toHaveAttribute("open", "");
      await saveScreenshot("modal");
      await dialog.locator('button[data-action="close"]').first().click();
      await expect(dialog).not.toHaveAttribute("open", "");

      // 3. Popover toggle & Escape dismiss
      const popoverTrigger = page.locator(
        'button[popovertarget="native-popover-demo"]',
      );
      const popoverEl = page.locator("#native-popover-demo");
      await popoverTrigger.scrollIntoViewIfNeeded();
      await popoverTrigger.click();
      await expect(popoverEl).toBeVisible();
      await saveScreenshot("popover");
      await page.keyboard.press("Escape");
      await expect(popoverEl).not.toBeVisible();

      // 4. Tabs switching (native :has() or polyfillCssHas)
      const secondTabLabel = page
        .locator("#tabs-section .mg-tabs--tab")
        .nth(1);
      const secondTabPanel = page
        .locator("#tabs-section .mg-tabs--panel")
        .nth(1);
      await secondTabLabel.scrollIntoViewIfNeeded();
      await secondTabLabel.click();
      await expect(secondTabPanel).toBeVisible();
      await saveScreenshot("tabs");

      // 5. Accordions (<details name="..."> mutually exclusive grouping)
      const firstAccordion = page
        .locator('#accordions details[name="demo-accordion-group"]')
        .nth(0);
      const secondAccordion = page
        .locator('#accordions details[name="demo-accordion-group"]')
        .nth(1);
      await expect(firstAccordion).toHaveAttribute("open", "");
      await secondAccordion.locator("summary").scrollIntoViewIfNeeded();
      await secondAccordion.locator("summary").click();
      await expect(secondAccordion).toHaveAttribute("open", "");
      await expect(firstAccordion).not.toHaveAttribute("open", "");
      await saveScreenshot("accordions");

      // 6. Selectable Choice Cards (<label class="mg-card"> + .mg-radio)
      const choiceCards = page.locator("#card label.mg-card");
      const starterCard = choiceCards.nth(0);
      const proCard = choiceCards.nth(1);
      const starterRadio = starterCard.locator('input[type="radio"]');
      const proRadio = proCard.locator('input[type="radio"]');

      await proCard.scrollIntoViewIfNeeded();
      await expect(starterRadio).toBeChecked();
      await expect(proRadio).not.toBeChecked();

      await proCard.click();
      await expect(proRadio).toBeChecked();
      await expect(starterRadio).not.toBeChecked();

      const proBoxShadow = await proCard.evaluate(
        (el) => getComputedStyle(el).boxShadow,
      );
      expect(proBoxShadow).not.toBe("none");
      await saveScreenshot("cards");
      expect(pageErrors).toEqual([]);
    });
  });
}

test.describe("Hybrid browser-version detection", () => {
  test("detects Firefox 76 via UA and auto-activates compat mode on the demo page", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:76.0) Gecko/20100101 Firefox/76.0",
    });
    const page = await context.newPage();

    await page.goto("/", { waitUntil: "networkidle" });

    // Demo should auto-activate compat mode in Auto (default) mode
    const badgeText = await page.locator("#active-mode-badge").textContent();
    expect(badgeText).toContain("Auto-Compat");
    expect(badgeText).toContain("firefox 76");

    const result = await page.evaluate(async (): Promise<CompatResult> => {
      const compatUrl = "/packages/core/src/plugins/mgCompat.ts";
      const mod = (await import(compatUrl)) as {
        registerCompat: (opts?: { silent?: boolean }) => CompatResult;
      };
      return mod.registerCompat({ silent: true });
    });

    expect(result.browser).toEqual({
      name: "firefox",
      engine: "gecko",
      version: 76,
    });
    expect(result.missingFeatures).toEqual([
      "dialog",
      "popover",
      "cssHas",
      "lightDark",
      "cascadeLayers",
    ]);
    expect(result.loadedPlugins).toEqual([
      "modal",
      "dropdown",
      "tabs",
      "nav",
      "darkmode",
    ]);

    // Verify non-intrusive popover & tab toggles (zero inline style attributes left on DOM)
    const popoverTrigger = page.locator(
      'button[popovertarget="native-popover-demo"]',
    );
    const popoverEl = page.locator("#native-popover-demo");
    await popoverTrigger.click();
    await expect(popoverEl).toBeVisible();
    expect(await popoverEl.getAttribute("style")).toBeNull();
    await page.keyboard.press("Escape");
    await expect(popoverEl).not.toBeVisible();
    expect(await popoverEl.getAttribute("style")).toBeNull();

    const secondTabPanel = page
      .locator("#tabs-section .mg-tabs--panel")
      .nth(1);
    expect(await secondTabPanel.getAttribute("style")).toBeNull();

    // Verify clean teardown via unregisterCompat()
    const teardownState = await page.evaluate(async () => {
      const compatUrl = "/packages/core/src/plugins/mgCompat.ts";
      const mod = (await import(compatUrl)) as {
        unregisterCompat: () => void;
        isCompatActive: () => boolean;
      };
      mod.unregisterCompat();
      return {
        active: mod.isCompatActive(),
        hasCompatStyle: Boolean(
          document.getElementById("mg-compat-popover-style"),
        ),
      };
    });
    expect(teardownState).toEqual({ active: false, hasCompatStyle: false });

    await context.close();
  });

  test("detects Safari 16 and iOS WebKit via UA and flags popover + lightDark", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15",
    });
    const page = await context.newPage();

    await page.goto("/", { waitUntil: "networkidle" });

    const { safariResult, iosBrowser, unknownBrowser } = await page.evaluate(
      async () => {
        const compatUrl = "/packages/core/src/plugins/mgCompat.ts";
        const mod = (await import(compatUrl)) as {
          detectBrowser: (ua?: string) => CompatResult["browser"];
          registerCompat: (opts?: { silent?: boolean }) => CompatResult;
        };
        return {
          safariResult: mod.registerCompat({ silent: true }),
          iosBrowser: mod.detectBrowser(
            "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/125.0.0.0 Mobile/15E148 Safari/604.1",
          ),
          unknownBrowser: mod.detectBrowser("CustomBot/1.0"),
        };
      },
    );

    expect(safariResult.browser).toEqual({
      name: "safari",
      engine: "webkit",
      version: 16.6,
    });
    expect(safariResult.missingFeatures).toEqual(["popover", "lightDark"]);
    expect(safariResult.loadedPlugins).toEqual(["dropdown", "darkmode"]);

    expect(iosBrowser).toEqual({
      name: "safari",
      engine: "webkit",
      version: 16.5,
    });
    expect(unknownBrowser).toEqual({
      name: "unknown",
      engine: "unknown",
      version: null,
    });

    await context.close();
  });

  test("bootstraps demo nav menu and compat plugins cleanly on Firefox 55 (no AbortController, HTMLDialogElement, or prettyPrint)", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:55.0) Gecko/20100101 Firefox/55.0",
    });
    const page = await context.newPage();
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => {
      // Vite's dev-only HMR client calls document.querySelectorAll(...).forEach at boot
      // (not present in production builds); ignore only errors originating from /@vite/client.
      if (err.stack?.includes("/@vite/client")) return;
      pageErrors.push(err.message);
    });

    // Block external prettify CDN so window.prettyPrint is undefined at bootstrap
    await page.route("**/prettify.js**", (route) => route.abort());

    await page.addInitScript(() => {
      Object.defineProperty(window, "AbortController", {
        value: undefined,
        configurable: true,
      });
      try {
        delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal;
        delete (HTMLDialogElement.prototype as { close?: unknown }).close;
      } catch {
        // ignore
      }
      Object.defineProperty(window, "HTMLDialogElement", {
        value: undefined,
        configurable: true,
      });
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });

    // Unified responsive nav menu should be populated once (dropdown on mobile, sidebar on desktop)
    const navMenus = page.locator("[data-toggle~=navlinks]");
    await expect(navMenus).toHaveCount(1);
    expect(await navMenus.first().locator("li").count()).toBeGreaterThan(15);

    // Auto-Compat should activate automatically for Firefox 55
    await expect(page.locator("#active-mode-badge")).toContainText(
      "Auto-Compat (firefox 55",
    );

    // Modal trigger and close should work without HTMLDialogElement or AbortController
    const openModalBtn = page.locator(
      '#modal button[onclick*="dialog-default"]',
    );
    await openModalBtn.click();
    const dialog = page.locator("#dialog-default");
    await expect(dialog).toHaveAttribute("open", "");
    await dialog.locator('button[data-action="close"]').first().click();
    await expect(dialog).not.toHaveAttribute("open", "");

    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test("opens and closes grouped dropdowns on Firefox 47 and Firefox 62 (no NodeList.forEach, AbortController, or button child pointer-events)", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:47.0) Gecko/20100101 Firefox/47.0",
    });
    const page = await context.newPage();
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => {
      // Vite's dev-only HMR client calls document.querySelectorAll(...).forEach at boot
      // (not present in production builds); ignore only errors originating from /@vite/client.
      if (err.stack?.includes("/@vite/client")) return;
      pageErrors.push(err.message);
    });

    await page.addInitScript(() => {
      Object.defineProperty(window, "AbortController", {
        value: undefined,
        configurable: true,
      });
      Object.defineProperty(window, "HTMLDialogElement", {
        value: undefined,
        configurable: true,
      });
      try {
        delete (NodeList.prototype as { forEach?: unknown }).forEach;
      } catch {
        // ignore
      }
    });

    await page.goto("/#group", { waitUntil: "domcontentloaded" });

    // Both grouped dropdowns (#car-dropdown and #car-dropdown2) should open on click and dismiss on Escape / outside click
    const firstDetails = page.locator("#car-dropdown");
    const firstSummary = firstDetails.locator("> summary");
    const firstMenu = firstDetails.locator("> .mg-dropdown--content");

    await firstSummary.click();
    await expect(firstDetails).toHaveAttribute("open", "");
    await expect(firstMenu).toBeVisible();

    // Outside click dismisses the first grouped dropdown (via ::before backdrop or compat)
    await page.locator("#group > h2").click({ force: true });
    await expect(firstDetails).not.toHaveAttribute("open", "");

    // Second grouped dropdown opens on click and closes on Escape
    const secondDetails = page.locator("#car-dropdown2");
    const secondSummary = secondDetails.locator("> summary");
    const secondMenu = secondDetails.locator("> .mg-dropdown--content");
    await secondSummary.click();
    await expect(secondDetails).toHaveAttribute("open", "");
    await expect(secondMenu).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(secondDetails).not.toHaveAttribute("open", "");

    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test("pure CSS <details class='mg-dropdown'> toggles open, closes on summary click (despite focus), and light-dismisses on outside click", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => {
      // Vite's dev-only HMR client calls document.querySelectorAll(...).forEach at boot
      // (not present in production builds); ignore only errors originating from /@vite/client.
      if (err.stack?.includes("/@vite/client")) return;
      pageErrors.push(err.message);
    });

    await page.goto("/#dropdown", { waitUntil: "domcontentloaded" });

    const details = page.locator("#details-dropdown-cars");
    const summary = details.locator("summary");
    const menu = details.locator(".mg-dropdown--content");

    await summary.scrollIntoViewIfNeeded();
    await expect(details).not.toHaveAttribute("open", "");
    await expect(menu).not.toBeVisible();

    // Open by clicking summary
    await summary.click();
    await expect(details).toHaveAttribute("open", "");
    await expect(menu).toBeVisible();

    // Clicking summary again closes it even though summary still has focus
    await summary.click();
    await expect(details).not.toHaveAttribute("open", "");
    await expect(menu).not.toBeVisible();

    // Re-open and verify pure-CSS click-outside light-dismiss via summary::before
    await summary.click();
    await expect(details).toHaveAttribute("open", "");
    await expect(menu).toBeVisible();

    // Click outside the dropdown menu (to the right of the trigger, below the fixed header)
    const summaryBox = await summary.boundingBox();
    expect(summaryBox).not.toBeNull();
    if (summaryBox) {
      await page.mouse.click(
        summaryBox.x + summaryBox.width + 200,
        summaryBox.y + 10,
      );
    }
    await expect(details).not.toHaveAttribute("open", "");
    await expect(menu).not.toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("v2 scoped tone, size, radius inheritance, aria-busy button, and mg-field validation work cleanly", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // 1. Scoped [data-tone="success"] and [data-size="sm"] cascade into nested buttons and badges
    const scopedBtn = page
      .locator('#customization [data-tone="success"][data-size="sm"] .mg-button')
      .first();
    const defaultBtn = page.locator("#buttons .mg-button").first();

    const [scopedStyles, defaultStyles] = await Promise.all([
      scopedBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, height: parseFloat(cs.height) };
      }),
      defaultBtn.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, height: parseFloat(cs.height) };
      }),
    ]);

    expect(scopedStyles.bg).toBe("rgb(35, 161, 54)");
    expect(scopedStyles.bg).not.toBe(defaultStyles.bg);
    expect(scopedStyles.height).toBeLessThan(defaultStyles.height);

    // 2. Scoped --mg-radius override on any container cascades to both controls and inputs
    const radiusCascade = await page.evaluate(() => {
      const host = document.createElement("div");
      host.setAttribute("style", "--mg-radius: 0px");
      host.innerHTML =
        '<button class="mg-button">Btn</button><input type="text" />';
      document.body.appendChild(host);
      const btnRadius = getComputedStyle(host.querySelector("button")!).borderRadius;
      const inputRadius = getComputedStyle(host.querySelector("input")!).borderRadius;
      host.remove();
      return { btnRadius, inputRadius };
    });
    expect(radiusCascade).toEqual({ btnRadius: "0px", inputRadius: "0px" });

    // 3. Native [aria-busy="true"] button loading state
    const loaderBtn = page.locator("#loader-button");
    await loaderBtn.scrollIntoViewIfNeeded();
    await loaderBtn.click();
    await expect(loaderBtn).toHaveAttribute("aria-busy", "true");

    // 4. Composable .mg-field reveals .mg-field--error when input has aria-invalid="true"
    const emailInput = page.locator("#has-email-demo");
    const fieldError = page.locator("#forms .mg-field--error");
    await expect(fieldError).not.toBeVisible();
    await emailInput.evaluate((el) => el.setAttribute("aria-invalid", "true"));
    await expect(fieldError).toBeVisible();

    // 5. .mg-group joins corners via CSS custom properties and keeps child heights aligned
    const groupMetrics = await page.evaluate(() => {
      const firstGroup = document.querySelector("#group .mg-group");
      if (!firstGroup) return null;
      const summary = firstGroup.querySelector("summary")!;
      const input = firstGroup.querySelector("input")!;
      const btn = firstGroup.querySelector("a.mg-button")!;
      return {
        summaryHeight: Math.round(summary.getBoundingClientRect().height),
        inputHeight: Math.round(input.getBoundingClientRect().height),
        btnHeight: Math.round(btn.getBoundingClientRect().height),
        inputRadius: getComputedStyle(input).borderRadius,
        summaryRightRadius: getComputedStyle(summary).borderTopRightRadius,
        btnLeftRadius: getComputedStyle(btn).borderTopLeftRadius,
      };
    });
    expect(groupMetrics).toEqual({
      summaryHeight: groupMetrics?.inputHeight,
      inputHeight: groupMetrics?.btnHeight,
      btnHeight: groupMetrics?.summaryHeight,
      inputRadius: "0px",
      summaryRightRadius: "0px",
      btnLeftRadius: "0px",
    });
  });
});
