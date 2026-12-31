import { unregisterPlugins, registerCompat, applyTheme } from '../packages/core/src/plugins/main.ts';
import iro from '@jaames/iro';

type DemoMode = "auto" | "pure-css" | "compat";

function qsa<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.prototype.slice.call(document.querySelectorAll<T>(selector));
}

function bootstrapDemo() {
    loadDemoSections();
    initDemoMode();
    initThemeSwitcher();
    initSkinPalettePlayground();
    initToolbarDropdowns();
    registerDemoFeatures();
}

if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", bootstrapDemo, { once: true });
} else {
    bootstrapDemo();
}

function loadDemoSections() {
    const sections = qsa("section");
    const navLinksToggles = qsa("[data-toggle~=navlinks]");
    navLinksToggles.forEach((navLinks) => {
        sections.forEach((section) => {
            //ignore section not marked with id
            if (!section.id) {
                return;
            }

            const navLink = document.createElement("li");
            const navLinkTitle = section.querySelector("h2");

            navLink.innerHTML = `<a href="#${section.id}">${navLinkTitle?.textContent ?? ""}</a>`;
            navLinks.appendChild(navLink);
        });
    });
    // Hydrate any CDN download links that carry data-last-cdn-uri
    qsa<HTMLAnchorElement>("[data-last-cdn-uri]").forEach((link) => {
        const uri = link.getAttribute("data-last-cdn-uri");
        if (uri) {
            link.setAttribute("href", uri);
        }
    });
}

function registerDemoFeatures() {
    const theme = document.querySelector(":root") as HTMLElement;

    //color picker interaction
    try {
        const colorPicker = iro.ColorPicker("#picker", {
            width: 120,
            color: "#f00",
        });
        colorPicker.on("color:change", function (color: { hexString: string }) {
            theme?.style.setProperty("--mg-primary", color.hexString);
        });
    } catch {
        // Ignore color picker failures on legacy canvas/SVG engines
    }

    const inputRadiusSelector = document.querySelector<HTMLInputElement>(
        "#input-radius-selector"
    );
    const controlRadiusSelector = document.querySelector<HTMLInputElement>(
        "#control-radius-selector"
    );

    ["input", "change"].forEach((evt) => {
        inputRadiusSelector?.addEventListener(evt, (ev: Event) => {
            const val = Number((ev.target as HTMLInputElement | null)?.value ?? 0);
            theme.style.setProperty("--mg-input-radius", `${val / 10}rem`);
        });
        controlRadiusSelector?.addEventListener(evt, (ev: Event) => {
            const val = Number((ev.target as HTMLInputElement | null)?.value ?? 0);
            theme.style.setProperty("--mg-control-radius", `${val / 10}rem`);
        });
    });
    // Native [aria-busy="true"] button loading state demo
    const loader = document.querySelector<HTMLButtonElement>("#loader-button");

    loader?.addEventListener(
        "click",
        function () {
            if (loader.getAttribute("aria-busy") === "true") return;
            const originalText = loader.textContent || "Save Changes";
            loader.setAttribute("aria-busy", "true");
            loader.textContent = "Saving…";
            setTimeout(function () {
                loader.removeAttribute("aria-busy");
                loader.textContent = originalText;
            }, 1500);
        },
        false
    );
    function dedentHtml(raw: string): string {
        const lines = raw.replace(/\r\n/g, "\n").split("\n");
        while (lines.length && (lines[0]?.trim() ?? "") === "") lines.shift();
        while (lines.length && (lines[lines.length - 1]?.trim() ?? "") === "") lines.pop();
        const indents = lines
            .filter((line) => line.trim().length > 0)
            .map((line) => line.match(/^(\s*)/)?.[1]?.length ?? 0);
        const minIndent = indents.length ? Math.min(...indents) : 0;
        return lines.map((line) => line.slice(minIndent)).join("\n");
    }

    function htmlCodeFormatter(s: string) {
        return s
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(
                /&lt;script src[\s\S]*?&gt;&lt;\/script&gt;|&lt;!--\?[\s\S]*?--&gt;|&lt;pre\b[\s\S]*?&lt;\/pre&gt;/g,  // Highlight the operative parts:
                '<span class="operative">$&</span>'
            );
    }

    function buildHtmlPreview(elSource: Element) {
        if (elSource) {
            const rawHtml = dedentHtml(elSource.innerHTML);
            const quineHtml = htmlCodeFormatter(rawHtml);

            // Use native HTML5 <details class="mg-collapse"> for 100% zero-JS native collapse
            const previewPan = document.createElement("details");
            const buttonCollapse = document.createElement("summary");
            const collapseContent = document.createElement("div");
            const codeWrapper = document.createElement("div");
            const preContent = document.createElement("pre");
            const clipboardButton = document.createElement("button");
            const clipboardButtonIcon = document.createElement("i");

            previewPan.classList.add("mg-collapse", "mg-pb-6");
            buttonCollapse.classList.add(
                "mg-button",
                "mg-button--ghost",
                "mg-button--sm",
                "mg-icon-dropdown"
            );

            clipboardButton.type = "button";
            clipboardButton.title = "Copy HTML";
            clipboardButton.setAttribute("aria-label", "Copy HTML");
            clipboardButton.classList.add("mg-button--icon", "demo-copy-btn");

            clipboardButton.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                navigator.clipboard?.writeText?.(rawHtml);
                clipboardButton.classList.add("copied");
                clipboardButtonIcon.classList.remove("svg-icon-clipboard");
                clipboardButtonIcon.classList.add("icon-check");
                setTimeout(() => {
                    clipboardButton.classList.remove("copied");
                    clipboardButtonIcon.classList.remove("icon-check");
                    clipboardButtonIcon.classList.add("svg-icon-clipboard");
                }, 1500);
            });
            clipboardButtonIcon.classList.add("mg-icon", "svg-icon-clipboard");

            buttonCollapse.textContent = "view html";

            collapseContent.classList.add("mg-collapse--content");
            codeWrapper.classList.add("demo-code-preview");

            preContent.classList.add("prettyprint", "mg-overflow-x-auto", "mg-max-w-full");
            preContent.innerHTML = quineHtml;

            clipboardButton.appendChild(clipboardButtonIcon);
            codeWrapper.appendChild(clipboardButton);
            codeWrapper.appendChild(preContent);

            previewPan.appendChild(buttonCollapse);
            previewPan.appendChild(collapseContent);
            collapseContent.appendChild(codeWrapper);

            elSource.parentNode?.insertBefore(previewPan, elSource.nextSibling);
        }
    }
    qsa("[data-toggle~=htmlpreview]").forEach(buildHtmlPreview);

    qsa("pre").forEach((el) => {
        el.classList.add("prettyprint", "mg-overflow-x-auto", "mg-max-w-full");
    });

    const win = window as Window & { prettyPrint?: () => void };
    if (typeof win.prettyPrint === "function") {
        win.prettyPrint();
    }
}

function initSkinPalettePlayground() {
    const skinSelects = qsa<HTMLSelectElement>("[data-demo-skin]");
    const paletteSelects = qsa<HTMLSelectElement>("[data-demo-palette]");
    if (!skinSelects.length && !paletteSelects.length) return;

    const applySkin = (skin: string, persist: boolean) => {
        if (skin) document.documentElement.setAttribute("data-skin", skin);
        else document.documentElement.removeAttribute("data-skin");
        skinSelects.forEach((sel) => {
            if (sel.value !== skin) sel.value = skin;
        });
        if (persist && typeof localStorage !== "undefined") {
            if (skin) localStorage.setItem("mg-skin", skin);
            else localStorage.removeItem("mg-skin");
        }
    };

    const applyPalette = (palette: string, persist: boolean) => {
        if (persist) document.documentElement.style.removeProperty("--mg-primary");
        if (palette) document.documentElement.setAttribute("data-palette", palette);
        else document.documentElement.removeAttribute("data-palette");
        paletteSelects.forEach((sel) => {
            if (sel.value !== palette) sel.value = palette;
        });
        if (persist && typeof localStorage !== "undefined") {
            if (palette) localStorage.setItem("mg-palette", palette);
            else localStorage.removeItem("mg-palette");
        }
    };

    const savedSkin = typeof localStorage !== "undefined" ? localStorage.getItem("mg-skin") || "" : "";
    const savedPalette = typeof localStorage !== "undefined" ? localStorage.getItem("mg-palette") || "" : "";
    applySkin(savedSkin, false);
    applyPalette(savedPalette, false);

    skinSelects.forEach((sel) => {
        sel.addEventListener("change", () => applySkin(sel.value, true));
    });
    paletteSelects.forEach((sel) => {
        sel.addEventListener("change", () => applyPalette(sel.value, true));
    });
}

function initThemeSwitcher() {
    const themeItems = qsa("[data-toggle~=theme]");
    const themeIcon = document.querySelector<HTMLElement>('#demo-toolbar summary[title="theme-switcher"] > i');
    const syncThemeActive = (theme: string) => {
        themeItems.forEach((item) => {
            item.classList.toggle("active", item.getAttribute("data-value") === theme);
        });
        if (themeIcon) {
            themeIcon.classList.remove("svg-icon-darkmode", "svg-icon-dark", "svg-icon-light");
            if (theme === "dark") {
                themeIcon.classList.add("svg-icon-dark");
            } else if (theme === "light") {
                themeIcon.classList.add("svg-icon-light");
            } else {
                themeIcon.classList.add("svg-icon-darkmode");
            }
        }
    };

    const savedTheme = typeof localStorage !== "undefined" ? localStorage.getItem("mg-theme") : null;
    if (savedTheme) {
        applyTheme(savedTheme, false);
    }
    syncThemeActive(savedTheme || document.documentElement.getAttribute("data-theme") || "auto");

    themeItems.forEach((el) => {
        el.addEventListener("mousedown", (e) => {
            e.preventDefault();
        });
        el.addEventListener("click", () => {
            const targetTheme = el.getAttribute("data-value") || "auto";
            applyTheme(targetTheme, true);
            syncThemeActive(targetTheme);
            closeAllToolbarDropdowns();
        });
        el.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                const targetTheme = el.getAttribute("data-value") || "auto";
                applyTheme(targetTheme, true);
                syncThemeActive(targetTheme);
                closeAllToolbarDropdowns();
            }
        });
    });
}

function isDesktopNavViewport(): boolean {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(min-width: 1441px)").matches
        : false;
}

function initToolbarDropdowns() {
    const globalMenu = document.getElementById("demo-global-menu") as HTMLDetailsElement | null;
    const toolbarDropdowns = qsa<HTMLDetailsElement>("header nav details.mg-dropdown");

    const syncDesktopGlobalMenu = () => {
        if (!globalMenu) return;
        if (isDesktopNavViewport()) {
            globalMenu.setAttribute("open", "");
        } else {
            globalMenu.removeAttribute("open");
        }
    };

    syncDesktopGlobalMenu();
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        const mql = window.matchMedia("(min-width: 1441px)");
        if (typeof mql.addEventListener === "function") {
            mql.addEventListener("change", syncDesktopGlobalMenu);
        } else if (typeof mql.addListener === "function") {
            mql.addListener(syncDesktopGlobalMenu);
        }
    }

    toolbarDropdowns.forEach((dd) => {
        dd.addEventListener("toggle", () => {
            if (dd.open) {
                toolbarDropdowns.forEach((other) => {
                    if (other !== dd && !(other === globalMenu && isDesktopNavViewport())) {
                        other.removeAttribute("open");
                    }
                });
            }
        });
    });

    document.addEventListener("click", (e) => {
        const target = e.target as Node;
        if (target instanceof Element && target.closest("#demo-global-menu a")) {
            closeAllToolbarDropdowns();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeAllToolbarDropdowns();
        }
    });
}

function closeAllToolbarDropdowns() {
    const globalMenu = document.getElementById("demo-global-menu");
    const dropdowns = qsa<HTMLDetailsElement>("header nav details.mg-dropdown");
    dropdowns.forEach((dd) => {
        if (dd === globalMenu && isDesktopNavViewport()) return;
        dd.removeAttribute("open");
    });
}

function initDemoMode() {
    const savedMode = (typeof localStorage !== "undefined" ? localStorage.getItem("mg-demo-mode") : null) as
        | DemoMode
        | null;

    setDemoMode(savedMode === "pure-css" || savedMode === "compat" ? savedMode : "auto");

    const modeDropdown = document.getElementById("demo-mode-dropdown") as HTMLDetailsElement | null;

    function closeModeDropdown() {
        modeDropdown?.removeAttribute("open");
    }

    document.addEventListener("click", (e) => {
        if (!modeDropdown?.contains(e.target as Node)) {
            closeModeDropdown();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeModeDropdown();
        }
    });

    const bindModeButton = (id: string, mode: DemoMode) => {
        const btn = document.getElementById(id);
        if (!btn) return;

        btn.addEventListener("mousedown", (e) => {
            e.preventDefault();
        });

        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            setDemoMode(mode);
            closeModeDropdown();
        });

        btn.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setDemoMode(mode);
                closeModeDropdown();
            }
        });
    };

    bindModeButton("mode-btn-auto", "auto");
    bindModeButton("mode-btn-pure", "pure-css");
    bindModeButton("mode-btn-compat", "compat");
}

function renderCompatInfo(compatInfo: HTMLElement | null, result: ReturnType<typeof registerCompat>) {
    if (!compatInfo) return;
    const { browser, support } = result;
    const browserLabel =
        browser.name !== "unknown" && browser.version !== null
            ? `${browser.name} ${browser.version}`
            : browser.name;

    compatInfo.classList.remove("mg-hidden");
    compatInfo.innerHTML = `
        <div class="mg-col mg-gap-2 mg-x--start">
            <span><strong>Browser:</strong> ${browserLabel}</span>
            <span>Dialog: ${support.dialog ? "Native" : "Polyfilled"}</span>
            <span>Popover: ${support.popover ? "Native" : "Polyfilled"}</span>
            <span>:has(): ${support.cssHas ? "Native" : "Polyfilled"}</span>
            <span>Details: ${support.details ? "Native" : "Polyfilled"}</span>
            <span>light-dark: ${support.lightDark ? "Native" : "Polyfilled"}</span>
        </div>
    `;
}

function setDemoMode(mode: DemoMode) {
    if (typeof localStorage !== "undefined") {
        localStorage.setItem("mg-demo-mode", mode);
    }

    const currentModeBtn = document.getElementById("demo-mode-current");
    const modeBadge = document.getElementById("active-mode-badge");
    const compatInfo = document.getElementById("compat-info");

    const modeBtnAuto = document.getElementById("mode-btn-auto");
    const modeBtnPure = document.getElementById("mode-btn-pure");
    const modeBtnCompat = document.getElementById("mode-btn-compat");

    [modeBtnAuto, modeBtnPure, modeBtnCompat].forEach((btn) => btn?.classList.remove("active"));

    // Always unregister existing polyfills first to cleanly tear down old state
    unregisterPlugins("all");

    if (mode === "auto") {
        modeBtnAuto?.classList.add("active");
        const result = registerCompat({ polyfills: true });
        const hasPolyfills = result.loadedPlugins.length > 0;
        const browserLabel =
            result.browser.name !== "unknown" && result.browser.version !== null
                ? `${result.browser.name} ${result.browser.version}`
                : "";

        if (currentModeBtn) {
            currentModeBtn.innerHTML = '<i class="mg-icon mg-icon--lg">⚡</i>';
        }
        if (modeBadge) {
            if (hasPolyfills) {
                modeBadge.className = "mg-badge mg-badge--warning";
                const detail = browserLabel
                    ? `${browserLabel} — ${result.missingFeatures.join(", ")}`
                    : result.missingFeatures.join(", ");
                modeBadge.innerHTML = `🛡️ Auto-Compat (${detail})`;
            } else {
                modeBadge.className = "mg-badge";
                modeBadge.innerHTML = "⚡ Active Mode: Pure CSS (Auto)";
            }
        }
        renderCompatInfo(compatInfo, result);
    } else if (mode === "pure-css") {
        modeBtnPure?.classList.add("active");
        if (currentModeBtn) currentModeBtn.innerHTML = `<i class="mg-icon mg-icon--2xl svg-icon-css"></i>`;
        if (modeBadge) {
            modeBadge.className = "mg-badge";
            modeBadge.innerHTML = '<i class="mg-icon svg-icon-css"></i> Active Mode: Pure CSS';
        }
        if (compatInfo) {
            compatInfo.classList.add("mg-hidden");
            compatInfo.innerHTML = "";
        }
    } else if (mode === "compat") {
        modeBtnCompat?.classList.add("active");
        if (currentModeBtn) currentModeBtn.innerHTML = `<i class="mg-icon mg-icon--lg">🛡️</i>`;
        if (modeBadge) {
            modeBadge.className = "mg-badge mg-badge--warning";
            modeBadge.innerHTML = "🛡️ Compatibility Mode (Forced)";
        }

        const result = registerCompat({
            polyfills: true,
            forcePlugins: ["modal", "dropdown", "tabs", "nav", "collapse", "darkmode"],
        });
        renderCompatInfo(compatInfo, result);
    }
}
