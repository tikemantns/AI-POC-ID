import React from 'react';
import { Shield, Lock, ArrowRight, Smartphone, Sparkles, LayoutDashboard, Users, Building, IndianRupee, CalendarCheck, BarChart3 } from 'lucide-react';
import { Input } from '../../shared/components/ui/Input';
import { Button } from '../../shared/components/ui/Button';

interface AdminLoginProps {
  mobile: string;
  setMobile: (value: string) => void;
  otp: string;
  setOtp: (value: string) => void;
  step: 'MOBILE' | 'OTP';
  isLoading: boolean;
  onSendOtp: (e: React.FormEvent) => void;
  onVerifyOtp: (e: React.FormEvent) => void;
  onBack: () => void;
  onChangeNumber: () => void;
}

// Feature card component with sketch-style design
const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all group">
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-white text-sm">{title}</h3>
        <p className="text-slate-300 text-xs mt-1 leading-relaxed">{description}</p>
      </div>
    </div>
  </div>
);

export const AdminLogin: React.FC<AdminLoginProps> = ({ 
  mobile, 
  setMobile, 
  otp, 
  setOtp, 
  step, 
  isLoading, 
  onSendOtp, 
  onVerifyOtp, 
  onBack,
  onChangeNumber
}) => {
  return (
    <div className="flex h-screen w-screen flex-col md:flex-row overflow-hidden">
      {/* Left Side - Visuals with Features */}
      <div className="hidden md:flex w-full md:w-3/5 relative bg-slate-900 overflow-hidden flex-col justify-between p-12 text-white">
        {/* Background with sketch-style overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop" 
            alt="Office" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-indigo-900/90 to-slate-900/95"></div>
          
          {/* Sketch-style decorative elements */}
          <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" strokeDasharray="2,2"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        
        {/* Header */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
               <Sparkles className="text-orange-300" size={24} />
            </div>
            <span className="font-bold text-xl tracking-wide">Avant Space Admin</span>
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-3">
            Management Portal
          </h1>
          <p className="text-slate-300 text-lg max-w-md">
            Your central hub for managing enquiries, apartments, and business operations.
          </p>
        </div>

        {/* Feature Cards Grid - Sketch Style */}
        <div className="relative z-10 mt-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
            <span className="text-xs text-slate-400 uppercase tracking-widest">Admin Capabilities</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <FeatureCard 
              icon={<LayoutDashboard size={20} />}
              title="Dashboard Analytics"
              description="Real-time insights on enquiries, revenue, and business metrics"
            />
            <FeatureCard 
              icon={<CalendarCheck size={20} />}
              title="Enquiry Management"
              description="Track and manage customer enquiries and site visits"
            />
            <FeatureCard 
              icon={<Building size={20} />}
              title="Apartment Inventory"
              description="Manage properties, floor plans, and configurations"
            />
            <FeatureCard 
              icon={<IndianRupee size={20} />}
              title="Pricing Control"
              description="Configure packages, furniture, and add-on pricing"
            />
            <FeatureCard 
              icon={<Users size={20} />}
              title="Admin Management"
              description="Add and manage admin users and permissions"
            />
            <FeatureCard 
              icon={<BarChart3 size={20} />}
              title="Reports & Insights"
              description="Generate reports and track business performance"
            />
          </div>
        </div>

        {/* Bottom Decorative Element */}
        <div className="relative z-10 mt-8">
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <span>System Online</span>
            </div>
            <div className="h-4 w-px bg-slate-600"></div>
            <span>Secure Access</span>
            <div className="h-4 w-px bg-slate-600"></div>
            <span>v2.0</span>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full md:w-2/5 bg-white flex flex-col justify-center p-8 relative">
        <button onClick={onBack} className="absolute top-4 right-4 text-xs text-slate-400 hover:text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 hover:border-slate-300 transition-colors">
          Back to Customer App
        </button>

        <div className="max-w-sm mx-auto w-full">
          <div className="mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center text-slate-700 mb-4 shadow-sm">
              <Shield size={28} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Admin Login</h2>
            <p className="text-sm text-slate-500 mt-1">Secure access for authorized personnel only.</p>
          </div>

          {step === 'MOBILE' ? (
            <form onSubmit={onSendOtp} className="space-y-6">
              <Input
                label="Registered Mobile Number"
                placeholder="9999999999"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                icon={<Smartphone size={18} />}
                autoFocus
                required
              />
              <Button type="submit" fullWidth isLoading={isLoading} variant="secondary">
                Send OTP <ArrowRight size={16} className="ml-2" />
              </Button>
              <p className="text-xs text-center text-slate-400">
                Test admin: 6666666666 (OTP: 123456)
              </p>
            </form>
          ) : (
            <form onSubmit={onVerifyOtp} className="space-y-6 animate-in slide-in-from-right-4">
              <Input
                label={`Enter OTP sent to ${mobile}`}
                placeholder="123456"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                icon={<Lock size={18} />}
                autoFocus
                required
                maxLength={6}
              />
              <Button type="submit" fullWidth isLoading={isLoading} variant="secondary">
                Verify & Login <Shield size={16} className="ml-2" />
              </Button>
              <button 
                type="button" 
                onClick={onChangeNumber}
                className="text-xs text-center w-full text-slate-500 hover:text-slate-700 mt-4"
              >
                Change Mobile Number
              </button>
            </form>
          )}

          {/* Mobile Feature List - For smaller screens */}
          <div className="md:hidden mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Admin Features</h3>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <LayoutDashboard size={14} className="text-indigo-500" />
                <span>Dashboard Analytics</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarCheck size={14} className="text-indigo-500" />
                <span>Enquiry Management</span>
              </div>
              <div className="flex items-center gap-2">
                <Building size={14} className="text-indigo-500" />
                <span>Apartment Inventory</span>
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee size={14} className="text-indigo-500" />
                <span>Pricing Configuration</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
