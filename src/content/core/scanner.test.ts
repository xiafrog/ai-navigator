import { describe, expect, it } from "vitest";
import { buildQuestionAnchors } from "./scanner";
import type { SiteAdapter } from "./types";

const adapter: SiteAdapter = {
  site: "chatgpt",
  match: () => true,
  findQuestionNodes: () => [],
  extractQuestionText: (node) => node.textContent ?? "",
  stableNodeId: (node, index) => node.getAttribute("data-id") ?? `id-${index}`
};

describe("buildQuestionAnchors", () => {
  it("按旧到新返回并生成序号标题", () => {
    // 用固定 DOM 顺序模拟对话从旧到新。
    const first = createNode("第一条提问", "1");
    const second = createNode("第二条提问", "2");
    const third = createNode("第三条提问", "3");

    const anchors = buildQuestionAnchors([first, second, third], adapter);

    expect(anchors).toHaveLength(3);
    expect(anchors[0]?.index).toBe(1);
    expect(anchors[0]?.title).toContain("Q1");
    expect(anchors[2]?.text).toBe("第三条提问");
  });

  it("稳定 ID 重复时应自动去重", () => {
    const duplicatedA = createNode("重复提问A", "dup");
    const duplicatedB = createNode("重复提问B", "dup");

    const anchors = buildQuestionAnchors([duplicatedA, duplicatedB], adapter);
    expect(anchors).toHaveLength(1);
  });

  it("标题超长时应截断并追加省略号", () => {
    const node = createNode("abcdefghijklmnopqrstuvwxyz1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ", "long");

    const anchors = buildQuestionAnchors([node], adapter);
    expect(anchors[0]?.title.endsWith("…")).toBe(true);
  });
});

function createNode(text: string, id: string): HTMLElement {
  const node = document.createElement("div");
  node.setAttribute("data-id", id);
  node.textContent = text;
  return node;
}
