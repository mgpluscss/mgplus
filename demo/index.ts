import { unregisterPlugins, registerCompat, applyTheme } from '../src/plugins/main.ts';
import iro from '@jaames/iro';

type DemoMode = "auto" | "pure-css" | "compat";

function qsa<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.prototype.slice.call(document.querySelectorAll<T>(selector));
}

function bootstrapDemo() {
    loadDemoSections();
    initDemoMode();
    initThemeSwitcher();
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
    const download_button = document.getElementById("download_button");

    //workaround to set the package version, this should be done in the build process
    const dataLastCdnUri = download_button?.getAttribute("data-last-cdn-uri");
    if (dataLastCdnUri) {
        download_button?.setAttribute("href", dataLastCdnUri);
    }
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
            theme?.style.setProperty("--mg-color-primary", color.hexString);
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
    //loader interaction
    const loader = document.querySelector<HTMLElement>("#loader-button");

    loader?.addEventListener(
        "click",
        function (el: MouseEvent) {
            const element = (el.target as HTMLElement | null)?.parentElement;
            if (!element) return;
            element.classList.add("mg-loader--loading");
            element.classList.remove("mg-loader--loaded");
            setTimeout(function () {
                element.classList.remove("mg-loader--loading");
                element.classList.add("mg-loader--loaded");
            }, 2000);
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

            previewPan.classList.add("mg-collapse", "mg-pad-b3");
            buttonCollapse.classList.add(
                "mg-button",
                "mg-button--clear",
                "mg-button--primary",
                "mg-button--small",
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

function initThemeSwitcher() {
    const themeItems = qsa("[data-toggle~=theme]");
    const syncThemeActive = (theme: string) => {
        themeItems.forEach((item) => {
            item.classList.toggle("active", item.getAttribute("data-value") === theme);
        });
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

function initToolbarDropdowns() {
    const toolbarDropdowns = qsa(
        "header nav .mg-dropdown:not(#demo-mode-dropdown)"
    );

    toolbarDropdowns.forEach((dd) => {
        const btn = dd.querySelector<HTMLElement>("button");
        const content = dd.querySelector<HTMLElement>(".mg-dropdown--content");
        if (!btn || !content) return;

        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpened = btn.classList.contains("opened");

            // Close all other dropdowns
            closeAllToolbarDropdowns();

            if (!isOpened) {
                btn.classList.add("opened");
                btn.setAttribute("aria-expanded", "true");
                content.classList.add("opened");
            }
        });
    });

    document.addEventListener("click", (e) => {
        const target = e.target as Node;
        if (target instanceof Element && target.closest("#demo-global-menu a")) {
            closeAllToolbarDropdowns();
            return;
        }
        toolbarDropdowns.forEach((dd) => {
            if (!dd.contains(target)) {
                const btn = dd.querySelector<HTMLElement>("button");
                const content = dd.querySelector<HTMLElement>(".mg-dropdown--content");
                btn?.classList.remove("opened");
                btn?.setAttribute("aria-expanded", "false");
                content?.classList.remove("opened");
            }
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeAllToolbarDropdowns();
        }
    });
}

function closeAllToolbarDropdowns() {
    const dropdowns = qsa("header nav .mg-dropdown");
    dropdowns.forEach((dd) => {
        const btn = dd.querySelector<HTMLElement>("button");
        const content = dd.querySelector<HTMLElement>(".mg-dropdown--content");
        btn?.classList.remove("opened");
        btn?.setAttribute("aria-expanded", "false");
        content?.classList.remove("opened");
        if (document.activeElement instanceof HTMLElement && dd.contains(document.activeElement)) {
            document.activeElement.blur();
        }
    });
}

function initDemoMode() {
    const savedMode = (typeof localStorage !== "undefined" ? localStorage.getItem("mg-demo-mode") : null) as
        | DemoMode
        | null;

    setDemoMode(savedMode === "pure-css" || savedMode === "compat" ? savedMode : "auto");

    const modeDropdown = document.getElementById("demo-mode-dropdown");
    const modeCurrentBtn = document.getElementById("demo-mode-current");
    const modeDropdownContent = modeDropdown?.querySelector<HTMLElement>(".mg-dropdown--content");

    function closeModeDropdown() {
        modeCurrentBtn?.classList.remove("opened");
        modeCurrentBtn?.setAttribute("aria-expanded", "false");
        modeDropdownContent?.classList.remove("opened");
        if (document.activeElement instanceof HTMLElement && modeDropdown?.contains(document.activeElement)) {
            document.activeElement.blur();
        }
    }

    modeCurrentBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = modeCurrentBtn.classList.contains("opened");
        closeAllToolbarDropdowns();
        if (!isOpen) {
            modeCurrentBtn.classList.add("opened");
            modeCurrentBtn.setAttribute("aria-expanded", "true");
            modeDropdownContent?.classList.add("opened");
        }
    });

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

    compatInfo.classList.remove("mg-none");
    compatInfo.innerHTML = `
        <div class="mg-col mg-gap1 mg-x--start">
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
            currentModeBtn.innerHTML = `<i class="mg-icon">${hasPolyfills ? "🛡️" : "⚡"}</i><i class="mg-icon icon-more"></i>`;
        }
        if (modeBadge) {
            if (hasPolyfills) {
                modeBadge.className = "mg-badge mg-bg-warning";
                const detail = browserLabel
                    ? `${browserLabel} — ${result.missingFeatures.join(", ")}`
                    : result.missingFeatures.join(", ");
                modeBadge.innerHTML = `🛡️ Auto-Compat (${detail})`;
            } else {
                modeBadge.className = "mg-badge mg-bg-primary";
                modeBadge.innerHTML = "⚡ Active Mode: Pure CSS (Auto)";
            }
        }
        renderCompatInfo(compatInfo, result);
    } else if (mode === "pure-css") {
        modeBtnPure?.classList.add("active");
        if (currentModeBtn) currentModeBtn.innerHTML = `<i class="mg-icon">⚡</i>`;
        if (modeBadge) {
            modeBadge.className = "mg-badge mg-bg-primary";
            modeBadge.innerHTML = "⚡ Active Mode: Pure CSS (Zero-JS)";
        }
        if (compatInfo) {
            compatInfo.classList.add("mg-none");
            compatInfo.innerHTML = "";
        }
    } else if (mode === "compat") {
        modeBtnCompat?.classList.add("active");
        if (currentModeBtn) currentModeBtn.innerHTML = `<i class="mg-icon">🛡️</i>`;
        if (modeBadge) {
            modeBadge.className = "mg-badge mg-bg-warning";
            modeBadge.innerHTML = "🛡️ Compatibility Mode (Forced)";
        }

        const result = registerCompat({
            polyfills: true,
            forcePlugins: ["modal", "dropdown", "tabs", "nav", "collapse", "darkmode"],
        });
        renderCompatInfo(compatInfo, result);
    }
}
