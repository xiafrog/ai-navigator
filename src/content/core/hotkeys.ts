// 判断当前焦点是否处于输入上下文，避免快捷键干扰正常提问。
export function isTypingContext(activeElement: Element | null): boolean {
  if (!activeElement) {
    return false;
  }
  if (activeElement instanceof HTMLInputElement) {
    return true;
  }
  if (activeElement instanceof HTMLTextAreaElement) {
    return true;
  }
  if ((activeElement as HTMLElement).isContentEditable) {
    return true;
  }
  const contentEditable = activeElement.getAttribute("contenteditable");
  if (contentEditable === "" || contentEditable?.toLowerCase() === "true") {
    return true;
  }
  const role = activeElement.getAttribute("role");
  if (role === "textbox") {
    return true;
  }
  return false;
}

// 统一匹配 Alt + 键位快捷键，屏蔽组合键冲突。
export function matchesAltHotkey(event: KeyboardEvent, key: string): boolean {
  return (
    event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    event.key.toLowerCase() === key.toLowerCase()
  );
}
