import type { AnchorState, AnchorStateListener, QuestionAnchor } from "./types";

export interface AnchorStore {
  getState(): AnchorState;
  subscribe(listener: AnchorStateListener): () => void;
  setAnchors(anchors: QuestionAnchor[]): void;
  setActiveId(activeId: string | null): void;
  toggleExpanded(): void;
  setExpanded(expanded: boolean): void;
}

// 轻量状态仓，负责管理导航目录的核心状态并触发订阅更新。
export function createAnchorStore(initial?: Partial<AnchorState>): AnchorStore {
  let state: AnchorState = {
    anchors: [],
    activeId: null,
    expanded: false,
    lastScanAt: Date.now(),
    ...initial
  };
  const listeners = new Set<AnchorStateListener>();

  function emit() {
    for (const listener of listeners) {
      listener(state);
    }
  }

  return {
    getState() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(state);
      return () => {
        listeners.delete(listener);
      };
    },
    setAnchors(anchors) {
      const hasCurrentActive = state.activeId ? anchors.some((item) => item.id === state.activeId) : false;
      // 当旧 active 失效时，默认激活最新一条（列表底部）以匹配旧到新顺序。
      const nextActiveId = hasCurrentActive ? state.activeId : anchors[anchors.length - 1]?.id ?? null;
      state = {
        ...state,
        anchors,
        activeId: nextActiveId,
        lastScanAt: Date.now()
      };
      emit();
    },
    setActiveId(activeId) {
      if (state.activeId === activeId) {
        return;
      }
      state = {
        ...state,
        activeId
      };
      emit();
    },
    toggleExpanded() {
      state = {
        ...state,
        expanded: !state.expanded
      };
      emit();
    },
    setExpanded(expanded) {
      if (state.expanded === expanded) {
        return;
      }
      state = {
        ...state,
        expanded
      };
      emit();
    }
  };
}
