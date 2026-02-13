import type { QuestionAnchor, SiteAdapter } from "./types";
import { normalizeText, truncateText } from "./utils";

const TITLE_MAX_LENGTH = 30;

// 将提问节点转换为目录锚点，并按“旧到新”返回（最新在最下面）。
export function buildQuestionAnchors(nodes: HTMLElement[], adapter: SiteAdapter): QuestionAnchor[] {
  const result: QuestionAnchor[] = [];
  const seenIds = new Set<string>();

  for (const node of nodes) {
    const text = normalizeText(adapter.extractQuestionText(node));
    if (!text) {
      continue;
    }
    const nextIndex = result.length + 1;
    const stableId = adapter.stableNodeId(node, nextIndex);
    if (seenIds.has(stableId)) {
      continue;
    }
    seenIds.add(stableId);
    result.push({
      id: stableId,
      index: nextIndex,
      text,
      title: `Q${nextIndex} ${truncateText(text, TITLE_MAX_LENGTH)}`,
      element: node,
      site: adapter.site
    });
  }

  // 目录默认使用旧到新排序，满足“最新在最下面”的展示诉求。
  return result.sort((left, right) => left.index - right.index);
}
