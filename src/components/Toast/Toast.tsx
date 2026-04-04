import { useEffect } from 'react';
import type { ToastMessage } from '../../hooks/useNotifications';
import styles from './Toast.module.css';

const AUTO_DISMISS_MS = 5000;

interface ToastProps {
  message: ToastMessage;
  onDismiss: (id: number) => void;
}

function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(message.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [message.id, onDismiss]);

  return (
    <div className={styles.toast}>
      <span className={styles.text}>{message.text}</span>
      <button className={styles.close} onClick={() => onDismiss(message.id)}>
        ×
      </button>
    </div>
  );
}

export default Toast;
