import type { SiteAdapter } from "../core/types";
import { dedupeElements, normalizeText, simpleHash, sortByDomOrder } from "../core/utils";

const PRIMARY_SELECTORS = [
  '[data-message-author-role="user"]',
  'article[data-message-author-role="user"]',
  '[data-testid="user-message"]',
  '[data-testid^="conversation-turn-"][data-message-author-role="user"]'
];

const FALLBACK_CONTAINER_SELECTORS = ["article", '[data-testid^="conversation-turn-"]', '[role="article"]'];

// 通过多策略兜底识别 ChatGPT 的用户提问节点。
export const chatgptAdapter: SiteAdapter = {
  site: "chatgpt",
  match(location) {
    return location.hostname === "chatgpt.com" || location.hostname === "chat.openai.com";
  },
  findQuestionNodes(root) {
    const primaryNodes = PRIMARY_SELECTORS.flatMap((selector) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector))
    );
    const uniquePrimary = sortByDomOrder(dedupeElements(primaryNodes));
    if (uniquePrimary.length > 0) {
      return uniquePrimary;
    }

    // 主选择器失效时，回退到容器扫描并根据语义标签做启发式筛选。
    const fallbackCandidates = FALLBACK_CONTAINER_SELECTORS.flatMap((selector) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector))
    );
    const filtered = fallbackCandidates.filter((node) => isLikelyUserNode(node));
    return sortByDomOrder(dedupeElements(filtered));
  },
  extractQuestionText(node) {
    // 优先从可读文本节点提取，避免带入按钮、菜单等交互文案。
    const preferred = node.querySelector<HTMLElement>('[data-message-content], [dir="auto"], .whitespace-pre-wrap');
    const text = preferred?.innerText ?? node.innerText ?? node.textContent ?? "";
    return normalizeText(text);
  },
  stableNodeId(node, index) {
    const explicitId =
      node.getAttribute("data-message-id") ??
      node.getAttribute("data-testid") ??
      node.getAttribute("id") ??
      node.id;
    if (explicitId) {
      return `chatgpt:${explicitId}`;
    }
    const preview = normalizeText(node.innerText ?? "").slice(0, 80);
    return `chatgpt:fallback:${index}:${simpleHash(preview)}`;
  }
};

function isLikelyUserNode(node: HTMLElement): boolean {
  const roleValue = node.getAttribute("data-message-author-role");
  if (roleValue?.toLowerCase() === "user") {
    return true;
  }
  if (node.querySelector('[data-message-author-role="user"]')) {
    return true;
  }
  const aria = (node.getAttribute("aria-label") ?? "").toLowerCase();
  if (aria.includes("you said") || aria.includes("user")) {
    return true;
  }
  const text = normalizeText(node.innerText ?? "");
  if (/^you[:\s]/i.test(text)) {
    return true;
  }
  const className = typeof node.className === "string" ? node.className.toLowerCase() : "";
  return className.includes("user") && text.length > 0;
}

