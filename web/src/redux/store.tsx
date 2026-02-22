import { configureStore } from '@reduxjs/toolkit';
import stepReducer from './slices/stepSlice';
import { persistStore, persistReducer } from 'redux-persist';
import storage from './persistStorage';

const persistConfig = {
  key: 'root',
  storage,
};

const persistedReducer = persistReducer(persistConfig, stepReducer);

export const store = configureStore({
  reducer: {
    step: persistedReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;