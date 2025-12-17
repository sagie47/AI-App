import React, { createContext, useContext, ReactNode } from 'react';
import { useUser } from '@clerk/clerk-react';

interface UserContextType {
  user: ReturnType<typeof useUser>['user'];
  isLoaded: ReturnType<typeof useUser>['isLoaded'];
  isSignedIn: ReturnType<typeof useUser>['isSignedIn'];
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const { user, isLoaded, isSignedIn } = useUser();

  return (
    <UserContext.Provider value={{ user, isLoaded, isSignedIn }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserContext must be used within a UserProvider');
  }
  return context;
};
