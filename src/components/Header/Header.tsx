import { useState } from 'react';
import { useAuth } from '../../context/useAuth';
import styles from './Header.module.css';

function Header() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <span className={styles.logo}>
          Comments<span>App</span>
        </span>

        {user && (
          <div className={styles.nav}>
            <span className={styles.username}>{user.name || user.email}</span>
            <button
              className={styles.logoutBtn}
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
