import type { RefObject } from 'react';
import styles from './HtmlToolbar.module.css';

interface HtmlToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
}

const TAGS = [
  { label: 'B', open: '<strong>', close: '</strong>', style: 'bold' as const },
  { label: 'I', open: '<i>', close: '</i>', style: 'italic' as const },
  { label: 'Code', open: '<code>', close: '</code>', style: 'code' as const },
];

function HtmlToolbar({ textareaRef, value, onChange }: HtmlToolbarProps) {
  const insert = (open: string, close: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.substring(start, end);
    const newValue =
      value.substring(0, start) + open + selected + close + value.substring(end);

    onChange(newValue);

    requestAnimationFrame(() => {
      el.selectionStart = start + open.length;
      el.selectionEnd = start + open.length + selected.length;
      el.focus();
    });
  };

  const insertLink = () => {
    const url = window.prompt('Enter URL:');
    if (!url) return;
    insert(`<a href="${url}">`, '</a>');
  };

  return (
    <div className={styles.toolbar}>
      {TAGS.map(({ label, open, close, style }) => (
        <button
          key={label}
          type="button"
          className={`${styles.btn} ${styles[style]}`}
          onClick={() => insert(open, close)}
        >
          {label}
        </button>
      ))}
      <button type="button" className={styles.btn} onClick={insertLink}>
        Link
      </button>
    </div>
  );
}

export default HtmlToolbar;
