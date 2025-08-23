import React, { useRef, useState, useCallback } from 'react';

type Props = React.PropsWithChildren<{
  className?: string;
  style?: React.CSSProperties;
}>;

const DragScroll: React.FC<Props> = ({ className = '', style, children }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    // Only start drag if content is actually scrollable horizontally
    if (el.scrollWidth <= el.clientWidth) return;

    setGrabbing(true);
    const startX = e.pageX - el.offsetLeft;
    const startScrollLeft = el.scrollLeft;

    const onMove = (ev: MouseEvent) => {
      const x = ev.pageX - el.offsetLeft;
      const walk = x - startX;
      el.scrollLeft = startScrollLeft - walk;
    };
    const onUp = () => {
      setGrabbing(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    // Prevent text selection
    e.preventDefault();
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;

    setGrabbing(true);
    const startX = e.touches[0].pageX - el.offsetLeft;
    const startScrollLeft = el.scrollLeft;

    const onMove = (ev: TouchEvent) => {
      const x = (ev.touches[0]?.pageX ?? 0) - el.offsetLeft;
      const walk = x - startX;
      el.scrollLeft = startScrollLeft - walk;
    };
    const onEnd = () => {
      setGrabbing(false);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };

    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
  }, []);

  return (
    <div
      ref={ref}
      className={`overflow-x-auto ${grabbing ? 'cursor-grabbing' : 'cursor-grab'} ${className}`}
      style={style}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
    >
      {children}
    </div>
  );
};

export default DragScroll;
