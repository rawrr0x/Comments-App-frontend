import { useNotifications } from '../../hooks/useNotifications';
import Toast from '../Toast/Toast';
import styles from './Toaster.module.css';

function Toaster() {
  const { messages, dismiss } = useNotifications();

  if (messages.length === 0) return null;

  return (
    <div className={styles.container}>
      {messages.map((msg) => (
        <Toast key={msg.id} message={msg} onDismiss={dismiss} />
      ))}
    </div>
  );
}

export default Toaster;
