import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#363636',
          color: '#fff',
        },
        success: {
          duration: 3000,
          style: {
            background: '#4ade80',
            color: '#fff',
          },
        },
        error: {
          duration: 4000,
          style: {
            background: '#f87171',
            color: '#fff',
          },
        },
      }}
    />
  </StrictMode>
);
