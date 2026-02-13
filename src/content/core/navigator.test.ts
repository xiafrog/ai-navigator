import { describe, expect, it } from "vitest";
import { pickAnchorByDirection } from "./navigator";
import type { QuestionAnchor } from "./types";

describe("pickAnchorByDirection", () => {
  it("older 方向应返回列表中的下一项", () => {
    const anchors = [createAnchor("a1", 1), createAnchor("a2", 2), createAnchor("a3", 3)];
    const next = pickAnchorByDirection(anchors, "a2", "older");
    expect(next?.id).toBe("a1");
  });

  it("newer 方向在边界时应返回 null", () => {
    const anchors = [createAnchor("a1", 1), createAnchor("a2", 2)];
    const next = pickAnchorByDirection(anchors, "a2", "newer");
    expect(next).toBeNull();
  });
});

function createAnchor(id: string, index: number): QuestionAnchor {
  // 构造最小导航数据，专注验证方向计算逻辑。
  return {
    id,
    index,
    title: `Q${index}`,
    text: `text-${index}`,
    element: document.createElement("div"),
    site: "chatgpt"
  };
}
