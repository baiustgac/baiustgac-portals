import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { INITIAL_USERS } from '../data/mockData';

interface AuthContextType {
  currentUser: User | null;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  loginAsPreset: (userId: string) => void;
  loginWithEmail: (email: string, pass: string) => boolean;
  signup: (data: {
    name: string;
    email: string;
    institution: string;
    role: Role;
    country?: string;
    isInternational?: boolean;
    phone?: string;
  }) => User;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
  usersList: User[];
  setUsersList: React.Dispatch<React.SetStateAction<User[]>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usersList, setUsersList] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('baiust_mun_users');
      if (!saved) return INITIAL_USERS;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return INITIAL_USERS;
      const existingIds = new Set(parsed.map((u: User) => u.id));
      const missingDefaults = INITIAL_USERS.filter((u) => !existingIds.has(u.id));
      return [...parsed, ...missingDefaults];
    } catch {
      return INITIAL_USERS;
    }
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    const saved = localStorage.getItem('baiust_mun_current_uid');
    if (saved === 'LOGGED_OUT') return null;
    return saved || 'user-del-1';
  });

  const [activeRole, setActiveRole] = useState<Role>(() => {
    const saved = localStorage.getItem('baiust_mun_active_role');
    return (saved as Role) || 'DELEGATE';
  });

  useEffect(() => {
    localStorage.setItem('baiust_mun_users', JSON.stringify(usersList));
  }, [usersList]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem('baiust_mun_current_uid', currentUserId);
    } else {
      localStorage.setItem('baiust_mun_current_uid', 'LOGGED_OUT');
    }
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem('baiust_mun_active_role', activeRole);
  }, [activeRole]);

  const currentUser = currentUserId
    ? usersList.find((u) => u.id === currentUserId) || INITIAL_USERS.find((u) => u.id === currentUserId) || null
    : null;

  const loginAsPreset = (userId: string) => {
    const found = usersList.find((u) => u.id === userId) || INITIAL_USERS.find((u) => u.id === userId);
    if (found) {
      if (!usersList.some((u) => u.id === found!.id)) {
        setUsersList((prev) => [found!, ...prev]);
      }
      setCurrentUserId(found.id);
      if (found.roles.includes('SECRETARIAT') || found.roles.includes('ADMIN')) {
        setActiveRole('SECRETARIAT');
      } else if (found.roles.includes('EXEC_BOARD')) {
        setActiveRole('EXEC_BOARD');
      } else if (found.roles.includes('EXEC_BOARD_APPLICANT')) {
        setActiveRole('EXEC_BOARD_APPLICANT');
      } else if (found.roles.includes('HEAD')) {
        setActiveRole('HEAD');
      } else {
        setActiveRole('DELEGATE');
      }
    }
  };

  const loginWithEmail = (email: string): boolean => {
    const found = usersList.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentUserId(found.id);
      if (found.roles.includes('SECRETARIAT') || found.roles.includes('ADMIN')) setActiveRole('SECRETARIAT');
      else if (found.roles.includes('HEAD')) setActiveRole('HEAD');
      else if (found.roles.includes('EXEC_BOARD')) setActiveRole('EXEC_BOARD');
      else if (found.roles.includes('EXEC_BOARD_APPLICANT')) setActiveRole('EXEC_BOARD_APPLICANT');
      else setActiveRole('DELEGATE');
      return true;
    }
    return false;
  };

  const signup = (data: {
    name: string;
    email: string;
    institution: string;
    role: Role;
    country?: string;
    isInternational?: boolean;
    phone?: string;
  }): User => {
    const country = data.country || 'Bangladesh';
    const isInternational = data.isInternational ?? (country !== 'Bangladesh');
    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: data.name,
      email: data.email,
      roles: [data.role],
      status: 'PENDING',
      institution: data.institution,
      country,
      isInternational,
      phone: data.phone,
      createdAt: new Date().toISOString(),
    };
    setUsersList((prev) => [newUser, ...prev]);
    setCurrentUserId(newUser.id);
    setActiveRole(data.role);
    return newUser;
  };

  const logout = () => {
    setCurrentUserId(null);
    localStorage.setItem('baiust_mun_current_uid', 'LOGGED_OUT');
    setActiveRole('DELEGATE');
  };

  const updateUser = (updatedData: Partial<User>) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === currentUserId ? { ...u, ...updatedData } : u))
    );
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        setActiveRole,
        loginAsPreset,
        loginWithEmail,
        signup,
        logout,
        updateUser,
        usersList,
        setUsersList,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
