import React, { useState, useEffect } from 'react';
import { Check, Zap, Star, Award, Crown, ArrowLeft, Download, Loader } from 'lucide-react';
import customerApi from '../../lib/customerApi';
import type { Package, SelectedRoom } from '../../../shared/types/customer.types';

interface StepPackagesProps {
    selectedRooms: SelectedRoom[];
    carpetArea?: number;
    onNext: (packageId: string) => void;
    onBack: () => void;
}

// Estimated areas per room type for cost calculation
const ESTIMATED_AREAS: Record<string, number> = {
    'hall': 250,
    'dining': 150,
    'kitchen': 100,
    'bed1': 180,
    'bed2': 140,
    'balcony': 60,
    'pooja': 40,
    'portico': 80,
};

// Base rate per sq ft
const BASE_RATE = 1200;

const StepPackages: React.FC<StepPackagesProps> = ({ selectedRooms, carpetArea, onNext, onBack }) => {
    const [packages, setPackages] = useState<Package[]>([]);
    const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                const response = await customerApi.config.getPackages();
                setPackages(response.data.packages || []);
            } catch (error) {
                console.error('Failed to fetch packages:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchPackages();
    }, []);

    // Calculate total sq ft based on selected rooms or use provided carpet area
    const totalSqFt = carpetArea || selectedRooms.reduce((acc, room) => {
        const roomKey = room.roomId.toLowerCase().replace(/[^a-z0-9]/g, '');
        // Try to find matching area
        for (const [key, area] of Object.entries(ESTIMATED_AREAS)) {
            if (roomKey.includes(key) || room.roomName.toLowerCase().includes(key)) {
                return acc + area;
            }
        }
        // Default area if not found
        return acc + 150;
    }, 0);

    const finalSqFt = totalSqFt > 0 ? totalSqFt : 1000;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getPackageIcon = (packageId: string) => {
        switch (packageId) {
            case 'base':
                return <Zap className="text-slate-500" size={24} />;
            case 'mid':
                return <Star className="text-blue-500" size={24} />;
            case 'elite':
                return <Award className="text-indigo-500" size={24} />;
            case 'exquisite':
                return <Crown className="text-amber-500" size={24} />;
            default:
                return <Star className="text-slate-500" size={24} />;
        }
    };

    const getPackageColor = (packageId: string) => {
        switch (packageId) {
            case 'base':
                return 'slate';
            case 'mid':
                return 'blue';
            case 'elite':
                return 'indigo';
            case 'exquisite':
                return 'amber';
            default:
                return 'slate';
        }
    };

    const handleNext = () => {
        if (selectedPackage) {
            onNext(selectedPackage);
        }
    };

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                    <p className="text-slate-600">Loading packages...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-slate-50">
            {/* Header */}
            <div className="p-6 bg-white border-b border-slate-200 shadow-sm flex items-center gap-4">
                <button 
                    onClick={onBack} 
                    className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Choose Your Package</h2>
                    <p className="text-slate-500 mt-1">
                        Based on a total area of{' '}
                        <span className="font-semibold text-slate-800">{finalSqFt} sq ft</span>
                    </p>
                </div>
            </div>

            {/* Package Cards */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {packages.map((pkg) => {
                        const baseCost = finalSqFt * BASE_RATE * (pkg.multiplier || 1);
                        const isSelected = selectedPackage === pkg._id;
                        const color = getPackageColor(pkg._id);

                        return (
                            <div
                                key={pkg._id}
                                onClick={() => setSelectedPackage(pkg._id)}
                                className={`
                                    relative flex flex-col rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden bg-white
                                    ${isSelected
                                        ? `border-${color}-500 shadow-xl ring-4 ring-${color}-500/20 scale-[1.02] z-10`
                                        : 'border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md'
                                    }
                                `}
                                style={isSelected ? {
                                    borderColor: color === 'slate' ? '#64748b' : color === 'blue' ? '#3b82f6' : color === 'indigo' ? '#6366f1' : '#f59e0b',
                                    boxShadow: `0 20px 25px -5px ${color === 'slate' ? 'rgba(100,116,139,0.1)' : color === 'blue' ? 'rgba(59,130,246,0.2)' : color === 'indigo' ? 'rgba(99,102,241,0.2)' : 'rgba(245,158,11,0.2)'}`,
                                } : {}}
                            >
                                {pkg.isPopular && (
                                    <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wide">
                                        Most Popular
                                    </div>
                                )}

                                <div className="p-6 flex-1 flex flex-col">
                                    <div 
                                        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                                        style={{
                                            backgroundColor: color === 'slate' ? '#f1f5f9' : color === 'blue' ? '#dbeafe' : color === 'indigo' ? '#e0e7ff' : '#fef3c7'
                                        }}
                                    >
                                        {getPackageIcon(pkg._id)}
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-900">{pkg.name}</h3>
                                    <p className="text-xs text-slate-500 mt-1 mb-4 min-h-[2.5em]">
                                        {pkg.description}
                                    </p>

                                    <div className="mt-auto mb-6">
                                        <span className="text-2xl font-bold text-slate-900">
                                            {formatCurrency(baseCost)}
                                        </span>
                                        <span className="text-xs text-slate-400 block font-medium">
                                            + 18% GST applicable
                                        </span>
                                    </div>

                                    <ul className="space-y-3 mb-6">
                                        {(pkg.features || []).map((feature, idx) => (
                                            <li key={idx} className="flex items-start text-sm text-slate-600">
                                                <Check 
                                                    size={16} 
                                                    className="mr-2 mt-0.5 flex-shrink-0"
                                                    style={{
                                                        color: color === 'slate' ? '#64748b' : color === 'blue' ? '#3b82f6' : color === 'indigo' ? '#6366f1' : '#f59e0b'
                                                    }}
                                                />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div 
                                    className="p-4 border-t"
                                    style={{
                                        backgroundColor: isSelected 
                                            ? (color === 'slate' ? '#f1f5f9' : color === 'blue' ? '#dbeafe' : color === 'indigo' ? '#e0e7ff' : '#fef3c7')
                                            : '#f8fafc',
                                        borderColor: isSelected
                                            ? (color === 'slate' ? '#e2e8f0' : color === 'blue' ? '#bfdbfe' : color === 'indigo' ? '#c7d2fe' : '#fde68a')
                                            : '#f1f5f9'
                                    }}
                                >
                                    <div 
                                        className={`w-full py-2 rounded-lg font-semibold text-sm text-center transition-colors ${
                                            isSelected ? 'text-white' : 'bg-white border border-slate-300 text-slate-700'
                                        }`}
                                        style={isSelected ? {
                                            backgroundColor: color === 'slate' ? '#475569' : color === 'blue' ? '#2563eb' : color === 'indigo' ? '#4f46e5' : '#d97706'
                                        } : {}}
                                    >
                                        {isSelected ? 'Selected' : 'Select Plan'}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-white border-t border-slate-200 flex justify-end items-center gap-4">
                <div className="mr-auto hidden sm:block text-sm text-slate-500">
                    *Prices are indicative and subject to final site measurement.
                </div>
                <button
                    onClick={handleNext}
                    disabled={!selectedPackage}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-500/25"
                >
                    <Download size={16} />
                    Generate Quote
                </button>
            </div>
        </div>
    );
};

export default StepPackages;
