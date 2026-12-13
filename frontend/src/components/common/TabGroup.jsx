import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export default function TabGroup({
  tabs,
  initialActiveId,
  activeId: controlledActiveId,
  onTabChange,
  className = '',
}) {
  const [internalActive, setInternalActive] = useState(
    initialActiveId ?? (tabs.length > 0 ? tabs[0].id : '')
  );

  const active = controlledActiveId !== undefined ? controlledActiveId : internalActive;

  const trackRef = useRef(null);
  const buttonRefs = useRef(new Map());
  const [clipInset, setClipInset] = useState({ ready: false, left: 0, right: 0 });

  const updateClip = useCallback(() => {
    const trackEl = trackRef.current;
    const activeBtn = buttonRefs.current.get(active);
    if (!trackEl || !activeBtn) return;

    const trackWidth = trackEl.offsetWidth;
    const btnWidth = activeBtn.offsetWidth;
    if (trackWidth <= 0 || btnWidth <= 0) {
      setClipInset((prev) => (prev.ready ? { ready: false, left: 0, right: 0 } : prev));
      return;
    }

    const left = activeBtn.offsetLeft;
    const right = Math.max(0, trackWidth - (left + btnWidth));
    setClipInset({ ready: true, left, right });
  }, [active]);

  useLayoutEffect(() => {
    updateClip();
    const trackEl = trackRef.current;
    if (!trackEl || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(() => {
      updateClip();
    });
    observer.observe(trackEl);
    return () => observer.disconnect();
  }, [updateClip, tabs]);

  const handleTabClick = (tabId) => {
    if (controlledActiveId === undefined) {
      setInternalActive(tabId);
    }
    onTabChange?.(tabId);
  };

  return (
    <div className={`no-scrollbar relative isolate z-0 max-w-full overflow-x-auto rounded-full ${className}`}>
      <div
        ref={trackRef}
        role="tablist"
        className="relative inline-flex w-max items-center gap-0.5 rounded-full bg-zinc-100/95 p-1 ring-1 ring-black/8 sm:gap-1"
      >
        {/* Base interactive tab buttons */}
        {tabs.map((tab) => {
          const isActive = tab.id === active;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                if (el) {
                  buttonRefs.current.set(tab.id, el);
                } else {
                  buttonRefs.current.delete(tab.id);
                }
              }}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => handleTabClick(tab.id)}
              className={`btn-tactile relative z-10 flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-normal whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:ring-1 focus-visible:ring-zinc-400 sm:gap-2 sm:px-4 sm:py-2 sm:text-[14.5px] ${
                !clipInset.ready && isActive
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : isActive
                    ? 'text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs font-normal tabular-nums sm:px-2 ${
                    !clipInset.ready && isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-zinc-200/90 text-zinc-700'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Emil clip-path synchronized active layer: isolated inside z-0 TabGroup */}
        {clipInset.ready && (
          <div
            aria-hidden="true"
            style={{
              clipPath: `inset(4px ${clipInset.right}px 4px ${clipInset.left}px round 9999px)`,
            }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center gap-0.5 bg-zinc-900 p-1 shadow-xs transition-[clip-path] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none sm:gap-1"
          >
            {tabs.map((tab) => (
              <span
                key={tab.id}
                className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-normal whitespace-nowrap text-white select-none sm:gap-2 sm:px-4 sm:py-2 sm:text-[14.5px]"
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-xs font-normal tabular-nums text-white sm:px-2">
                    {tab.badge}
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
