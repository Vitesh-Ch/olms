import storage from 'redux-persist/lib/storage';

const isServer = typeof window === 'undefined';

const createNoopStorage = () => {
  return {
    getItem: (_key: string) => Promise.resolve(null),
    setItem: (_key: string, value: string) => Promise.resolve(value),
    removeItem: (_key: string) => Promise.resolve(),
  };
};

export default isServer ? createNoopStorage() : storage;
