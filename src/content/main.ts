import { chatgptAdapter } from "./adapters/chatgpt";
import { geminiAdapter } from "./adapters/gemini";
import { isTypingContext, matchesAltHotkey } from "./core/hotkeys";
import { findClosestAnchorInViewport, jumpToAnchor, pickAnchorByDirection } from "./core/navigator";
import { buildQuestionAnchors } from "./core/scanner";
import { createAnchorStore } from "./core/store";
import type { SiteAdapter } from "./core/types";
import { createPanel } from "./ui/panel";
import "./ui/styles.css";

const RESCAN_DEBOUNCE_MS = 200;
const ACTIVE_SYNC_DEBOUNCE_MS = 100;

// 内容脚本入口：初始化适配器、状态、UI 与交互事件。
function bootstrap(): void {
  const adapter = pickAdapter(window.location);
  if (!adapter) {
    return;
  }

  const store = createAnchorStore({
    expanded: false
  });

  const panel = createPanel(store, {
    onToggle() {
      store.toggleExpanded();
    },
    onSelect(anchor) {
      jumpToAnchor(anchor);
      store.setActiveId(anchor.id);
    },
    onRefresh() {
      rescan();
    }
  });

  // 首次扫描，尽快建立目录。
  function rescan(): void {
    const nodes = adapter.findQuestionNodes(document);
    const anchors = buildQuestionAnchors(nodes, adapter);
    store.setAnchors(anchors);
    syncActiveAnchor();
  }

  // 将当前视口中心附近提问同步为激活项。
  function syncActiveAnchor(): void {
    const { anchors } = store.getState();
    const closest = findClosestAnchorInViewport(anchors);
    if (closest) {
      store.setActiveId(closest.id);
    }
  }

  const debouncedRescan = debounce(() => {
    rescan();
  }, RESCAN_DEBOUNCE_MS);

  const debouncedSyncActive = debounce(() => {
    syncActiveAnchor();
  }, ACTIVE_SYNC_DEBOUNCE_MS);

  rescan();

  // 监听对话区变更，实现增量自动重扫。
  const observer = new MutationObserver((mutations) => {
    const hasStructuralChange = mutations.some(
      (mutation) => mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0
    );
    if (hasStructuralChange) {
      debouncedRescan();
    }
  });
  const observeTarget = document.querySelector("main") ?? document.body;
  observer.observe(observeTarget, {
    childList: true,
    subtree: true
  });

  // 快捷键支持：Alt+N 开关，Alt+J/K 上下跳转。
  const keydownHandler = (event: KeyboardEvent) => {
    if (isTypingContext(document.activeElement)) {
      return;
    }
    if (matchesAltHotkey(event, "n")) {
      event.preventDefault();
      store.toggleExpanded();
      return;
    }
    if (matchesAltHotkey(event, "j")) {
      const { anchors, activeId } = store.getState();
      const target = pickAnchorByDirection(anchors, activeId, "newer");
      if (!target) {
        return;
      }
      event.preventDefault();
      jumpToAnchor(target);
      store.setActiveId(target.id);
      return;
    }
    if (matchesAltHotkey(event, "k")) {
      const { anchors, activeId } = store.getState();
      const target = pickAnchorByDirection(anchors, activeId, "older");
      if (!target) {
        return;
      }
      event.preventDefault();
      jumpToAnchor(target);
      store.setActiveId(target.id);
    }
  };

  document.addEventListener("keydown", keydownHandler, true);
  window.addEventListener("scroll", debouncedSyncActive, true);

  // 为未来热更新或页面卸载预留清理逻辑。
  window.addEventListener("beforeunload", () => {
    observer.disconnect();
    panel.destroy();
    document.removeEventListener("keydown", keydownHandler, true);
    window.removeEventListener("scroll", debouncedSyncActive, true);
  });
}

function pickAdapter(location: Location): SiteAdapter | null {
  const candidates = [chatgptAdapter, geminiAdapter];
  return candidates.find((adapter) => adapter.match(location)) ?? null;
}

function debounce<T extends (...args: never[]) => void>(fn: T, delayMs: number): T {
  let timer: number | null = null;
  return ((...args: Parameters<T>) => {
    if (timer !== null) {
      window.clearTimeout(timer);
    }
    timer = window.setTimeout(() => {
      fn(...args);
    }, delayMs);
  }) as T;
}

bootstrap();

