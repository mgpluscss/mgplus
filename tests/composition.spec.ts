import fs from "fs";
import path from "path";
import { test, expect, type Page } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve("test-results/ui");
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
] as const;

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

async function assertAllVisibleComposedInputs(page: Page) {
  const issues = await page.evaluate(() => {
    const problems: string[] = [];
    const wrappers = Array.from(document.querySelectorAll<HTMLElement>(".mg-input"));

    for (const wrapper of wrappers) {
      const wRect = wrapper.getBoundingClientRect();
      if (wRect.width === 0 || wRect.height === 0) continue;

      const inner = wrapper.querySelector<HTMLInputElement>(":scope > input");
      if (!inner) continue;

      const cs = getComputedStyle(inner);
      const iRect = inner.getBoundingClientRect();
      const label = inner.getAttribute("aria-label") || inner.placeholder || "unnamed";

      if (cs.borderTopWidth !== "0px" || cs.borderRightWidth !== "0px" || cs.borderBottomWidth !== "0px" || cs.borderLeftWidth !== "0px") {
        problems.push(`[${label}] inner input has border: ${cs.borderWidth}`);
      }
      if (cs.backgroundColor !== "rgba(0, 0, 0, 0)") {
        problems.push(`[${label}] inner input has non-transparent bg: ${cs.backgroundColor}`);
      }
      if (cs.marginTop !== "0px" || cs.marginBottom !== "0px") {
        problems.push(`[${label}] inner input has vertical margin: ${cs.marginTop} / ${cs.marginBottom}`);
      }
      if (cs.paddingTop !== "0px" || cs.paddingLeft !== "0px") {
        problems.push(`[${label}] inner input has padding: ${cs.padding}`);
      }
      if (iRect.top < wRect.top - 1 || iRect.bottom > wRect.bottom + 1 || iRect.left < wRect.left - 1 || iRect.right > wRect.right + 1) {
        problems.push(
          `[${label}] inner input overflows .mg-input (inner: ${Math.round(iRect.top)}..${Math.round(iRect.bottom)}, wrapper: ${Math.round(wRect.top)}..${Math.round(wRect.bottom)})`
        );
      }
    }
    return problems;
  });

  expect(issues).toEqual([]);
}

for (const vp of VIEWPORTS) {
  test.describe(`Composition matrix (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("no horizontal overflow and composed .mg-input stays borderless and contained everywhere", async ({ page }) => {
      await page.goto("/tests/fixtures/composition.html");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);

      await assertAllVisibleComposedInputs(page);

      // Focus an inner input and ensure it stays borderless (no double focus box)
      const composedInput = page.getByTestId("composed-md").locator("input");
      await composedInput.focus();
      const focusStyles = await composedInput.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { border: cs.borderTopWidth, shadow: cs.boxShadow };
      });
      expect(focusStyles.border).toBe("0px");
      expect(focusStyles.shadow).toBe("none");

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `composition-${vp.name}.png`),
        fullPage: true,
      });
    });

    test(".mg-stack maintains uniform gap with zero margin-bottom leaks on controls", async ({ page }) => {
      await page.goto("/tests/fixtures/composition.html");

      const result = await page.getByTestId("stack-controls").evaluate((stack) => {
        const expectedGap = parseFloat(getComputedStyle(stack).rowGap);
        const controls = Array.from(stack.children).filter((el) => el.tagName !== "H2") as HTMLElement[];
        const marginLeaks: string[] = [];
        const gaps: number[] = [];

        for (let i = 0; i < controls.length; i++) {
          const mb = getComputedStyle(controls[i]).marginBottom;
          if (mb !== "0px") {
            marginLeaks.push(`${controls[i].tagName}.${controls[i].className}: margin-bottom=${mb}`);
          }
          if (i > 0) {
            const prev = controls[i - 1].getBoundingClientRect();
            const curr = controls[i].getBoundingClientRect();
            gaps.push(curr.top - prev.bottom);
          }
        }

        return { expectedGap, marginLeaks, gaps };
      });

      expect(result.marginLeaks).toEqual([]);
      for (const gap of result.gaps) {
        expect(Math.abs(gap - result.expectedGap)).toBeLessThanOrEqual(1.5);
      }
    });

    test(".mg-cluster--nowrap toolbar aligns input and button on one row with equal height", async ({ page }) => {
      await page.goto("/tests/fixtures/composition.html");

      const layout = await page.getByTestId("toolbar-search").evaluate((bar) => {
        const input = bar.querySelector<HTMLElement>("input")!.getBoundingClientRect();
        const btn = bar.querySelector<HTMLElement>("button")!.getBoundingClientRect();
        return {
          inputCenterY: input.top + input.height / 2,
          btnCenterY: btn.top + btn.height / 2,
          inputHeight: input.height,
          btnHeight: btn.height,
          sameRow: btn.left >= input.right - 1,
        };
      });

      expect(layout.sameRow).toBe(true);
      expect(Math.abs(layout.inputCenterY - layout.btnCenterY)).toBeLessThanOrEqual(2);
      expect(Math.abs(layout.inputHeight - layout.btnHeight)).toBeLessThanOrEqual(1.5);
    });

    test(".mg-field reveals error on aria-invalid and hides it when valid", async ({ page }) => {
      await page.goto("/tests/fixtures/composition.html");

      await expect(page.getByTestId("field-valid").locator(".mg-field--error")).toBeHidden();
      await expect(page.getByTestId("field-invalid").locator(".mg-field--error")).toBeVisible();
    });

    test(".mg-tabs switches panels and .mg-modal opens with valid composed .mg-input", async ({ page }) => {
      await page.goto("/tests/fixtures/composition.html");

      const tabs = page.getByTestId("tabs-controls");
      const panels = tabs.locator(".mg-tabs--panel");
      await expect(panels.nth(0)).toBeVisible();
      await expect(panels.nth(1)).toBeHidden();

      await tabs.locator(".mg-tabs--tab").nth(1).click();
      await expect(panels.nth(0)).toBeHidden();
      await expect(panels.nth(1)).toBeVisible();

      await page.getByTestId("open-modal-btn").click();
      const modal = page.getByTestId("modal-controls");
      await expect(modal).toBeVisible();
      await assertAllVisibleComposedInputs(page);
    });
  });
}
