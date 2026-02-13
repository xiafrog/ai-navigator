import type { AnchorStore } from "../core/store";
import type { QuestionAnchor } from "../core/types";

export interface PanelActions {
  onSelect(anchor: QuestionAnchor): void;
  onToggle(): void;
  onRefresh(): void;
}

export interface PanelController {
  destroy(): void;
}

// 负责渲染右侧悬浮目录，并与状态仓保持同步。
export function createPanel(store: AnchorStore, actions: PanelActions): PanelController {
  const container = document.createElement("div");
  container.className = "ai-nav-root";

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "ai-nav-toggle";
  toggleButton.textContent = "导航";
  toggleButton.addEventListener("click", () => actions.onToggle());

  const panel = document.createElement("aside");
  panel.className = "ai-nav-panel";

  const header = document.createElement("div");
  header.className = "ai-nav-header";

  const title = document.createElement("h2");
  title.className = "ai-nav-title";
  title.textContent = "提问导航";

  const hint = document.createElement("p");
  hint.className = "ai-nav-hint";
  hint.textContent = "Alt+N 开关 · Alt+J/K 跳转";

  header.appendChild(title);
  header.appendChild(hint);

  const body = document.createElement("div");
  body.className = "ai-nav-body";

  panel.appendChild(header);
  panel.appendChild(body);
  container.appendChild(toggleButton);
  container.appendChild(panel);
  document.body.appendChild(container);

  const unsubscribe = store.subscribe((state) => {
    container.setAttribute("data-expanded", state.expanded ? "true" : "false");
    renderBody(body, state.anchors, state.activeId, actions);
  });

  return {
    destroy() {
      unsubscribe();
      container.remove();
    }
  };
}

function renderBody(
  body: HTMLDivElement,
  anchors: QuestionAnchor[],
  activeId: string | null,
  actions: PanelActions
): void {
  body.replaceChildren();
  if (anchors.length === 0) {
    const empty = document.createElement("div");
    empty.className = "ai-nav-empty";
    empty.textContent = "未识别到提问";

    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "ai-nav-refresh";
    refresh.textContent = "刷新重扫";
    refresh.addEventListener("click", () => actions.onRefresh());

    body.appendChild(empty);
    body.appendChild(refresh);
    return;
  }

  const list = document.createElement("ul");
  list.className = "ai-nav-list";

  for (const anchor of anchors) {
    const item = document.createElement("li");
    item.className = "ai-nav-item";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ai-nav-item-button";
    if (anchor.id === activeId) {
      button.classList.add("is-active");
    }
    button.textContent = anchor.title;
    button.title = anchor.text;
    button.addEventListener("click", () => actions.onSelect(anchor));
    item.appendChild(button);
    list.appendChild(item);
  }

  body.appendChild(list);
}

