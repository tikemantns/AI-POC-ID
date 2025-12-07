import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import adminApi from '../lib/adminApi';

interface Admin {
    _id: string;
    name: string;
    mobile: string;
    role: string;
}

interface AdminAuthContextType {
    admin: Admin | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (mobile: string, otp: string) => Promise<void>;
    logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [admin, setAdmin] = useState<Admin | null>(() => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return {
                    _id: payload.id,
                    name: payload.name || 'Admin',
                    mobile: payload.mobile,
                    role: payload.role
                };
            } catch (error) {
                console.error('Invalid token:', error);
                localStorage.removeItem('adminToken');
                return null;
            }
        }
        return null;
    });
    const [isLoading] = useState(false);

    const login = async (mobile: string, otp: string) => {
        try {
            const response = await adminApi.auth.verifyOtp(mobile, otp);
            const { token, admin: adminData } = response.data;
            
            localStorage.setItem('adminToken', token);
            setAdmin(adminData);
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        setAdmin(null);
        // Use window.location to ensure full page reload and proper route guard check
        window.location.href = '/admin/login';
    };

    return (
        <AdminAuthContext.Provider
            value={{
                admin,
                isAuthenticated: !!admin,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
};

export const useAdminAuth = () => {
    const context = useContext(AdminAuthContext);
    if (!context) {
        throw new Error('useAdminAuth must be used within AdminAuthProvider');
    }
    return context;
};
