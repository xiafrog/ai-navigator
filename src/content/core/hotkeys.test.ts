import { describe, expect, it } from "vitest";
import { isTypingContext, matchesAltHotkey } from "./hotkeys";

describe("isTypingContext", () => {
  it("input 和 textarea 应识别为输入态", () => {
    const input = document.createElement("input");
    const textarea = document.createElement("textarea");
    expect(isTypingContext(input)).toBe(true);
    expect(isTypingContext(textarea)).toBe(true);
  });

  it("contenteditable 节点应识别为输入态", () => {
    const editable = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    expect(isTypingContext(editable)).toBe(true);
  });

  it("普通节点不应识别为输入态", () => {
    const normal = document.createElement("div");
    expect(isTypingContext(normal)).toBe(false);
  });
});

describe("matchesAltHotkey", () => {
  it("仅 Alt+目标键应匹配成功", () => {
    const successEvent = new KeyboardEvent("keydown", { altKey: true, key: "n" });
    const failEvent = new KeyboardEvent("keydown", { ctrlKey: true, altKey: true, key: "n" });

    expect(matchesAltHotkey(successEvent, "n")).toBe(true);
    expect(matchesAltHotkey(failEvent, "n")).toBe(false);
  });
});
