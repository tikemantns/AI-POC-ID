import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './customer/hooks/useAuth';
import { AdminAuthProvider } from './admin/hooks/useAdminAuth';
import { ToastProvider } from './shared/contexts/ToastContext';
import CustomerApp from './customer/pages/CustomerApp';
import AdminLoginWrapper from './admin/pages/AdminLoginWrapper';
import Dashboard from './admin/pages/Dashboard';

// Component to check if admin is logged in and redirect accordingly
const CustomerRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const adminToken = localStorage.getItem('adminToken');
    
    if (adminToken) {
        // Admin is logged in, redirect to admin dashboard
        return <Navigate to="/admin/dashboard" replace />;
    }
    
    return <>{children}</>;
};

// Component to check if customer is logged in when accessing admin login
const AdminLoginGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const customerToken = localStorage.getItem('customerToken');
    const adminToken = localStorage.getItem('adminToken');
    
    // If admin is already logged in, redirect to dashboard
    if (adminToken) {
        return <Navigate to="/admin/dashboard" replace />;
    }
    
    // If customer is logged in, they need to logout first
    if (customerToken) {
        // Clear customer session when trying to access admin
        localStorage.removeItem('customerToken');
    }
    
    return <>{children}</>;
};

const App: React.FC = () => {
    return (
        <ToastProvider>
            <Router>
                <Routes>
                    {/* Customer Routes */}
                    <Route
                        path="/*"
                        element={
                            <CustomerRouteGuard>
                                <AuthProvider>
                                    <CustomerApp />
                                </AuthProvider>
                            </CustomerRouteGuard>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin/*"
                        element={
                            <AdminAuthProvider>
                                <Routes>
                                    <Route path="login" element={
                                        <AdminLoginGuard>
                                            <AdminLoginWrapper />
                                        </AdminLoginGuard>
                                    } />
                                    <Route path="dashboard" element={<Dashboard />} />
                                    <Route path="*" element={<Navigate to="/admin/login" replace />} />
                                </Routes>
                            </AdminAuthProvider>
                        }
                    />
                </Routes>
            </Router>
        </ToastProvider>
    );
};

export default App;

