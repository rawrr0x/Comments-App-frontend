import { useState, useEffect } from 'react';
import styles from './TextViewer.module.css';

interface TextViewerProps {
  src: string;
  onClose: () => void;
}

function TextViewer({ src, onClose }: TextViewerProps) {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(src)
      .then((res) => res.text())
      .then((text) => setContent(text))
      .finally(() => setIsLoading(false));
  }, [src]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const filename = src.split('/').pop() ?? 'file.txt';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span className={styles.filename}>{filename}</span>
          <button className={styles.close} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.body}>
          {isLoading ? (
            <span className={styles.loading}>Loading...</span>
          ) : (
            <pre className={styles.content}>{content}</pre>
          )}
        </div>
      </div>
    </div>
  );
}

export default TextViewer;
