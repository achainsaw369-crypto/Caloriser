import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Стек открытых окон: Esc закрывает только верхнее
const stack: (() => void)[] = [];

/** Закрывает верхнее окно (кнопка «Назад» на Android). false — открытых окон нет */
export function closeTopSheet(): boolean {
  const close = stack[stack.length - 1];
  close?.();
  return !!close;
}

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** Неподвижная панель под заголовком (например, строка поиска) */
  toolbar?: ReactNode;
  /** На телефоне — на весь экран (для поиска) */
  full?: boolean;
}

/**
 * Подгоняет окно под видимую область экрана: когда открыта экранная клавиатура,
 * окно сжимается и остаётся над ней (иначе в iOS/Android поле ввода уходит под клавиатуру).
 */
function useFitVisualViewport(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const vv = window.visualViewport;
    const el = ref.current;
    if (!vv || !el) return;
    const apply = () => {
      el.style.top = `${vv.offsetTop}px`;
      el.style.height = `${vv.height}px`;
    };
    apply();
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    return () => {
      vv.removeEventListener('resize', apply);
      vv.removeEventListener('scroll', apply);
    };
  }, [ref]);
}

export function Sheet({ title, onClose, children, footer, toolbar, full }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useFitVisualViewport(overlayRef);

  useEffect(() => {
    const close = () => closeRef.current();
    stack.push(close);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stack[stack.length - 1] === close) close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      const i = stack.indexOf(close);
      if (i >= 0) stack.splice(i, 1);
    };
  }, []);

  return createPortal(
    <div
      ref={overlayRef}
      className={full ? 'overlay overlay-full' : 'overlay'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={full ? 'sheet sheet-full' : 'sheet'} role="dialog" aria-modal="true" aria-label={title}>
        <header className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </header>
        {toolbar && <div className="sheet-toolbar">{toolbar}</div>}
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
