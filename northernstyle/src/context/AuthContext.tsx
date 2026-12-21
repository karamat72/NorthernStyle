import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest, setApiToken } from '../services/api';
import type { Address, User } from '../types/store';

interface BootstrapStatus {
  adminClaimed: boolean;
  passcodeConfigured: boolean;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  bootstrapStatus: BootstrapStatus;
  loadingBootstrap: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; phone: string; password: string }) => Promise<User>;
  bootstrapAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    passcode?: string;
  }) => Promise<User>;
  logout: () => void;
  updateProfile: (payload: { name: string; phone: string }) => Promise<void>;
  addAddress: (payload: Omit<Address, 'id'>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  refreshBootstrapStatus: () => Promise<void>;
  setUserDirect: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [bootstrapStatus, setBootstrapStatus] = useState<BootstrapStatus>({
    adminClaimed: true,
    passcodeConfigured: false,
  });
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);

  const refreshBootstrapStatus = useCallback(async () => {
    try {
      const data = await apiRequest<BootstrapStatus>('/api/auth/bootstrap-status');
      setBootstrapStatus(data);
    } catch {
      // Keep safe default
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    void refreshBootstrapStatus();
  }, [refreshBootstrapStatus]);

  const applySession = useCallback((nextToken: string, nextUser: User) => {
    setApiToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      applySession(res.token, res.user);
      return res.user;
    },
    [applySession],
  );

  const register = useCallback(
    async (payload: { name: string; email: string; phone: string; password: string }) => {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      applySession(res.token, res.user);
      return res.user;
    },
    [applySession],
  );

  const bootstrapAdmin = useCallback(
    async (payload: { name: string; email: string; password: string; passcode?: string }) => {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      applySession(res.token, res.user);
      await refreshBootstrapStatus();
      return res.user;
    },
    [applySession, refreshBootstrapStatus],
  );

  const logout = useCallback(() => {
    setApiToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload: { name: string; phone: string }) => {
    const res = await apiRequest<{ user: User }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setUser(res.user);
  }, []);

  const addAddress = useCallback(async (payload: Omit<Address, 'id'>) => {
    const res = await apiRequest<{ user: User }>('/api/auth/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setUser(res.user);
  }, []);

  const deleteAddress = useCallback(async (id: string) => {
    const res = await apiRequest<{ user: User }>(`/api/auth/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    setUser(res.user);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        bootstrapStatus,
        loadingBootstrap,
        login,
        register,
        bootstrapAdmin,
        logout,
        updateProfile,
        addAddress,
        deleteAddress,
        refreshBootstrapStatus,
        setUserDirect: setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
