import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, Edit2, RefreshCw, Sparkles, Star } from 'lucide-react';
import { Button } from '../../../shared/components/ui/Button';
import customerApi from '../../lib/customerApi';
import { useAuth } from '../../hooks/useAuth';

interface StepOtpProps {
    onNext: () => void;
    onBack: () => void;
}

const StepOtp: React.FC<StepOtpProps> = ({ onBack }) => {
    const { login } = useAuth();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const refs = useRef<(HTMLInputElement | null)[]>([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Timer state
    const [timeLeft, setTimeLeft] = useState(60);
    const [isTimerActive, setIsTimerActive] = useState(true);

    const mobile = localStorage.getItem('tempMobile') || '';

    // Focus first input on mount
    useEffect(() => {
        if (refs.current[0]) {
            refs.current[0].focus();
        }
    }, []);

    // Countdown timer logic
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isTimerActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsTimerActive(false);
        }
        return () => clearInterval(interval);
    }, [isTimerActive, timeLeft]);

    const handleResendClick = async () => {
        if (timeLeft > 0 || isLoading) return;
        
        setError('');
        setIsLoading(true);

        try {
            const response = await customerApi.auth.resendOTP(mobile);

            if (response.data.success) {
                setTimeLeft(60);
                setIsTimerActive(true);
                setOtp(['', '', '', '', '', '']);
                refs.current[0]?.focus();
            } else {
                setError(response.data.message || 'Failed to resend OTP');
            }
        } catch (err: unknown) {
            console.error('Resend OTP error:', err);
            const errorMessage = err instanceof Error 
                ? err.message 
                : (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(errorMessage || 'Failed to resend OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (index: number, value: string) => {
        if (isNaN(Number(value))) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            refs.current[index + 1]?.focus();
        }
        if (error) setError('');
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            refs.current[index - 1]?.focus();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const otpValue = otp.join('');
        if (otpValue.length !== 6) {
            setError('Please enter the complete 6-digit code');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const response = await customerApi.auth.verifyOTP(mobile, otpValue);

            if (response.data.success && response.data.token) {
                // Store token and update auth state
                await login(response.data.token);
                localStorage.removeItem('tempMobile');
                // Don't call onNext() - let CustomerApp handle navigation based on auth state
            } else {
                setError(response.data.message || 'Invalid OTP');
            }
        } catch (err: unknown) {
            console.error('Verify OTP error:', err);
            const errorMessage = err instanceof Error 
                ? err.message 
                : (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(errorMessage || 'Invalid OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (!/^\d+$/.test(pastedData)) return;

        const digits = pastedData.split('');
        const newOtp = [...otp];
        digits.forEach((digit, idx) => {
            if (idx < 6) newOtp[idx] = digit;
        });
        setOtp(newOtp);
        refs.current[Math.min(digits.length, 5)]?.focus();
    };

    return (
        <div className="flex h-full w-full flex-col md:flex-row">
            
            {/* LEFT SIDE: Visuals (Same as First Page) */}
            <div className="hidden md:flex w-full md:w-3/5 relative bg-slate-900 overflow-hidden flex-col justify-between p-12 text-white">
                {/* Background Image */}
                <img 
                    src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop" 
                    alt="Luxury Interior" 
                    className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Gradient Overlay: Blue to Orange blend */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/95 via-blue-900/80 to-orange-900/60 mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>

                {/* Content Layer */}
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-8">
                        <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                            <Sparkles className="text-orange-300" size={24} />
                        </div>
                        <span className="font-bold text-xl tracking-wide">Avant Space Interiors</span>
                    </div>

                    <div className="inline-flex items-center gap-2 bg-orange-500/90 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-semibold text-white mb-6 shadow-lg shadow-orange-500/20">
                        <Sparkles size={14} /> LIMITED OFFER: Flat 20% OFF
                    </div>

                    <h1 className="text-5xl font-bold leading-tight mb-4">
                        Design Your <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-200 to-orange-100">
                            Dream Home
                        </span> with AI
                    </h1>
                    <p className="text-blue-100 text-lg max-w-md leading-relaxed">
                        Get personalized floor plans, real-time cost estimates, and premium packages in minutes.
                    </p>
                </div>

                {/* Testimonial Card */}
                <div className="relative z-10 mt-auto">
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md shadow-2xl">
                        <div className="flex gap-1 text-orange-400 mb-3">
                            <Star size={16} fill="currentColor" />
                            <Star size={16} fill="currentColor" />
                            <Star size={16} fill="currentColor" />
                            <Star size={16} fill="currentColor" />
                            <Star size={16} fill="currentColor" />
                        </div>
                        <p className="text-sm text-slate-100 mb-4 italic">
                            "I saved over ₹30,000 on my renovation using this tool. The AI suggestions were spot on and the cost breakdown was incredibly detailed."
                        </p>
                        <div className="flex items-center gap-3">
                            <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" alt="User" className="w-10 h-10 rounded-full border-2 border-orange-400/50" />
                            <div>
                                <p className="text-sm font-semibold text-white">Priya K</p>
                                <p className="text-xs text-blue-200">Homeowner, Mumbai</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: OTP Form */}
            <div className="w-full md:w-2/5 bg-white flex flex-col justify-center p-8 md:p-12 lg:p-16 relative">
                <div className="max-w-sm mx-auto w-full animate-in slide-in-from-right-8 duration-700">
                    <div className="space-y-2 text-center mb-8">
                        <div className="mx-auto w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-4 rotate-3 shadow-sm">
                            <ShieldCheck size={28} />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Verification</h2>
                        <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                            <span>Code sent to +91 {mobile}</span>
                            <button 
                                type="button" 
                                onClick={onBack}
                                className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
                            >
                                <Edit2 size={12} className="mr-1" /> Edit
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="flex justify-center gap-2 sm:gap-3">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(el) => { refs.current[index] = el; }}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    onPaste={handlePaste}
                                    className={`
                                        w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold rounded-xl border-2 
                                        focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none transition-all
                                        ${error ? 'border-red-300 bg-red-50 text-red-900' : 'border-slate-200 bg-white text-slate-900'}
                                    `}
                                />
                            ))}
                        </div>
                        
                        {error && (
                            <p className="text-center text-sm text-red-600 animate-pulse font-medium">
                                {error}
                            </p>
                        )}

                        <Button type="submit" fullWidth isLoading={isLoading} variant="primary" className="h-12 text-base shadow-indigo-500/25">
                            Verify & Continue
                        </Button>
                    </form>

                    <div className="text-center mt-8">
                        <p className="text-sm text-slate-500 flex items-center justify-center gap-1">
                            Didn't receive the code?
                            <button 
                                type="button"
                                onClick={handleResendClick}
                                disabled={timeLeft > 0 || isLoading}
                                className={`
                                    font-semibold ml-1 inline-flex items-center
                                    ${timeLeft > 0 
                                        ? 'text-slate-400 cursor-not-allowed' 
                                        : 'text-indigo-600 hover:underline hover:text-indigo-700'}
                                `}
                            >
                                {timeLeft > 0 ? (
                                    <>Resend in {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</>
                                ) : (
                                    <>
                                        <RefreshCw size={14} className="mr-1" /> Resend
                                    </>
                                )}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepOtp;
