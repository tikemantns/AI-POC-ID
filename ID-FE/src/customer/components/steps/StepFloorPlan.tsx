import React, { useState, useRef, useCallback, useEffect } from 'react';
import customerApi from '../../lib/customerApi';
import { useToast } from '../../../shared/contexts/ToastContext';
import { UploadCloud, FileText, X, Building, Map, Layers, Loader2 } from 'lucide-react';

interface Apartment {
    _id: string;
    name: string;
    towers: number;
    floors: number;
    series: number;
    configurations: string[];
}

interface StepFloorPlanProps {
    onNext: (data: { floorPlanImage: string; carpetArea: number }) => void;
    onBack: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

const StepFloorPlan: React.FC<StepFloorPlanProps> = ({ onNext, onBack }) => {
    const { success: showSuccess, error: showError } = useToast();
    const [hasPlan, setHasPlan] = useState<boolean | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [carpetArea, setCarpetArea] = useState('');
    
    // Apartments data from API
    const [apartments, setApartments] = useState<Apartment[]>([]);
    const [isLoadingApartments, setIsLoadingApartments] = useState(false);
    const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(null);
    
    const [manualDetails, setManualDetails] = useState({
        name: '',
        tower: '',
        floor: '',
        series: ''
    });
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Fetch apartments when "No, I don't" is selected
    useEffect(() => {
        if (hasPlan === false) {
            fetchApartments();
        }
    }, [hasPlan]);

    const fetchApartments = async () => {
        setIsLoadingApartments(true);
        try {
            const response = await customerApi.config.getApartments();
            const data = response.data.apartments || [];
            setApartments(data);
            if (data.length === 0) {
                showError('No apartments available. Please upload your floor plan instead.');
            }
        } catch (err) {
            console.error('Failed to fetch apartments:', err);
            showError('Failed to load apartments. Please try again.');
        } finally {
            setIsLoadingApartments(false);
        }
    };

    // When apartment is selected, update manualDetails and selectedApartment
    const handleApartmentChange = (aptId: string) => {
        const apt = apartments.find(a => a._id === aptId);
        setSelectedApartment(apt || null);
        setManualDetails({ 
            name: aptId, 
            tower: '', 
            floor: '', 
            series: '' 
        });
    };

    const validateFile = (selectedFile: File): boolean => {
        if (!ALLOWED_TYPES.includes(selectedFile.type)) {
            setError('Invalid file type. Please upload PDF, JPG, or PNG.');
            return false;
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            setError('File size exceeds 10MB limit.');
            return false;
        }
        return true;
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        if (!validateFile(selectedFile)) {
            e.target.value = '';
            return;
        }

        setIsUploading(true);
        setError('');

        try {
            const response = await customerApi.files.uploadFloorPlan(selectedFile);

            if (response.data.success) {
                setFile(selectedFile);
            } else {
                setError(response.data.message || 'Failed to upload image');
            }
        } catch (err) {
            console.error('Upload error:', err);
            // For now, just store the file locally since upload might not be implemented
            setFile(selectedFile);
        } finally {
            setIsUploading(false);
        }
    };

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile && validateFile(droppedFile)) {
            setFile(droppedFile);
            setError('');
        }
    }, []);

    const removeFile = () => {
        setFile(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (hasPlan === null) {
            setError('Please select an option.');
            return;
        }

        if (hasPlan && !file) {
            setError('Please upload your floor plan.');
            return;
        }

        if (!hasPlan) {
            if (!manualDetails.name || !manualDetails.tower || !manualDetails.floor || !manualDetails.series) {
                setError('Please complete all selection fields.');
                return;
            }
        }

        const area = parseFloat(carpetArea);
        if (isNaN(area) || area <= 0) {
            setError('Please enter a valid carpet area');
            return;
        }

        if (area < 100 || area > 10000) {
            setError('Carpet area should be between 100 and 10,000 sq ft');
            return;
        }

        // Create preview URL for the file if it exists
        const filePreviewUrl = file ? URL.createObjectURL(file) : '';

        onNext({ floorPlanImage: filePreviewUrl, carpetArea: area });
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto p-8 space-y-6">
            <button
                onClick={onBack}
                className="mb-4 text-slate-600 hover:text-slate-900 flex items-center gap-2 text-sm font-medium"
            >
                ← Back
            </button>

            <div className="space-y-2 text-center">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Upload Floor Plan</h2>
                <p className="text-slate-500 text-sm">Let's get your new home set up.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Question Section */}
                <div className="space-y-3">
                    <p className="text-sm font-medium text-slate-700 text-center">Do you have the floor plan handy?</p>
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => { setHasPlan(true); setError(''); }}
                            className={`p-4 rounded-xl border-2 text-sm font-medium transition-all
                                ${hasPlan === true 
                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                                    : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                        >
                            Yes, I have it
                        </button>
                        <button
                            type="button"
                            onClick={() => { setHasPlan(false); setError(''); }}
                            className={`p-4 rounded-xl border-2 text-sm font-medium transition-all
                                ${hasPlan === false 
                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                                    : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                        >
                            No, I don't
                        </button>
                    </div>
                </div>

                {/* Conditional Content */}
                <div className="min-h-[200px]">
                    {hasPlan === true && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-3">
                            {!file ? (
                                <label 
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    className={`
                                        flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl cursor-pointer 
                                        transition-all duration-200
                                        ${isDragging 
                                            ? 'border-indigo-500 bg-indigo-50' 
                                            : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}
                                    `}
                                >
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
                                        <UploadCloud className={`w-10 h-10 mb-3 ${isDragging ? 'text-indigo-500' : 'text-slate-400'}`} />
                                        <p className="text-sm text-slate-500 mb-1">
                                            <span className="font-semibold">{isUploading ? 'Uploading...' : 'Click to upload'}</span> or drag and drop
                                        </p>
                                        <p className="text-xs text-slate-400">PDF, JPG, or PNG (MAX. 10MB)</p>
                                    </div>
                                    <input 
                                        ref={fileInputRef}
                                        type="file" 
                                        className="hidden" 
                                        onChange={handleFileChange} 
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        disabled={isUploading}
                                    />
                                </label>
                            ) : (
                                <div className="relative flex items-center p-4 border border-indigo-200 bg-indigo-50 rounded-xl">
                                    <div className="h-10 w-10 flex-shrink-0 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mr-3">
                                        <FileText size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-slate-900 truncate">
                                            {file.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={removeFile}
                                        className="p-1 hover:bg-indigo-200 rounded-full text-slate-500 hover:text-slate-700 transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {hasPlan === false && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 grid grid-cols-2 gap-4">
                            {isLoadingApartments ? (
                                <div className="col-span-2 flex items-center justify-center py-8">
                                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mr-2" />
                                    <span className="text-slate-500">Loading apartments...</span>
                                </div>
                            ) : apartments.length === 0 ? (
                                <div className="col-span-2 text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                                    <Building className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                                    <p className="text-slate-600 font-medium">No apartments available</p>
                                    <p className="text-sm text-slate-400">Please upload your floor plan instead</p>
                                    <button
                                        type="button"
                                        onClick={() => setHasPlan(true)}
                                        className="mt-3 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                                    >
                                        Upload Floor Plan →
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="col-span-2 space-y-1">
                                        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wider">Apartment Name</label>
                                        <div className="relative">
                                            <Building className="absolute left-3 top-3 text-slate-400" size={16} />
                                            <select 
                                                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm appearance-none"
                                                value={manualDetails.name}
                                                onChange={(e) => handleApartmentChange(e.target.value)}
                                            >
                                                <option value="">Select Apartment</option>
                                                {apartments.map(apt => <option key={apt._id} value={apt._id}>{apt.name}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wider">Tower</label>
                                        <select 
                                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                            value={manualDetails.tower}
                                            onChange={(e) => setManualDetails({...manualDetails, tower: e.target.value})}
                                            disabled={!selectedApartment}
                                        >
                                            <option value="">Select</option>
                                            {selectedApartment && Array.from({ length: selectedApartment.towers }, (_, i) => (
                                                <option key={i + 1} value={`Tower ${String.fromCharCode(65 + i)}`}>
                                                    Tower {String.fromCharCode(65 + i)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wider">Floor</label>
                                        <select 
                                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                            value={manualDetails.floor}
                                            onChange={(e) => setManualDetails({...manualDetails, floor: e.target.value})}
                                            disabled={!selectedApartment}
                                        >
                                            <option value="">Select</option>
                                            {selectedApartment && Array.from({ length: selectedApartment.floors }, (_, i) => (
                                                <option key={i + 1} value={(i + 1).toString()}>{i + 1}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-span-2 space-y-1">
                                        <label className="block text-xs font-medium text-slate-700 uppercase tracking-wider">Series / Unit No</label>
                                        <div className="relative">
                                            <Map className="absolute left-3 top-3 text-slate-400" size={16} />
                                            <select 
                                                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm appearance-none"
                                                value={manualDetails.series}
                                                onChange={(e) => setManualDetails({...manualDetails, series: e.target.value})}
                                                disabled={!selectedApartment}
                                            >
                                                <option value="">Select Series</option>
                                                {selectedApartment && Array.from({ length: selectedApartment.series }, (_, i) => (
                                                    <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                                                        {String(i + 1).padStart(2, '0')}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Carpet Area Input */}
                <div className="space-y-1">
                    <label htmlFor="carpetArea" className="block text-xs font-medium text-slate-700 uppercase tracking-wider">
                        Carpet Area (sq ft) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Layers className="absolute left-3 top-3 text-slate-400" size={16} />
                        <input
                            id="carpetArea"
                            type="number"
                            value={carpetArea}
                            onChange={(e) => setCarpetArea(e.target.value)}
                            placeholder="e.g., 1200"
                            min="100"
                            max="10000"
                            step="1"
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                        />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                        Enter the total carpet area of your property
                    </p>
                </div>

                {error && (
                    <p className="text-center text-sm text-red-600 animate-pulse font-medium">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isUploading || hasPlan === null}
                    className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                    Continue
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14"></path>
                        <path d="m12 5 7 7-7 7"></path>
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default StepFloorPlan;
