// 统一定义站点枚举，避免字符串散落在业务代码中。
export type SiteName = "chatgpt" | "gemini";

// 提问锚点实体，描述目录中的一条可跳转项目。
export interface QuestionAnchor {
  id: string;
  index: number;
  title: string;
  text: string;
  element: HTMLElement;
  site: SiteName;
}

// 站点适配器接口，用于屏蔽不同站点的 DOM 差异。
export interface SiteAdapter {
  site: SiteName;
  match(location: Location): boolean;
  findQuestionNodes(root: ParentNode): HTMLElement[];
  extractQuestionText(node: HTMLElement): string;
  stableNodeId(node: HTMLElement, index: number): string;
}

// 导航面板状态。
export interface AnchorState {
  anchors: QuestionAnchor[];
  activeId: string | null;
  expanded: boolean;
  lastScanAt: number;
}

// 状态变更订阅函数。
export type AnchorStateListener = (state: AnchorState) => void;

