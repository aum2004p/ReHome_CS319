import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';
import { useAppStore } from './store/useAppStore';
import { getMeApi } from './api/auth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:            1000 * 60,
      gcTime:               1000 * 60 * 5,
      retry:                1,
      refetchOnWindowFocus: false,
    },
  },
});

/** Sync currentUser จาก DB ตอน app load (เพื่อ refresh role/organizationId) */
function AuthInit() {
  const { token, setAuth, clearAuth } = useAppStore();

  useEffect(() => {
    if (!token) return;
    getMeApi()
      .then((user) => setAuth(token, user))
      .catch(() => clearAuth());   // token หมดอายุ → logout
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount

  return null;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthInit />
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: 'Sarabun, sans-serif', fontSize: '14px' },
          }}
        />
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>
);
