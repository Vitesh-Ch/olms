'use client';

import NextAuthProvider from '@/components/auth/next-auth-provider';
import Loading from '@/components/ui/loading';
import { Toaster } from '@/components/ui/toaster';
import { LoadingProvider } from '@/hooks/use-loading';
import React, { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '@/redux/store';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <NextAuthProvider>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <Toaster />
          <LoadingProvider>
            <Loading />
            {children}
          </LoadingProvider>
        </PersistGate>
      </Provider>
    </NextAuthProvider>
  );
}