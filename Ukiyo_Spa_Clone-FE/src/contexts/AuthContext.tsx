// src/contexts/AuthContext.tsx
import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AuthUser } from '../types';

type AuthContextType = {
    // Admin
    adminUser: AuthUser | null;
    adminLogin: (userData: AuthUser) => void;
    adminLogout: () => void;
    // Client
    clientUser: AuthUser | null;
    clientLogin: (userData: AuthUser) => void;
    clientLogout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    // State cho Admin
    const [adminUser, setAdminUser] = useState<AuthUser | null>(() => {
        const stored = localStorage.getItem('ukiyo_admin_user');
        return stored ? JSON.parse(stored) : null;
    });

    // State cho Client
    const [clientUser, setClientUser] = useState<AuthUser | null>(() => {
        const stored = localStorage.getItem('ukiyo_client_user');
        return stored ? JSON.parse(stored) : null;
    });

    const adminLogin = (userData: AuthUser) => {
        setAdminUser(userData);
        localStorage.setItem('ukiyo_admin_user', JSON.stringify(userData));
        localStorage.setItem('ukiyo_admin_token', userData.token);
    };

    const adminLogout = () => {
        setAdminUser(null);
        localStorage.removeItem('ukiyo_admin_user');
        localStorage.removeItem('ukiyo_admin_token');
    };

    const clientLogin = (userData: AuthUser) => {
        setClientUser(userData);
        localStorage.setItem('ukiyo_client_user', JSON.stringify(userData));
        localStorage.setItem('ukiyo_client_token', userData.token);
    };

    const clientLogout = () => {
        setClientUser(null);
        localStorage.removeItem('ukiyo_client_user');
        localStorage.removeItem('ukiyo_client_token');
    };

    return (
        <AuthContext.Provider value={{
            adminUser, adminLogin, adminLogout,
            clientUser, clientLogin, clientLogout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) throw new Error('useAuth must be used within AuthProvider');
    return context;
}