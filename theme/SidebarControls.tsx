import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { clampWidth, DEFAULT_WIDTH, MAX_WIDTH, MIN_WIDTH, readPreferences, STORAGE_KEY } from './sidebar-preferences.mjs';
import './sidebar-controls.css';

export function SidebarControls() {
  const [preferences, setPreferences] = useState({ width: DEFAULT_WIDTH, collapsed: false });
  const [ready, setReady] = useState(false);
  const drag = useRef<{ x: number; width: number } | null>(null);

  useEffect(() => {
    try { setPreferences(readPreferences(localStorage.getItem(STORAGE_KEY))); } catch { /* Storage may be unavailable. */ }
    setReady(true);
    return () => {
      document.documentElement.removeAttribute('data-sidebar-collapsed');
      document.documentElement.removeAttribute('data-sidebar-dragging');
      document.documentElement.style.removeProperty('--docs-sidebar-width');
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.style.setProperty('--docs-sidebar-width', `${preferences.width}px`);
    root.setAttribute('data-sidebar-collapsed', String(preferences.collapsed));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch { /* Keep the in-memory preference. */ }
  }, [preferences, ready]);

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    document.documentElement.removeAttribute('data-sidebar-dragging');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <div className="docs-sidebar-controls">
      <button
        type="button"
        className="docs-sidebar-controls__toggle"
        aria-label={preferences.collapsed ? '展开左侧目录' : '收起左侧目录'}
        aria-expanded={!preferences.collapsed}
        title={preferences.collapsed ? '展开左侧目录' : '收起左侧目录'}
        onClick={() => setPreferences((value) => ({ ...value, collapsed: !value.collapsed }))}
      >
        <span aria-hidden="true">{preferences.collapsed ? '›' : '‹'}</span>
      </button>
      {!preferences.collapsed && <div
        className="docs-sidebar-controls__resize"
        role="separator"
        tabIndex={0}
        aria-label="调整左侧目录宽度"
        aria-orientation="vertical"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={preferences.width}
        title="拖动调整目录宽度，双击恢复默认宽度"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          drag.current = { x: event.clientX, width: preferences.width };
          event.currentTarget.setPointerCapture(event.pointerId);
          document.documentElement.setAttribute('data-sidebar-dragging', 'true');
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const width = clampWidth(drag.current.width + event.clientX - drag.current.x);
          setPreferences((value) => ({ ...value, width }));
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={() => {
          drag.current = null;
          document.documentElement.removeAttribute('data-sidebar-dragging');
        }}
        onDoubleClick={() => setPreferences((value) => ({ ...value, width: DEFAULT_WIDTH }))}
        onKeyDown={(event) => {
          let width = preferences.width;
          if (event.key === 'ArrowLeft') width -= 20;
          else if (event.key === 'ArrowRight') width += 20;
          else if (event.key === 'Home') width = MIN_WIDTH;
          else if (event.key === 'End') width = MAX_WIDTH;
          else return;
          event.preventDefault();
          setPreferences((value) => ({ ...value, width: clampWidth(width) }));
        }}
      />}
    </div>
  );
}
