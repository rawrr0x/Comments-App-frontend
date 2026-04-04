import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/useAuth';
import { WS_NOTIFICATION_EVENT } from '../common/constants';

const WS_URL = import.meta.env.VITE_WS_URL as string;

export interface ToastMessage {
  id: number;
  text: string;
}

export function useNotifications() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  useEffect(() => {
    if (!user) return;

    const socket = io(WS_URL, {
      withCredentials: true,
    });

    socket.on(WS_NOTIFICATION_EVENT, (message: string) => {
      setMessages((prev) => [...prev, { id: Date.now(), text: message }]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const dismiss = (id: number) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return { messages, dismiss };
}
