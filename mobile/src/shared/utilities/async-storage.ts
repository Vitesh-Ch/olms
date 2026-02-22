import * as Keychain from 'react-native-keychain';

export function useKeychain() {
  return {
    setItem,
    getItem,
    removeItem,
  };
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    const valueToSave = JSON.stringify(value);
    await Keychain.setGenericPassword(key, valueToSave, {service: key});
  } catch (error) {
    console.error('Error setting item in Keychain:', error);
  }
}

async function getItem<T>(key: string): Promise<T | null> {
  try {
    const credentials = await Keychain.getGenericPassword({service:key});
    if (credentials && credentials.username === key) {
      const parsed = JSON.parse(credentials.password) as T;
      return parsed;
    }
    return null;
  } catch (error) {
    console.error('Error getting item from Keychain:', error);
    return null;
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: key });
    // console.log(`Removed key: ${key}`);
  } catch (error) {
    console.error('Error removing item from Keychain:', error);
  }
}