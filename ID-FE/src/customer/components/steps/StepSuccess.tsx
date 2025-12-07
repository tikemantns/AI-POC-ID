import React from 'react';
import { Check, Home, Calendar, Clock, MapPin, Phone, Mail, FileText, Star, ArrowRight, ClipboardList } from 'lucide-react';
import type { Quote } from '../../../shared/types/customer.types';

interface StepSuccessProps {
    quote: Quote;
    onReset: () => void;
    onViewBookings?: () => void;
}

const StepSuccess: React.FC<StepSuccessProps> = ({ quote, onReset, onViewBookings }) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const totalCost = quote.breakdown?.subtotal || quote.totalCost || 0;
    const gst = quote.breakdown?.gst || totalCost * 0.18;
    const discount = gst; // GST Waiver
    const grandTotal = totalCost + gst - discount;
    const packageName = quote.packageName || 'Selected Package';

    return (
        <div className="h-full flex flex-col md:flex-row bg-slate-50 overflow-hidden">
            {/* LEFT: Success Message & Quote Summary */}
            <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col overflow-y-auto border-r border-slate-200 bg-white">
                {/* Success Animation */}
                <div className="text-center mb-8">
                    <div className="relative inline-block mb-6">
                        <div className="absolute inset-0 bg-indigo-100 rounded-full blur-xl opacity-50 animate-pulse"></div>
                        <div className="relative mx-auto w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-indigo-500/40">
                            <Check size={48} strokeWidth={4} />
                        </div>
                    </div>
                    
                    <h1 className="text-4xl font-bold text-slate-900 mb-3">Thank You!</h1>
                    <p className="text-slate-600 text-lg max-w-md mx-auto">
                        Your site visit has been booked successfully. Our design team will reach out to you shortly.
                    </p>
                </div>

                {/* Quote Summary Card */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                            <FileText size={18} className="text-indigo-600" />
                            Quote Summary
                        </h3>
                        <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
                            #{quote._id?.slice(-6) || 'QT001'}
                        </span>
                    </div>
                    
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-slate-600">Package</span>
                            <span className="font-medium text-slate-900">{packageName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-600">Rooms Selected</span>
                            <span className="font-medium text-slate-900">
                                {quote.breakdown?.roomsBreakdown?.length || 0} rooms
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-600">Base Cost</span>
                            <span className="font-medium text-slate-900">{formatCurrency(totalCost)}</span>
                        </div>
                        <div className="flex justify-between text-green-600">
                            <span>GST Waiver Applied</span>
                            <span className="font-medium">- {formatCurrency(discount)}</span>
                        </div>
                        <div className="pt-3 border-t border-indigo-200 flex justify-between">
                            <span className="font-bold text-slate-900">Final Amount</span>
                            <span className="text-xl font-bold text-indigo-600">{formatCurrency(grandTotal)}</span>
                        </div>
                    </div>
                </div>

                {/* What's Next */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                    <h4 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                        <Star size={16} className="text-amber-500" />
                        What happens next?
                    </h4>
                    <ul className="text-sm text-amber-800 space-y-2">
                        <li className="flex items-start gap-2">
                            <ArrowRight size={14} className="mt-1 flex-shrink-0" />
                            Our design expert will call you to confirm the visit
                        </li>
                        <li className="flex items-start gap-2">
                            <ArrowRight size={14} className="mt-1 flex-shrink-0" />
                            Site measurements & 3D visualization will be prepared
                        </li>
                        <li className="flex items-start gap-2">
                            <ArrowRight size={14} className="mt-1 flex-shrink-0" />
                            Final quote with material samples will be shared
                        </li>
                    </ul>
                </div>

                <div className="mt-auto pt-6 space-y-3">
                    {onViewBookings && (
                        <button
                            onClick={onViewBookings}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 font-medium rounded-xl transition-all duration-200 bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            <ClipboardList size={18} />
                            View My Enquiries
                        </button>
                    )}
                    <button
                        onClick={onReset}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 font-medium rounded-xl transition-all duration-200 border-2 border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                        <Home size={18} />
                        Start New Project
                    </button>
                </div>
            </div>

            {/* RIGHT: Booking Confirmation Details */}
            <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col bg-slate-50 overflow-y-auto">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Calendar className="text-indigo-600" />
                        Booking Confirmed
                    </h2>
                    <p className="text-slate-500 mt-2">
                        Here are your site visit details
                    </p>
                </div>

                {/* Confirmation Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-6">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                            <Check size={24} className="text-green-600" />
                        </div>
                        <div>
                            <p className="font-semibold text-slate-900">Site Visit Scheduled</p>
                            <p className="text-sm text-slate-500">Confirmation sent via SMS & Email</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                                <Calendar size={20} className="text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Date</p>
                                <p className="font-semibold text-slate-900">
                                    {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                                <Clock size={20} className="text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Time Slot</p>
                                <p className="font-semibold text-slate-900">10:00 AM - 02:00 PM</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                                <MapPin size={20} className="text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Location</p>
                                <p className="font-semibold text-slate-900">Your Registered Address</p>
                                <p className="text-sm text-slate-500">Our team will visit the site</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-6">
                    <h3 className="font-semibold text-slate-900 mb-4">Need Help?</h3>
                    <div className="space-y-3">
                        <a href="tel:+919876543210" className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                                <Phone size={18} className="text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Call us</p>
                                <p className="font-medium text-slate-900">+91 98765 43210</p>
                            </div>
                        </a>
                        <a href="mailto:support@avantspace.in" className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <Mail size={18} className="text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Email us</p>
                                <p className="font-medium text-slate-900">support@avantspace.in</p>
                            </div>
                        </a>
                    </div>
                </div>

                {/* Referral */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
                    <h3 className="font-bold text-lg mb-2">Refer & Earn!</h3>
                    <p className="text-indigo-100 text-sm mb-4">
                        Know someone who needs interior design? Refer them and get up to ₹10,000 off on your project!
                    </p>
                    <button className="w-full bg-white text-indigo-600 py-2 px-4 rounded-xl font-medium hover:bg-indigo-50 transition-colors">
                        Share Referral Code
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StepSuccess;
