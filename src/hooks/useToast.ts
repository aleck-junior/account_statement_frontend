import { toast } from 'react-hot-toast';

export const useToast = () => {
  const notify = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    switch (type) {
      case 'success':
        toast.success(message);
        break;
      case 'error':
        toast.error(message);
        break;
      case 'warning':
        toast(message, {
          icon: '⚠️',
          style: {
            background: '#fbbf24',
            color: '#fff',
          },
        });
        break;
      default:
        toast(message);
    }
  };

  return { notify };
};
