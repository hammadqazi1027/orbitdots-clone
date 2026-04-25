import { Toaster, toast } from 'react-hot-toast';

export { toast };

export function Toast() {
  return (
    <Toaster
      position="top-right"
      gutter={8}
      toastOptions={{
        duration: 2200,
        style: {
          background: '#13131A',
          color: '#E4E4E7',
          border: '1px solid #2A2A35',
          borderRadius: '0.75rem',
          boxShadow: '0 14px 38px rgba(124,58,237,0.22)',
        },
      }}
    />
  );
}
