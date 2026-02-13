// 文本归一化，减少空白差异对去重和展示的影响。
export function normalizeText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

// 生成固定长度标题摘要，用于目录项展示。
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}…`;
}

// 将文本构造成轻量哈希，作为兜底稳定 ID 的组成部分。
export function simpleHash(input: string): string {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

// 根据文档流顺序排序节点，确保序号与真实对话顺序一致。
export function sortByDomOrder(nodes: HTMLElement[]): HTMLElement[] {
  return [...nodes].sort((left, right) => {
    if (left === right) {
      return 0;
    }
    const position = left.compareDocumentPosition(right);
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
      return -1;
    }
    if (position & Node.DOCUMENT_POSITION_PRECEDING) {
      return 1;
    }
    return 0;
  });
}

// 去重节点，避免多选择器命中同一 DOM 元素。
export function dedupeElements(nodes: HTMLElement[]): HTMLElement[] {
  const seen = new Set<HTMLElement>();
  const result: HTMLElement[] = [];

  for (const node of nodes) {
    if (seen.has(node)) {
      continue;
    }
    seen.add(node);
    result.push(node);
  }
  return result;
}

