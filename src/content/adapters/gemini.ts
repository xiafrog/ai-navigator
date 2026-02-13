import type { SiteAdapter } from "../core/types";
import { dedupeElements, normalizeText, simpleHash, sortByDomOrder } from "../core/utils";

const PRIMARY_SELECTORS = [
  "user-query",
  '[data-testid="user-query"]',
  '[data-author-role="user"]',
  '[data-message-author-role="user"]',
  'message-content[author="user"]',
  '[author="user"]'
];

const FALLBACK_SELECTORS = ['[class*="user-query"]', '[class*="userPrompt"]', '[data-node-type="user"]', "chat-turn"];

// Gemini 对话页结构变化较频繁，因此优先通过多组选择器并结合启发式策略识别。
export const geminiAdapter: SiteAdapter = {
  site: "gemini",
  match(location) {
    return location.hostname === "gemini.google.com";
  },
  findQuestionNodes(root) {
    const primaryNodes = PRIMARY_SELECTORS.flatMap((selector) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector))
    );
    const uniquePrimary = sortByDomOrder(dedupeElements(primaryNodes));
    if (uniquePrimary.length > 0) {
      return uniquePrimary;
    }

    // 当标准角色属性缺失时，用容器节点结合内容特征进行回退识别。
    const fallbackCandidates = FALLBACK_SELECTORS.flatMap((selector) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector))
    );
    const filtered = fallbackCandidates.filter((node) => isLikelyUserNode(node));
    return sortByDomOrder(dedupeElements(filtered));
  },
  extractQuestionText(node) {
    const preferred = node.querySelector<HTMLElement>('[data-message-text], [dir="auto"], .query-text');
    const text = preferred?.innerText ?? node.innerText ?? node.textContent ?? "";
    return normalizeText(text);
  },
  stableNodeId(node, index) {
    const explicitId =
      node.getAttribute("data-message-id") ??
      node.getAttribute("data-query-id") ??
      node.getAttribute("id") ??
      node.id;
    if (explicitId) {
      return `gemini:${explicitId}`;
    }
    const preview = normalizeText(node.innerText ?? "").slice(0, 80);
    return `gemini:fallback:${index}:${simpleHash(preview)}`;
  }
};

function isLikelyUserNode(node: HTMLElement): boolean {
  const dataAuthor = (node.getAttribute("data-author-role") ?? node.getAttribute("author") ?? "").toLowerCase();
  if (dataAuthor === "user") {
    return true;
  }
  if (node.querySelector('[data-author-role="user"], [author="user"]')) {
    return true;
  }
  const className = typeof node.className === "string" ? node.className.toLowerCase() : "";
  if (className.includes("user-query") || className.includes("user-prompt")) {
    return true;
  }
  const aria = (node.getAttribute("aria-label") ?? "").toLowerCase();
  if (aria.includes("your prompt") || aria.includes("you")) {
    return true;
  }
  const text = normalizeText(node.innerText ?? "");
  return /^you[:\s]/i.test(text) && text.length > 0;
}

