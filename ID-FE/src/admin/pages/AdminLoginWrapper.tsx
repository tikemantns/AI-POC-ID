import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { AdminLogin } from './AdminLogin';
import { useToast } from '../../shared/contexts/ToastContext';
import adminApi from '../lib/adminApi';

const AdminLoginWrapper: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAdminAuth();
    const { success, error: showErrorToast } = useToast();
    const [mobile, setMobile] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState<'MOBILE' | 'OTP'>('MOBILE');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            await adminApi.auth.login(mobile);
            setStep('OTP');
            success('OTP sent successfully! Check backend logs for the OTP code.');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP';
            setError(errorMessage);
            showErrorToast(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            await login(mobile, otp);
            success('Admin logged in successfully! Welcome back! 🎉');
            navigate('/admin/dashboard');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Invalid OTP';
            setError(errorMessage);
            showErrorToast(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        // Clear any admin token when going back to customer app
        localStorage.removeItem('adminToken');
        window.location.href = '/';
    };

    const handleChangeNumber = () => {
        setStep('MOBILE');
        setOtp('');
    };

    return (
        <>
            <AdminLogin 
                mobile={mobile}
                setMobile={setMobile}
                otp={otp}
                setOtp={setOtp}
                step={step}
                isLoading={isLoading}
                onSendOtp={handleSendOtp}
                onVerifyOtp={handleVerifyOtp}
                onBack={handleBack}
                onChangeNumber={handleChangeNumber}
            />
            {error && (
                <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50 shadow-lg">
                    <strong className="font-bold">Error: </strong>
                    <span>{error}</span>
                    <button 
                        onClick={() => setError('')}
                        className="ml-4 text-red-700 hover:text-red-900"
                    >
                        ✕
                    </button>
                </div>
            )}
        </>
    );
};

export default AdminLoginWrapper;
