"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

export const ADMIN_PANEL_DRAG_STORAGE_PREFIX = "dingry-admin-panel-drag:";

type DragPoint = { x: number; y: number };

function readStoredDrag(dragKey: string): DragPoint | null {
  try {
    const raw =
      sessionStorage.getItem(`${ADMIN_PANEL_DRAG_STORAGE_PREFIX}${dragKey}`) ??
      sessionStorage.getItem(`dingry-admin-tune-drag:${dragKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { x?: number; y?: number };
    if (typeof parsed.x === "number" && typeof parsed.y === "number") {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    undefined;
  }
  return null;
}

export function adminPanelDragBlockedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return true;
  return Boolean(
    target.closest(
      "input, button, a, label, textarea, select, [contenteditable='true'], [data-admin-no-drag]",
    ),
  );
}

type UseAdminPanelDragOptions = {
  /** Poignée dédiée (modales) ou zone du panneau hors contrôles (tune bridge). */
  surface?: "handle" | "panel";
};

export function useAdminPanelDrag(dragKey: string, options: UseAdminPanelDragOptions = {}) {
  const surface = options.surface ?? "handle";
  const [drag, setDrag] = useState<DragPoint>({ x: 0, y: 0 });
  const dragSession = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  useEffect(() => {
    const stored = readStoredDrag(dragKey);
    if (stored) setDrag(stored);
  }, [dragKey]);

  const persistDrag = useCallback(
    (next: DragPoint) => {
      try {
        sessionStorage.setItem(`${ADMIN_PANEL_DRAG_STORAGE_PREFIX}${dragKey}`, JSON.stringify(next));
      } catch {
        undefined;
      }
    },
    [dragKey],
  );

  const beginDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0) return false;
      if (surface === "panel" && adminPanelDragBlockedTarget(event.target)) return false;
      dragSession.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: drag.x,
        originY: drag.y,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
      return true;
    },
    [drag.x, drag.y, surface],
  );

  const moveDrag = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const session = dragSession.current;
    if (!session || session.pointerId !== event.pointerId) return;
    setDrag({
      x: session.originX + (event.clientX - session.startX),
      y: session.originY + (event.clientY - session.startY),
    });
  }, []);

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const session = dragSession.current;
      if (!session || session.pointerId !== event.pointerId) return;
      const next = {
        x: session.originX + (event.clientX - session.startX),
        y: session.originY + (event.clientY - session.startY),
      };
      setDrag(next);
      persistDrag(next);
      dragSession.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [persistDrag],
  );

  const pointerProps = {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      beginDrag(event);
    },
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  };

  const panelStyle: CSSProperties = {
    transform: `translate(${drag.x}px, ${drag.y}px)`,
  };

  const nudgeBy = useCallback(
    (dx: number, dy: number) => {
      setDrag((prev) => {
        const next = { x: prev.x + dx, y: prev.y + dy };
        persistDrag(next);
        return next;
      });
    },
    [persistDrag],
  );

  return { drag, panelStyle, pointerProps, nudgeBy };
}