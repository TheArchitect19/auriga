import React from 'react';
import { useAuth } from '../contexts/AuthContext';

interface AuthWrapperProps {
  children: (auth: ReturnType<typeof useAuth>) => React.ReactNode;
  fallback?: React.ReactNode;
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ children, fallback }) => {
  try {
    const auth = useAuth();
    return <>{children(auth)}</>;
  } catch (error) {
    console.warn('Auth context not available, using fallback:', error);
    return <>{fallback || null}</>;
  }
};

export default AuthWrapper;
