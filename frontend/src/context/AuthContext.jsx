import React, { createContext, useContext, useState } from 'react';
import { INITIAL_USERS, mockDb } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    return mockDb.getUsers()[0] || INITIAL_USERS[0];
  });

  const refreshUser = () => {
    setCurrentUser(mockDb.getUsers()[0] || INITIAL_USERS[0]);
  };

  const value = {
    currentUser: currentUser || INITIAL_USERS[0],
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
