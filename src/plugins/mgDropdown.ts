import {
  closestElement,
  createListenerGroup,
  queryAll,
  type ListenerGroup,
} from "./listenerGroup";

let dropdownListeners: ListenerGroup | null = null;
let currentDropdown: HTMLElement | null = null;

const DROPDOWN_SELECTOR =
  "[data-toggle~=dropdown], .mg-dropdown:not(details) > button, .mg-dropdown:not(details) > .mg-button";

function findDirectDropdownContent(container: Element): HTMLElement | null {
  const children = container.children;
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    if (child && child.classList.contains("mg-dropdown--content")) {
      return child as HTMLElement;
    }
  }
  return null;
}

function resolveDropdownPair(
  matched: HTMLElement
): { toggle: HTMLElement; content: HTMLElement | null } {
  // Handle <div class="mg-dropdown" data-toggle="dropdown"><button>...</button>...</div>
  if (matched.classList.contains("mg-dropdown")) {
    const childBtn = matched.querySelector<HTMLElement>(
      "button, .mg-button, [role=button]"
    );
    const toggle = childBtn || matched;
    const targetId = toggle.getAttribute("data-target") || matched.getAttribute("data-target");
    const content = targetId
      ? document.getElementById(targetId)
      : findDirectDropdownContent(matched);
    return { toggle, content };
  }

  const targetId = matched.getAttribute("data-target");
  if (targetId) {
    return { toggle: matched, content: document.getElementById(targetId) };
  }

  const parent = matched.parentElement;
  const content =
    (parent && parent.classList.contains("mg-dropdown")
      ? findDirectDropdownContent(parent)
      : null) || (matched.nextElementSibling as HTMLElement | null);

  return { toggle: matched, content };
}

function closeDropdown(toggle: HTMLElement, content: HTMLElement | null) {
  toggle.setAttribute("aria-expanded", "false");
  content?.setAttribute("aria-hidden", "true");
  toggle.classList.remove("opened");
  content?.classList.remove("opened");
  toggle.blur();
  if (currentDropdown === toggle) {
    currentDropdown = null;
  }
}

function openDropdown(toggle: HTMLElement, content: HTMLElement | null) {
  toggle.setAttribute("aria-expanded", "true");
  content?.setAttribute("aria-hidden", "false");
  toggle.classList.add("opened");
  content?.classList.add("opened");

  // Focus the first interactive element in the dropdown
  const firstChild =
    content?.querySelector<HTMLElement>(
      "a, button, input, [tabindex]:not([tabindex='-1'])"
    ) || (content?.children[0] as HTMLElement | undefined);

  if (firstChild && typeof firstChild.focus === "function") {
    firstChild.focus();
  }

  currentDropdown = toggle;
}

function closeCurrent() {
  if (currentDropdown) {
    const { toggle, content } = resolveDropdownPair(currentDropdown);
    closeDropdown(toggle, content);
  }
}

function initDropdownAria(el: HTMLElement) {
  const { toggle, content } = resolveDropdownPair(el);
  if (toggle.dataset.mgDropdownInitialized === "true") return;
  toggle.dataset.mgDropdownInitialized = "true";

  toggle.setAttribute("aria-haspopup", "true");
  if (!toggle.hasAttribute("aria-expanded")) {
    toggle.setAttribute("aria-expanded", "false");
  }
  if (content && !content.hasAttribute("aria-hidden")) {
    content.setAttribute("aria-hidden", "true");
  }
}

export function registerDropdowns() {
  if (typeof document === "undefined") return;

  unregisterDropdowns();
  dropdownListeners = createListenerGroup();

  queryAll(document, DROPDOWN_SELECTOR).forEach(initDropdownAria);

  // Single delegated click handler: works for [data-toggle="dropdown"], wrapper .mg-dropdown,
  // and pure-CSS .mg-dropdown > button (including inside .mg-group) without conflicting
  // with buttons that handle their own click with stopPropagation().
  dropdownListeners.add(document, "click", (event: MouseEvent) => {
    const matched = closestElement(event.target, DROPDOWN_SELECTOR);
    if (matched) {
      const { toggle, content } = resolveDropdownPair(matched);
      initDropdownAria(toggle);

      event.preventDefault();
      const isExpanded =
        toggle.classList.contains("opened") ||
        toggle.getAttribute("aria-expanded") === "true";

      if (isExpanded) {
        closeDropdown(toggle, content);
      } else {
        closeCurrent();
        openDropdown(toggle, content);
      }
      return;
    }

    if (!currentDropdown) return;
    const element = event.target as Node | null;
    const { toggle, content } = resolveDropdownPair(currentDropdown);
    if (
      !element ||
      (!toggle.contains(element) && (!content || !content.contains(element)))
    ) {
      closeCurrent();
    }
  });

  dropdownListeners.add(document, "keydown", (event: KeyboardEvent) => {
    if ((event.key === "Escape" || event.key === "Esc") && currentDropdown) {
      closeCurrent();
    }
  });
}

export function unregisterDropdowns() {
  closeCurrent();
  if (dropdownListeners) {
    dropdownListeners.clear();
    dropdownListeners = null;
  }
  if (typeof document !== "undefined") {
    queryAll(document, DROPDOWN_SELECTOR).forEach((el) => {
      const { toggle } = resolveDropdownPair(el);
      delete toggle.dataset.mgDropdownInitialized;
    });
  }
}

