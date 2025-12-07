import React, { useState } from 'react';
import { User, MapPin, Phone, ArrowRight, Sparkles, Star, Mail } from 'lucide-react';
import { Input } from '../../../shared/components/ui/Input';
import { Button } from '../../../shared/components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import customerApi from '../../lib/customerApi';

interface StepDetailsProps {
    onNext: () => void;
    onBack: () => void;
}

const StepDetails: React.FC<StepDetailsProps> = ({ onNext, onBack }) => {
    const { user, refreshUser } = useAuth();
    const [formData, setFormData] = useState({
        fullName: user?.name || '',
        email: user?.email || '',
        residence: '',
        alternatePhone: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required';

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Invalid email address';
        }

        if (!formData.residence.trim())
            newErrors.residence = 'Current Residence is required';
        // Basic check for alt phone if provided (optional but good to validate format if present)
        if (
            formData.alternatePhone &&
            formData.alternatePhone.replace(/\D/g, '').length < 10
        ) {
            newErrors.alternatePhone = 'Enter a valid phone number';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);

        try {
            await customerApi.auth.updateProfile(formData);
            await refreshUser();
            onNext();
        } catch (err) {
            console.error('Update profile error:', err);
            setErrors({ ...errors, general: 'Failed to update profile. Please try again.' });
        } finally {
            setIsLoading(false);
        }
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
                        Design Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-200 to-orange-100">
                            Dream Home
                        </span>{' '}
                        with AI
                    </h1>
                    <p className="text-blue-100 text-lg max-w-md leading-relaxed">
                        Get personalized floor plans, real-time cost estimates, and premium
                        packages in minutes.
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
                            "I saved over ₹30,000 on my renovation using this tool. The AI
                            suggestions were spot on and the cost breakdown was incredibly
                            detailed."
                        </p>
                        <div className="flex items-center gap-3">
                            <img
                                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
                                alt="User"
                                className="w-10 h-10 rounded-full border-2 border-orange-400/50"
                            />
                            <div>
                                <p className="text-sm font-semibold text-white">Priya K</p>
                                <p className="text-xs text-blue-200">Homeowner, Mumbai</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: Details Form */}
            <div className="w-full md:w-2/5 bg-white flex flex-col justify-center p-8 md:p-12 lg:p-16 relative">
                <div className="max-w-sm mx-auto w-full animate-in slide-in-from-right-8 duration-700">
                    <div className="space-y-2 mb-8">
                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 rotate-3 shadow-sm">
                            <User size={28} />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                            Complete Profile
                        </h2>
                        <p className="text-slate-500">Tell us a bit about yourself to get started.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="John Doe"
                            value={formData.fullName}
                            onChange={(e) =>
                                setFormData({ ...formData, fullName: e.target.value })
                            }
                            error={errors.fullName}
                            icon={<User size={18} />}
                            autoFocus
                        />

                        <Input
                            label="Email Address"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) =>
                                setFormData({ ...formData, email: e.target.value })
                            }
                            error={errors.email}
                            icon={<Mail size={18} />}
                        />

                        <Input
                            label="Current Residence"
                            type="text"
                            placeholder="123 Main St, City, Country"
                            value={formData.residence}
                            onChange={(e) =>
                                setFormData({ ...formData, residence: e.target.value })
                            }
                            error={errors.residence}
                            icon={<MapPin size={18} />}
                        />

                        <Input
                            label="Alternate Phone Number"
                            type="tel"
                            placeholder="Backup contact (Optional)"
                            value={formData.alternatePhone}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    alternatePhone: e.target.value.replace(/[^\d\s+-]/g, ''),
                                })
                            }
                            error={errors.alternatePhone}
                            icon={<Phone size={18} />}
                        />

                        <div className="pt-2">
                            <Button
                                type="submit"
                                fullWidth
                                isLoading={isLoading}
                                variant="primary"
                                className="h-12 text-base shadow-indigo-500/25"
                            >
                                Continue <ArrowRight size={16} className="ml-2" />
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default StepDetails;
