import { useEffect } from 'react';
import { toast } from 'sonner';

export const NoticeToast = ({
  message,
  type = 'error',
}: {
  message?: string;
  type?: 'error' | 'warning' | 'info';
}) => {
  useEffect(() => {
    if (!message) return;
    // Defer until the Toaster has subscribed, including on first render.
    let cancelled = false;
    let id: string | number | undefined;
    queueMicrotask(() => {
      if (!cancelled) id = toast[type](message, { duration: 6500 });
    });
    return () => {
      cancelled = true;
      if (id !== undefined) toast.dismiss(id);
    };
  }, [message, type]);

  return null;
};
