import React, { useState } from 'react';
import { Smartphone, ArrowRight, Star, Sparkles, Users, Shield } from 'lucide-react';
import { Input } from '../../../shared/components/ui/Input';
import { Button } from '../../../shared/components/ui/Button';
import customerApi from '../../lib/customerApi';

interface StepPhoneProps {
    onNext: () => void;
}

const StepPhone: React.FC<StepPhoneProps> = ({ onNext }) => {
    const [mobile, setMobile] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validate mobile number - check for 10+ digits
        if (!mobile || mobile.replace(/\D/g, '').length < 10) {
            setError('Please enter a valid mobile number');
            return;
        }

        setIsLoading(true);

        try {
            const cleanedMobile = mobile.replace(/\D/g, '');
            const response = await customerApi.auth.sendOTP(cleanedMobile);

            if (response.data.success) {
                // Store mobile in localStorage for OTP step
                localStorage.setItem('tempMobile', cleanedMobile);
                onNext();
            } else {
                setError(response.data.message || 'Failed to send OTP');
            }
        } catch (err: unknown) {
            console.error('Send OTP error:', err);
            const errorMessage = err instanceof Error 
                ? err.message 
                : (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(errorMessage || 'Failed to send OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const sanitized = e.target.value.replace(/[^\d\s+-]/g, '');
        setMobile(sanitized);
        if (error) setError('');
    };

    return (
        <div className="flex h-full w-full flex-col md:flex-row">
            
            {/* LEFT SIDE: Visuals, Offers, Testimonials */}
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

            {/* RIGHT SIDE: Login Form */}
            <div className="w-full md:w-2/5 bg-white flex flex-col justify-center p-8 md:p-12 lg:p-16 relative">
                <div className="max-w-sm mx-auto w-full animate-in slide-in-from-right-8 duration-700">
                    
                    <div className="mb-8">
                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 rotate-3 shadow-sm">
                            <Smartphone size={28} />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Get Started</h2>
                        <p className="text-slate-500">Enter your mobile number to access your personalized design dashboard.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Mobile Number"
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={mobile}
                            onChange={handleChange}
                            error={error}
                            icon={<Smartphone size={18} />}
                            autoFocus
                        />
                        
                        <Button 
                            type="submit" 
                            fullWidth 
                            isLoading={isLoading}
                            className="h-12 text-base shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all transform hover:-translate-y-0.5"
                        >
                            Send Verification Code <ArrowRight size={18} className="ml-2" />
                        </Button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 text-center">Trusted By</p>
                        <div className="flex justify-center gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                            <Users size={24} />
                            <Shield size={24} />
                            <div className="font-bold text-lg font-serif">VOGUE</div>
                            <div className="font-bold text-lg">Forbes</div>
                        </div>
                    </div>
                    
                    <p className="text-center text-xs text-slate-400 mt-8">
                        By continuing, you agree to our <a href="#" className="underline hover:text-indigo-600">Terms</a> & <a href="#" className="underline hover:text-indigo-600">Privacy Policy</a>.
                    </p>

                    {/* Admin Login Link */}
                    <div className="mt-6 text-center">
                        <a 
                            href="/admin/login" 
                            className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-indigo-600 transition-colors font-medium"
                        >
                            <Shield size={14} />
                            Admin Portal
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StepPhone;
