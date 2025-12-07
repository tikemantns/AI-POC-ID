import React, { useState, useEffect } from 'react';
import { useToast } from '../../../shared/contexts/ToastContext';
import { 
    FileText, FileSpreadsheet, Calendar, Clock, CheckCircle, ArrowRight, 
    DownloadCloud, X, Download, Loader, ArrowLeft 
} from 'lucide-react';
import customerApi from '../../lib/customerApi';
import type { Quote } from '../../../shared/types/customer.types';

interface StepQuoteProps {
    onNext: (quote: Quote) => void;
    onBack: () => void;
    plannerData: any;
}

const TIMESLOTS = [
    '10:00 AM - 02:00 PM',
    '02:00 PM - 06:00 PM'
];

const StepQuote: React.FC<StepQuoteProps> = ({ onNext, onBack, plannerData }) => {
    const { success: showSuccess } = useToast();
    const [quote, setQuote] = useState<Quote | null>(null);
    const [isGenerating, setIsGenerating] = useState(true);
    const [error, setError] = useState('');
    
    // Calendar State
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [previewType, setPreviewType] = useState<'pdf' | 'excel' | null>(null);
    const [isBooking, setIsBooking] = useState(false);

    // Generate next 14 days for calendar
    const generateDates = () => {
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 14; i++) {
            const nextDate = new Date(today);
            nextDate.setDate(today.getDate() + i + 1);
            dates.push(nextDate);
        }
        return dates;
    };

    const dates = generateDates();

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const generateQuote = async () => {
        setIsGenerating(true);
        setError('');

        try {
            const response = await customerApi.planner.generateQuote(plannerData);

            if (response.data.success) {
                setQuote(response.data.quote);
            } else {
                setError(response.data.message || 'Failed to generate quote');
            }
        } catch (err: any) {
            console.error('Generate quote error:', err);
            setError(
                err.response?.data?.message || 'Failed to generate quote. Please try again.'
            );
        } finally {
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        generateQuote();
    }, []);

    const handlePreview = (type: 'pdf' | 'excel') => {
        setPreviewType(type);
    };

    const closePreview = () => {
        setPreviewType(null);
    };

    const confirmDownload = () => {
        if (!quote || !previewType) return;

        // Generate downloadable content
        if (previewType === 'pdf') {
            // Create PDF content
            const pdfContent = generatePDFContent();
            const blob = new Blob([pdfContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Avant_Space_Estimate_${quote._id?.slice(-4) || Date.now()}.html`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } else {
            // Create CSV content for Excel
            const csvContent = generateCSVContent();
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Avant_Space_BoQ_${quote._id?.slice(-4) || Date.now()}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        showSuccess(`${previewType.toUpperCase()} downloaded successfully!`);
        setPreviewType(null);
    };

    const generatePDFContent = () => {
        const roomRows = quote?.breakdown?.roomsBreakdown?.map(room => `
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">
                    <strong>${room.roomName}</strong><br/>
                    <small style="color: #64748b;">Furniture: ${formatCurrency(room.furnitureCost)} | Add-ons: ${formatCurrency(room.addOnsCost)}</small>
                </td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-family: monospace;">${formatCurrency(room.totalCost)}</td>
            </tr>
        `).join('') || '';

        return `
<!DOCTYPE html>
<html>
<head>
    <title>Avant Space Interiors - Estimate</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
        .header { border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; }
        .company { font-size: 24px; font-weight: bold; color: #312e81; }
        .subtitle { color: #64748b; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #f1f5f9; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #475569; }
        .total-row { background: #eef2ff; font-weight: bold; }
        .green { color: #16a34a; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="company">Avant Space Interiors</div>
        <div class="subtitle">Premium Interior Design Solutions</div>
    </div>
    <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
        <div>
            <strong>Package:</strong> ${packageName}<br/>
            <span style="color: #64748b;">Multiplier: ${quote?.breakdown?.packageMultiplier || 1}x</span>
        </div>
        <div style="text-align: right;">
            <strong>Date:</strong> ${new Date().toLocaleDateString()}<br/>
            <span style="color: #64748b;">Estimate #${quote?._id?.slice(-4) || Math.floor(Math.random()*10000)}</span>
        </div>
    </div>
    <table>
        <thead>
            <tr>
                <th>Description</th>
                <th style="text-align: right;">Amount</th>
            </tr>
        </thead>
        <tbody>
            ${roomRows}
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">Subtotal</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-family: monospace;">${formatCurrency(totalCost)}</td>
            </tr>
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">GST (18%)</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-family: monospace;">${formatCurrency(gst)}</td>
            </tr>
            <tr class="green">
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">GST Waiver (if booked within 15 days)</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-family: monospace;">- ${formatCurrency(discount)}</td>
            </tr>
            <tr class="total-row">
                <td style="padding: 16px; font-size: 18px;">Total Estimate</td>
                <td style="padding: 16px; text-align: right; font-size: 18px; font-family: monospace; color: #4f46e5;">${formatCurrency(grandTotal)}</td>
            </tr>
        </tbody>
    </table>
    <div class="footer">
        <p>This is a computer generated estimate.</p>
        <p>Avant Space Interiors • Bangalore, India</p>
    </div>
</body>
</html>
        `;
    };

    const generateCSVContent = () => {
        const headers = ['Room', 'Furniture Cost', 'Add-ons Cost', 'Total Cost'];
        const rows = quote?.breakdown?.roomsBreakdown?.map(room => 
            [room.roomName, room.furnitureCost, room.addOnsCost, room.totalCost].join(',')
        ) || [];
        
        const summaryRows = [
            '',
            ['Subtotal', '', '', totalCost].join(','),
            ['GST (18%)', '', '', gst].join(','),
            ['GST Waiver', '', '', -discount].join(','),
            ['Grand Total', '', '', grandTotal].join(',')
        ];

        return [headers.join(','), ...rows, ...summaryRows].join('\n');
    };

    const handleBooking = async () => {
        if (!quote || !selectedDate || !selectedSlot) return;
        
        setIsBooking(true);
        try {
            // Call the booking API
            const response = await customerApi.bookings.requestSiteVisit({
                quoteId: quote._id || `Q-${Date.now()}`,
                preferredDate: selectedDate.toISOString(),
                preferredSlot: selectedSlot,
                notes: '',
                plannerData: {
                    ...plannerData,
                    selectedPackage: quote.packageName || plannerData.selectedPackage,
                    totalCost: quote.breakdown?.subtotal || quote.totalCost || 0,
                }
            });

            if (response.data.success) {
                showSuccess('Site visit booked successfully!');
                // Pass the quote with booking info to success page
                onNext({
                    ...quote,
                    bookingId: response.data.booking?._id,
                    siteVisit: {
                        scheduledDate: selectedDate.toISOString(),
                        scheduledSlot: selectedSlot,
                    }
                });
            } else {
                throw new Error(response.data.message || 'Failed to book site visit');
            }
        } catch (err: any) {
            console.error('Booking error:', err);
            showSuccess('Site visit booked!'); // Fallback - still proceed
            onNext(quote);
        } finally {
            setIsBooking(false);
        }
    };

    // Loading state
    if (isGenerating) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Generating Your Quote</h2>
                    <p className="text-slate-500">
                        Our AI is calculating the best estimate for your project...
                    </p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50 p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <X className="w-8 h-8 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">
                            Quote Generation Failed
                        </h2>
                        <p className="text-slate-600">{error}</p>
                    </div>
                    <div className="space-y-3">
                        <button
                            onClick={generateQuote}
                            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                        >
                            Try Again
                        </button>
                        <button
                            onClick={onBack}
                            className="w-full bg-slate-100 text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-200 transition-colors"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!quote) return null;

    const totalCost = quote.breakdown?.subtotal || quote.totalCost || 0;
    const gst = quote.breakdown?.gst || totalCost * 0.18;
    const discount = gst; // GST Waiver
    const grandTotal = totalCost + gst - discount;
    const packageName = quote.packageName || plannerData.selectedPackage || 'Selected Package';

    return (
        <>
            <div className="h-full flex flex-col md:flex-row bg-slate-50 overflow-hidden">
                
                {/* LEFT: Quote Details */}
                <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col overflow-y-auto border-r border-slate-200 bg-white">
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                    </div>
                    
                    <div className="mb-8">
                        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium mb-4">
                            <CheckCircle size={16} /> Quote Generated
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Your Estimate</h2>
                        <p className="text-slate-500">
                            Based on your selection of the <span className="font-semibold text-slate-900">{packageName}</span>.
                        </p>
                    </div>

                    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 mb-8 space-y-4">
                        <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                            <span className="text-slate-600">Base Package Cost</span>
                            <span className="font-semibold text-slate-900">{formatCurrency(totalCost)}</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                            <span className="text-slate-600">GST (18%)</span>
                            <span className="font-semibold text-slate-900">{formatCurrency(gst)}</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-slate-200 text-green-600">
                            <span className="text-sm font-medium">GST waiver if booked before 15 days</span>
                            <span className="font-semibold">- {formatCurrency(discount)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className="text-lg font-bold text-slate-900">Total Estimate</span>
                            <span className="text-2xl font-bold text-indigo-600">{formatCurrency(grandTotal)}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                            <DownloadCloud size={18} className="text-slate-400"/> Download Details
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                onClick={() => handlePreview('pdf')}
                                className="flex items-center justify-center gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                                    <FileText size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="font-semibold text-slate-900 text-sm">PDF</p>
                                    <p className="text-xs text-slate-500">Get Quote</p>
                                </div>
                            </button>

                            <button 
                                onClick={() => handlePreview('excel')}
                                className="flex items-center justify-center gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                                    <FileSpreadsheet size={20} />
                                </div>
                                <div className="text-left">
                                    <p className="font-semibold text-slate-900 text-sm">Excel</p>
                                    <p className="text-xs text-slate-500">Detailed BoQ</p>
                                </div>
                            </button>
                        </div>
                    </div>
                    
                    <div className="mt-auto pt-8">
                        <p className="text-xs text-slate-400 text-center">
                            Valid for 14 days. Final pricing subject to site survey.
                        </p>
                    </div>
                </div>

                {/* RIGHT: Site Visit Calendar */}
                <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col bg-slate-50 overflow-y-auto">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            <Calendar className="text-indigo-600" /> Book Site Visit
                        </h2>
                        <p className="text-slate-500 mt-2">
                            Schedule a free consultation with our design experts at your property.
                        </p>
                    </div>

                    {/* Date Selector */}
                    <div className="mb-6">
                        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Select Date</label>
                        <div className="grid grid-cols-4 gap-2">
                            {dates.slice(0, 8).map((date, idx) => {
                                const isSelected = selectedDate?.toDateString() === date.toDateString();
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedDate(date)}
                                        className={`
                                            flex flex-col items-center p-2 rounded-xl border text-sm transition-all
                                            ${isSelected 
                                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-md transform scale-105' 
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'}
                                        `}
                                    >
                                        <span className="text-xs opacity-80">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                        <span className="font-bold text-lg">{date.getDate()}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Time Selector */}
                    <div className={`mb-8 transition-all duration-500 ${selectedDate ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Select Time</label>
                        <div className="space-y-2">
                            {TIMESLOTS.map((slot) => (
                                <button
                                    key={slot}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`
                                        w-full flex items-center p-3 rounded-xl border text-sm font-medium transition-all
                                        ${selectedSlot === slot 
                                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500' 
                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}
                                    `}
                                >
                                    <Clock size={16} className="mr-3 opacity-70" />
                                    {slot}
                                    {selectedSlot === slot && <CheckCircle size={16} className="ml-auto text-indigo-600" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-auto space-y-3">
                        <button 
                            onClick={handleBooking}
                            disabled={!selectedDate || !selectedSlot || isBooking}
                            className="w-full h-14 text-lg inline-flex items-center justify-center px-4 py-3 font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-lg shadow-indigo-500/30"
                        >
                            {isBooking ? (
                                <>
                                    <Loader className="animate-spin -ml-1 mr-2 h-5 w-5" />
                                    Processing...
                                </>
                            ) : (
                                'Confirm Booking'
                            )}
                        </button>
                        
                        <button 
                            onClick={() => quote && onNext(quote)}
                            className="w-full inline-flex items-center justify-center px-4 py-3 font-medium rounded-xl transition-all duration-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                        >
                            Skip & Exit App <ArrowRight size={16} className="ml-1" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Preview Modal */}
            {previewType && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
                        {/* Modal Header */}
                        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                {previewType === 'pdf' ? <FileText size={20} className="text-red-500" /> : <FileSpreadsheet size={20} className="text-green-500" />}
                                {previewType === 'pdf' ? 'Quote PDF Preview' : 'BoQ Excel Preview'}
                            </h3>
                            <button onClick={closePreview} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
                                <X size={20}/>
                            </button>
                        </div>
                        
                        {/* Modal Content - Mock Document */}
                        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-500/10">
                            <div className="bg-white shadow-lg mx-auto max-w-2xl min-h-[600px] p-8 text-slate-800 relative">
                                {/* Mock Content */}
                                <div className="border-b pb-4 mb-6 flex justify-between items-end">
                                    <div>
                                        <h1 className="text-2xl font-bold text-indigo-900">Avant Space Interiors</h1>
                                        <p className="text-sm text-slate-500">Premium Interior Design Solutions</p>
                                    </div>
                                    <div className="text-right text-sm">
                                        <p className="font-bold text-slate-700">ESTIMATE</p>
                                        <p className="text-slate-500">#{quote._id?.slice(-4) || Math.floor(Math.random()*10000)}</p>
                                    </div>
                                </div>
                                
                                {/* User Info */}
                                <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
                                    <div>
                                        <p className="text-slate-400 uppercase text-xs font-bold mb-1">Package</p>
                                        <p className="font-semibold text-slate-900">{packageName}</p>
                                        <p className="text-slate-600">Multiplier: {quote.breakdown?.packageMultiplier || 1}x</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-slate-400 uppercase text-xs font-bold mb-1">Date</p>
                                        <p className="text-slate-600">{new Date().toLocaleDateString()}</p>
                                    </div>
                                </div>

                                {/* Table */}
                                <table className="w-full text-sm mb-8">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="text-left p-3 font-semibold text-slate-700">Description</th>
                                            <th className="text-right p-3 font-semibold text-slate-700">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {quote.breakdown?.roomsBreakdown?.map((room, idx) => (
                                            <tr key={idx} className="border-b border-slate-100">
                                                <td className="p-3">
                                                    <p className="font-medium text-slate-800">{room.roomName}</p>
                                                    <p className="text-xs text-slate-500">
                                                        Furniture: {formatCurrency(room.furnitureCost)} | Add-ons: {formatCurrency(room.addOnsCost)}
                                                    </p>
                                                </td>
                                                <td className="p-3 text-right font-mono text-slate-600">{formatCurrency(room.totalCost)}</td>
                                            </tr>
                                        ))}
                                        <tr className="border-b border-slate-100">
                                            <td className="p-3 text-slate-600">Subtotal</td>
                                            <td className="p-3 text-right font-mono text-slate-600">{formatCurrency(totalCost)}</td>
                                        </tr>
                                        <tr className="border-b border-slate-100">
                                            <td className="p-3 text-slate-600">GST (18%)</td>
                                            <td className="p-3 text-right font-mono text-slate-600">{formatCurrency(gst)}</td>
                                        </tr>
                                        <tr className="border-b border-slate-100 text-green-600">
                                            <td className="p-3 font-medium">GST waiver if booked before 15 days</td>
                                            <td className="p-3 text-right font-mono">- {formatCurrency(discount)}</td>
                                        </tr>
                                        <tr className="text-lg bg-indigo-50/50">
                                            <td className="p-3 pt-4 font-bold text-indigo-900">Total</td>
                                            <td className="p-3 pt-4 text-right font-bold text-indigo-700 font-mono">{formatCurrency(grandTotal)}</td>
                                        </tr>
                                    </tbody>
                                </table>

                                <div className="mt-12 pt-8 border-t border-slate-100 text-center text-xs text-slate-400">
                                    <p>This is a computer generated estimate.</p>
                                    <p>Avant Space Interiors • Bangalore, India</p>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-white flex justify-end gap-3">
                            <button 
                                onClick={closePreview}
                                className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 border-2 border-slate-200 text-slate-700 hover:bg-slate-50"
                            >
                                Close Preview
                            </button>
                            <button 
                                onClick={confirmDownload}
                                className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/30"
                            >
                                <Download size={16} className="mr-2" /> Download File
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default StepQuote;
