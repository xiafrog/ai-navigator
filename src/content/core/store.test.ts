import { describe, expect, it } from "vitest";
import { createAnchorStore } from "./store";
import type { QuestionAnchor } from "./types";

describe("createAnchorStore", () => {
  it("设置 anchors 时应默认激活最新一项", () => {
    const store = createAnchorStore();
    const anchors = [createAnchor("a1", 1), createAnchor("a2", 2)];

    store.setAnchors(anchors);

    expect(store.getState().activeId).toBe("a2");
  });

  it("重扫后应保留仍存在的 activeId", () => {
    const store = createAnchorStore();
    const anchors = [createAnchor("a2", 2), createAnchor("a1", 1)];
    store.setAnchors(anchors);
    store.setActiveId("a1");

    store.setAnchors([createAnchor("a3", 3), createAnchor("a1", 1)]);

    expect(store.getState().activeId).toBe("a1");
  });

  it("toggleExpanded 应切换面板展开状态", () => {
    const store = createAnchorStore({ expanded: false });

    store.toggleExpanded();
    expect(store.getState().expanded).toBe(true);

    store.toggleExpanded();
    expect(store.getState().expanded).toBe(false);
  });
});

function createAnchor(id: string, index: number): QuestionAnchor {
  // 使用最小字段集合构建测试锚点，便于验证状态逻辑。
  const node = document.createElement("div");
  return {
    id,
    index,
    title: `Q${index} 测试`,
    text: "测试",
    element: node,
    site: "chatgpt"
  };
}
