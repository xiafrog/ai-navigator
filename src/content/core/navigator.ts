import type { QuestionAnchor } from "./types";

const FLASH_CLASS_NAME = "ai-nav-target-flash";
const FLASH_DURATION_MS = 1200;

// 负责执行页面跳转并给目标节点添加短暂高亮效果。
export function jumpToAnchor(anchor: QuestionAnchor): void {
  anchor.element.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
  flashTarget(anchor.element);
}

// 根据当前 active 项和方向选择下一条锚点。
export function pickAnchorByDirection(
  anchors: QuestionAnchor[],
  activeId: string | null,
  direction: "newer" | "older"
): QuestionAnchor | null {
  if (anchors.length === 0) {
    return null;
  }
  if (!activeId) {
    return anchors[0] ?? null;
  }
  const currentIndex = anchors.findIndex((anchor) => anchor.id === activeId);
  if (currentIndex < 0) {
    return anchors[anchors.length - 1] ?? null;
  }
  // 兼容不同排序方向：按首尾 index 推断列表是旧到新还是新到旧。
  const isAscending = anchors.length < 2 ? true : anchors[0].index <= anchors[anchors.length - 1].index;
  const offset = isAscending
    ? direction === "newer"
      ? 1
      : -1
    : direction === "newer"
      ? -1
      : 1;
  const nextIndex = currentIndex + offset;
  if (nextIndex < 0 || nextIndex >= anchors.length) {
    return null;
  }
  return anchors[nextIndex] ?? null;
}

// 将视口中心附近的提问设为当前项，提升滚动浏览时的目录同步体验。
export function findClosestAnchorInViewport(anchors: QuestionAnchor[]): QuestionAnchor | null {
  if (anchors.length === 0) {
    return null;
  }
  const viewportCenter = window.innerHeight / 2;
  let candidate: QuestionAnchor | null = null;
  let minDistance = Number.POSITIVE_INFINITY;

  for (const anchor of anchors) {
    const rect = anchor.element.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      continue;
    }
    const center = rect.top + rect.height / 2;
    const distance = Math.abs(center - viewportCenter);
    if (distance < minDistance) {
      minDistance = distance;
      candidate = anchor;
    }
  }

  return candidate;
}

function flashTarget(element: HTMLElement): void {
  element.classList.add(FLASH_CLASS_NAME);
  window.setTimeout(() => {
    element.classList.remove(FLASH_CLASS_NAME);
  }, FLASH_DURATION_MS);
}
