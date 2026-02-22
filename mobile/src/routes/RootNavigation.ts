import { createNavigationContainerRef, ParamListBase } from '@react-navigation/native';

import { RootStackParamList } from './RootStackParam';

export const navigationRef = createNavigationContainerRef<ParamListBase>();

interface NavigationAction {
  name: keyof RootStackParamList;
  params?: object;
}

const actionQueue: NavigationAction[] = [];

export const navigate = (name: keyof RootStackParamList, params?: object): void => {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  } else {
    actionQueue.push({ name, params });
  }
};

// Function to process queued actions once the navigator is ready
export const processQueuedActions = (): void => {
  while (actionQueue.length && navigationRef.isReady()) {
    const action = actionQueue.shift();
    if (action) {
      navigationRef.navigate(action.name, action.params);
    }
  }
};
