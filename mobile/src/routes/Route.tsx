import React from 'react';
import { AppStack } from './AppStack';
import { useAuth } from '../composable/auth';
import { StaffStackFlow } from './StaffStack';
import { AuthStackFlow } from './AuthStack';

export const Route: React.FC = () => {
  const { role , isAuthenticated} = useAuth();
  if (!isAuthenticated) {
    return <AuthStackFlow />;
  }
  return role === 'staff' ? <StaffStackFlow /> : <AppStack />;
};
