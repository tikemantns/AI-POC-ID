import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Edit2, Building, AlertTriangle, Search, MapPin, Layers, UploadCloud, FileText, ArrowRight, Eye, Image, X, ZoomIn, ChevronLeft, ChevronRight, Grid, List, Sparkles, Bot, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../../shared/components/ui/Button';
import { Input } from '../../shared/components/ui/Input';
import { useToast } from '../../shared/contexts/ToastContext';
import adminApi from '../lib/adminApi';

interface FloorPlan {
  _id: string;
  tower: number;
  floor: number;
  series: number;
  imageUrl: string;
  fileName: string;
  uploadedAt: string;
}

interface Apartment {
  _id: string;
  name: string;
  towers: number;
  floors: number;
  series: number;
  configurations: string[];
  floorPlans?: FloorPlan[];
  metadata?: {
    autoAdded?: boolean;
    developer?: string;
    sourceUrl?: string;
  };
}

interface AutoAddJobStatus {
  job_id: string;
  status: 'processing' | 'completed' | 'failed';
  current_step: string;
  steps_completed: string[];
  progress: number;
  error?: string;
  apartment_data?: any;
}

const CONFIG_OPTIONS = ['Studio', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK', 'Villa'];

const STEP_LABELS: Record<string, string> = {
  'initializing': 'Initializing...',
  'searching': 'Searching the web...',
  'scraping': 'Reading website content...',
  'extracting': 'Extracting apartment data...',
  'uploading': 'Processing images...',
  'finalizing': 'Preparing data...',
  'completed': 'Completed!'
};

export const ManageApartments: React.FC = () => {
  const { success: showSuccess, error: showError } = useToast();
  const [activeTab, setActiveTab] = useState<'list' | 'add' | 'upload' | 'gallery'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [formData, setFormData] = useState({
    name: '',
    towers: '1',
    floors: '10',
    series: '4',
    configurations: [] as string[],
  });

  // Upload Plan State
  const [uploadContext, setUploadContext] = useState({
    aptId: '',
    tower: '',
    floor: '',
    series: ''
  });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Gallery State
  const [galleryAptId, setGalleryAptId] = useState<string>('');
  const [galleryFloorPlans, setGalleryFloorPlans] = useState<FloorPlan[]>([]);
  const [galleryViewMode, setGalleryViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoadingGallery, setIsLoadingGallery] = useState(false);
  const [previewImage, setPreviewImage] = useState<FloorPlan | null>(null);
  const [deleteFloorPlanId, setDeleteFloorPlanId] = useState<string | null>(null);

  // Auto Add Apartment State
  const [addMode, setAddMode] = useState<'manual' | 'auto'>('auto');
  const [autoAddQuery, setAutoAddQuery] = useState('');
  const [isAutoAddRunning, setIsAutoAddRunning] = useState(false);
  const [autoAddJobId, setAutoAddJobId] = useState<string | null>(null);
  const [autoAddStatus, setAutoAddStatus] = useState<AutoAddJobStatus | null>(null);
  const [autoAddResult, setAutoAddResult] = useState<any>(null);

  useEffect(() => {
    fetchApartments();
  }, []);

  const fetchApartments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await adminApi.apartments.getAll();
      // Backend returns array directly
      setApartments(Array.isArray(response.data) ? response.data : response.data.apartments || []);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch apartments';
      setError(errorMsg);
      console.error('Failed to fetch apartments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter Logic for Autocomplete
  const filteredApartments = useMemo(() => {
    if (!searchTerm) return apartments;
    return apartments.filter(apt => 
      apt.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [apartments, searchTerm]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredApartments.length / itemsPerPage);
  const paginatedApartments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredApartments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredApartments, currentPage, itemsPerPage]);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.configurations.length === 0) return;

    try {
      setError(null);
      const payload = {
        name: formData.name,
        towers: parseInt(formData.towers),
        floors: parseInt(formData.floors),
        series: parseInt(formData.series),
        configurations: formData.configurations,
      };

      if (editingId) {
        await adminApi.apartments.update(editingId, payload);
        showSuccess('Apartment updated successfully!');
      } else {
        await adminApi.apartments.create(payload);
        showSuccess('Apartment added successfully!');
      }
      await fetchApartments();
      setFormData({ name: '', towers: '1', floors: '10', series: '4', configurations: [] });
      setEditingId(null);
      setActiveTab('list');
      setSearchTerm('');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to save apartment';
      setError(errorMsg);
      console.error('Failed to save apartment:', err);
    }
  };

  const handleEdit = (apartment: Apartment) => {
    setFormData({
      name: apartment.name,
      towers: apartment.towers.toString(),
      floors: apartment.floors.toString(),
      series: apartment.series.toString(),
      configurations: apartment.configurations,
    });
    setEditingId(apartment._id);
    setActiveTab('add');
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      await adminApi.apartments.delete(id);
      await fetchApartments();
      setIsDeleteModalOpen(null);
      showSuccess('Apartment deleted successfully!');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete apartment';
      setError(errorMsg);
      showError(errorMsg);
      console.error('Failed to delete apartment:', err);
    }
  };

  const toggleConfig = (cfg: string) => {
    setFormData((prev) => ({
      ...prev,
      configurations: prev.configurations.includes(cfg)
        ? prev.configurations.filter((c) => c !== cfg)
        : [...prev.configurations, cfg],
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleSavePlan = async () => {
    if(!uploadedFile) return;

    setIsUploading(true);
    try {
      // Convert file to base64 for storage
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target?.result as string;
        
        await adminApi.apartments.uploadFloorPlan(uploadContext.aptId, {
          tower: parseInt(uploadContext.tower),
          floor: parseInt(uploadContext.floor),
          series: parseInt(uploadContext.series),
          imageUrl: base64Image,
          fileName: uploadedFile.name
        });

        const aptName = apartments.find(a => a._id === uploadContext.aptId)?.name;
        showSuccess(`Floor plan uploaded for ${aptName}, Tower ${uploadContext.tower}, Series ${uploadContext.series}`);
        setUploadedFile(null);
        setUploadContext({ aptId: '', tower: '', floor: '', series: '' });
        
        // Refresh apartments to get updated floor plans
        await fetchApartments();
        setIsUploading(false);
      };
      reader.readAsDataURL(uploadedFile);
    } catch (err) {
      showError('Failed to upload floor plan');
      setIsUploading(false);
    }
  };

  const loadGalleryFloorPlans = async (apartmentId: string) => {
    if (!apartmentId) {
      setGalleryFloorPlans([]);
      return;
    }
    
    setIsLoadingGallery(true);
    try {
      const response = await adminApi.apartments.getFloorPlans(apartmentId);
      setGalleryFloorPlans(response.data || []);
    } catch (err) {
      showError('Failed to load floor plans');
      setGalleryFloorPlans([]);
    } finally {
      setIsLoadingGallery(false);
    }
  };

  const handleDeleteFloorPlan = async (floorPlanId: string) => {
    try {
      await adminApi.apartments.deleteFloorPlan(galleryAptId, floorPlanId);
      showSuccess('Floor plan deleted successfully');
      setDeleteFloorPlanId(null);
      loadGalleryFloorPlans(galleryAptId);
    } catch (err) {
      showError('Failed to delete floor plan');
    }
  };

  const openGallery = (aptId: string) => {
    setGalleryAptId(aptId);
    loadGalleryFloorPlans(aptId);
    setActiveTab('gallery');
  };

  // Auto Add Apartment Functions
  const startAutoAdd = async () => {
    if (!autoAddQuery.trim()) {
      showError('Please enter an apartment name or project URL to search');
      return;
    }

    setIsAutoAddRunning(true);
    setAutoAddStatus(null);
    setAutoAddResult(null);

    try {
      const response = await adminApi.apartments.autoAdd(autoAddQuery);
      
      if (!response?.data?.job_id) {
        throw new Error('Invalid response from server');
      }
      
      const jobId = response.data.job_id;
      setAutoAddJobId(jobId);
      
      // Start polling for status
      pollAutoAddStatus(jobId);
    } catch (err: any) {
      console.error('Auto-add error:', err);
      const errorMessage = err?.response?.data?.error || err?.message || 'Failed to start auto-add. Please check if the AI service is running.';
      showError(errorMessage);
      setIsAutoAddRunning(false);
    }
  };

  const pollAutoAddStatus = async (jobId: string) => {
    const poll = async () => {
      try {
        const response = await adminApi.apartments.getAutoAddStatus(jobId);
        const status = response.data;
        setAutoAddStatus(status);

        if (status.status === 'completed') {
          setAutoAddResult(status.apartment_data);
          setIsAutoAddRunning(false);
          showSuccess('Apartment data extracted successfully!');
        } else if (status.status === 'failed') {
          setIsAutoAddRunning(false);
          showError(status.error || 'Auto-add failed');
        } else {
          // Continue polling
          setTimeout(() => poll(), 2000);
        }
      } catch (err) {
        setIsAutoAddRunning(false);
        showError('Failed to get job status');
      }
    };

    poll();
  };

  const saveAutoAddResult = async () => {
    if (!autoAddJobId) return;

    try {
      await adminApi.apartments.saveAutoAddResult(autoAddJobId);
      showSuccess('Apartment saved successfully!');
      setAutoAddQuery('');
      setAutoAddJobId(null);
      setAutoAddStatus(null);
      setAutoAddResult(null);
      setAddMode('manual');
      await fetchApartments();
      setActiveTab('list');
    } catch (err: any) {
      showError(err.response?.data?.error || 'Failed to save apartment');
    }
  };

  const resetAutoAdd = () => {
    setAutoAddQuery('');
    setAutoAddJobId(null);
    setAutoAddStatus(null);
    setAutoAddResult(null);
    setIsAutoAddRunning(false);
  };

  if (isLoading) {
    return (
      <div className="h-full p-6 bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full p-6 bg-slate-50 flex flex-col min-h-0">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 text-xl font-bold">×</button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex-shrink-0 flex items-center gap-2 mb-6 border-b border-slate-200 pb-1 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('list')}
          className={`text-sm font-bold px-4 py-3 rounded-t-lg transition-colors border-b-2 flex-shrink-0 ${
            activeTab === 'list' 
            ? 'bg-indigo-50 text-indigo-700 border-indigo-600' 
            : 'text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100'
          }`}
        >
          Existing Inventory
        </button>
        <button 
          onClick={() => setActiveTab('add')}
          className={`text-sm font-bold px-4 py-3 rounded-t-lg transition-colors border-b-2 flex-shrink-0 ${
            activeTab === 'add' 
            ? 'bg-indigo-50 text-indigo-700 border-indigo-600' 
            : 'text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100'
          }`}
        >
          {editingId ? 'Edit Apartment' : 'Add New Apartment'}
        </button>
        <button 
           onClick={() => setActiveTab('upload')}
           className={`text-sm font-bold px-4 py-3 rounded-t-lg transition-colors border-b-2 flex-shrink-0 ${
             activeTab === 'upload' 
             ? 'bg-indigo-50 text-indigo-700 border-indigo-600' 
             : 'text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100'
           }`}
        >
          Upload Floor Plans
        </button>
        <button 
           onClick={() => setActiveTab('gallery')}
           className={`text-sm font-bold px-4 py-3 rounded-t-lg transition-colors border-b-2 flex-shrink-0 flex items-center gap-2 ${
             activeTab === 'gallery' 
             ? 'bg-indigo-50 text-indigo-700 border-indigo-600' 
             : 'text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100'
           }`}
        >
          <Image size={16} /> View Floor Plans
        </button>
      </div>

      {/* TAB 1: EXISTING INVENTORY */}
      {activeTab === 'list' && (
        <div className="flex-1 flex flex-col min-h-0 max-w-5xl mx-auto w-full animate-in fade-in slide-in-from-bottom-2">
           {/* Search Bar */}
           <div className="relative mb-6 flex-shrink-0">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Search size={20} />
              </div>
              <input
                type="text"
                className="block w-full rounded-xl border-slate-200 bg-white py-4 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm text-lg"
                placeholder="Search by apartment name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
           </div>

           {/* Results List */}
           <div className="flex-1 overflow-y-auto min-h-0 pb-4 pr-2">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedApartments.length > 0 ? (
                  paginatedApartments.map(apt => (
                    <div key={apt._id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group relative">
                       <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                                <Building size={20} />
                             </div>
                             <div>
                                <h3 className="font-bold text-slate-900 text-lg">{apt.name}</h3>
                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                  <MapPin size={12} /> ID: {apt._id.slice(-6)}
                                </p>
                             </div>
                          </div>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openGallery(apt._id)} className="p-2 hover:bg-indigo-50 rounded-lg text-indigo-500" title="View Floor Plans">
                               <Image size={16} />
                            </button>
                            <button onClick={() => handleEdit(apt)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500" title="Edit">
                               <Edit2 size={16} />
                            </button>
                            <button onClick={() => setIsDeleteModalOpen(apt._id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500" title="Delete">
                               <Trash2 size={16} />
                            </button>
                          </div>
                       </div>
                       
                       <div className="grid grid-cols-3 gap-2 py-3 border-t border-slate-100">
                          <div className="text-center">
                             <span className="block text-xl font-bold text-slate-800">{apt.towers}</span>
                             <span className="text-xs text-slate-500 uppercase font-medium">Towers</span>
                          </div>
                          <div className="text-center border-l border-slate-100">
                             <span className="block text-xl font-bold text-slate-800">{apt.floors}</span>
                             <span className="text-xs text-slate-500 uppercase font-medium">Floors</span>
                          </div>
                          <div className="text-center border-l border-slate-100">
                             <span className="block text-xl font-bold text-slate-800">{apt.series}</span>
                             <span className="text-xs text-slate-500 uppercase font-medium">Series</span>
                          </div>
                       </div>

                       <div className="mt-2 flex flex-wrap gap-2">
                          {apt.configurations.map(conf => (
                            <span key={conf} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md font-medium">
                              {conf}
                            </span>
                          ))}
                       </div>

                       {/* Floor Plans Count */}
                       {apt.floorPlans && apt.floorPlans.length > 0 && (
                         <div className="mt-3 pt-3 border-t border-slate-100">
                           <button 
                             onClick={() => openGallery(apt._id)}
                             className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                           >
                             <Image size={14} />
                             <span>{apt.floorPlans.length} Floor Plan{apt.floorPlans.length > 1 ? 's' : ''} Uploaded</span>
                             <Eye size={14} className="ml-auto" />
                           </button>
                         </div>
                       )}
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-12 text-slate-400">
                     <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Search size={32} className="opacity-50" />
                     </div>
                     <p className="text-lg font-medium text-slate-600">No apartments found</p>
                     <p className="text-sm">Try searching for a different name or add a new one.</p>
                     <Button variant="outline" className="mt-4" onClick={() => setActiveTab('add')}>
                        Add New Apartment
                     </Button>
                  </div>
                )}
             </div>

             {/* Pagination Controls */}
             {filteredApartments.length > 0 && totalPages > 1 && (
               <div className="flex justify-center items-center gap-2 mt-6 pb-2">
                 <button
                   onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                   disabled={currentPage === 1}
                   className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                 >
                   Previous
                 </button>
                 
                 <div className="flex gap-1">
                   {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                     <button
                       key={page}
                       onClick={() => setCurrentPage(page)}
                       className={`w-10 h-10 rounded-lg font-medium transition-all ${
                         currentPage === page
                           ? 'bg-indigo-600 text-white shadow-md'
                           : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                       }`}
                     >
                       {page}
                     </button>
                   ))}
                 </div>

                 <button
                   onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                   disabled={currentPage === totalPages}
                   className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                 >
                   Next
                 </button>
               </div>
             )}
           </div>
        </div>
      )}

      {/* TAB 2: ADD APARTMENT */}
      {activeTab === 'add' && (
        <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm max-w-3xl mx-auto w-full animate-in fade-in slide-in-from-right-4 overflow-y-auto">
            {/* Mode Toggle */}
            {!editingId && (
              <div className="flex items-center gap-2 mb-6 p-1 bg-slate-100 rounded-xl w-fit">
                <button
                  onClick={() => { setAddMode('manual'); resetAutoAdd(); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    addMode === 'manual' 
                      ? 'bg-white text-slate-900 shadow-sm' 
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Plus size={16} /> Manual Entry
                </button>
                <button
                  onClick={() => { setAddMode('auto'); setEditingId(null); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    addMode === 'auto' 
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm' 
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Sparkles size={16} /> AI Auto-Add
                </button>
              </div>
            )}

            {/* Manual Mode - Original Form */}
            {(addMode === 'manual' || editingId) && (
              <>
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-xl">
                   <Plus className="text-indigo-600 bg-indigo-50 p-1 rounded-md" size={28} /> {editingId ? 'Edit Apartment' : 'Add New Apartment'}
                </h3>
                <form onSubmit={handleSave} className="space-y-6">
                   <Input 
                      label="Apartment Name" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                      placeholder="e.g. Prestige Waterford" 
                      autoFocus
                   />
                   
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Number of Towers</label>
                        <div className="relative">
                          <select 
                            className="w-full p-3 pl-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                            value={formData.towers}
                            onChange={e => setFormData({...formData, towers: e.target.value})}
                          >
                             {Array.from({length: 20}, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                          <Layers className="absolute right-4 top-3.5 text-slate-400 pointer-events-none" size={16} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Number of Floors</label>
                        <div className="relative">
                          <select 
                             className="w-full p-3 pl-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                             value={formData.floors}
                             onChange={e => setFormData({...formData, floors: e.target.value})}
                          >
                             {Array.from({length: 50}, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                          <Layers className="absolute right-4 top-3.5 text-slate-400 pointer-events-none" size={16} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Series per Floor</label>
                        <div className="relative">
                          <select 
                             className="w-full p-3 pl-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                             value={formData.series}
                             onChange={e => setFormData({...formData, series: e.target.value})}
                          >
                             {Array.from({length: 12}, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                          <Layers className="absolute right-4 top-3.5 text-slate-400 pointer-events-none" size={16} />
                        </div>
                      </div>
                   </div>

                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-3">Available Configurations</label>
                      <div className="flex flex-wrap gap-3">
                         {CONFIG_OPTIONS.map(opt => (
                           <button
                             key={opt}
                             type="button"
                             onClick={() => toggleConfig(opt)}
                             className={`px-4 py-2 text-sm font-medium rounded-full border transition-all ${
                               formData.configurations.includes(opt) 
                               ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-500/20' 
                               : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                             }`}
                           >
                             {opt}
                           </button>
                         ))}
                      </div>
                   </div>

                   <div className="pt-4 flex justify-end gap-3">
                      <Button type="button" variant="outline" onClick={() => { setActiveTab('list'); setEditingId(null); setFormData({ name: '', towers: '1', floors: '10', series: '4', configurations: [] }); }}>Cancel</Button>
                      <Button type="submit" className="w-40">
                         <Plus size={16} className="mr-2" /> {editingId ? 'Update' : 'Add'} Project
                      </Button>
                   </div>
                </form>
              </>
            )}

            {/* Auto Mode - AI Powered */}
            {addMode === 'auto' && !editingId && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
                    <Bot className="text-white" size={32} />
                  </div>
                  <h3 className="font-bold text-slate-800 text-xl mb-2">AI-Powered Auto-Add</h3>
                  <p className="text-slate-500 text-sm max-w-md mx-auto">
                    Enter an apartment name to search OR paste a direct URL. Our AI will extract details and add it to your inventory automatically.
                  </p>
                </div>

                {/* Search Input */}
                {!isAutoAddRunning && !autoAddResult && (
                  <div className="space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        className="w-full p-4 pl-12 pr-4 rounded-xl border-2 border-indigo-200 bg-indigo-50/50 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-0 outline-none text-lg"
                        placeholder="e.g. Prestige Lakeside Habitat Bangalore or paste URL"
                        value={autoAddQuery}
                        onChange={(e) => setAutoAddQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && startAutoAdd()}
                      />
                      <Search className="absolute left-4 top-4.5 text-indigo-400" size={20} />
                    </div>

                    <Button 
                      onClick={startAutoAdd} 
                      fullWidth 
                      className="h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                      disabled={!autoAddQuery.trim()}
                    >
                      <Sparkles size={18} className="mr-2" />
                      Start AI Search
                    </Button>

                    <p className="text-xs text-center text-slate-400">
                      Tip: Paste a direct URL for best results (e.g. https://www.sobhabangalore.in/project-name)
                    </p>
                  </div>
                )}

                {/* Progress UI */}
                {isAutoAddRunning && autoAddStatus && (
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Loader2 className="text-indigo-600 animate-spin" size={24} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">AI is working...</h4>
                        <p className="text-sm text-slate-500">{STEP_LABELS[autoAddStatus.current_step] || autoAddStatus.current_step}</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                      <div className="flex justify-between text-xs text-slate-500 mb-2">
                        <span>Progress</span>
                        <span>{autoAddStatus.progress}%</span>
                      </div>
                      <div className="h-3 bg-white rounded-full overflow-hidden shadow-inner">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                          style={{ width: `${autoAddStatus.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Steps */}
                    <div className="space-y-2">
                      {['searching', 'scraping', 'extracting', 'uploading', 'finalizing'].map((step, idx) => {
                        const isCompleted = autoAddStatus.steps_completed.includes(step.replace('ing', ''));
                        const isCurrent = autoAddStatus.current_step === step;
                        
                        return (
                          <div 
                            key={step}
                            className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                              isCurrent ? 'bg-white shadow-sm' : ''
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle className="text-green-500" size={18} />
                            ) : isCurrent ? (
                              <Loader2 className="text-indigo-500 animate-spin" size={18} />
                            ) : (
                              <div className="w-[18px] h-[18px] rounded-full border-2 border-slate-300" />
                            )}
                            <span className={`text-sm ${isCurrent ? 'text-slate-800 font-medium' : isCompleted ? 'text-green-700' : 'text-slate-400'}`}>
                              {STEP_LABELS[step]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Result Preview */}
                {autoAddResult && !isAutoAddRunning && (
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                      <CheckCircle className="text-green-600" size={24} />
                      <div>
                        <p className="font-semibold text-green-800">Data extracted successfully!</p>
                        <p className="text-sm text-green-600">Review the details below and save to add to inventory.</p>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Building className="text-indigo-600" size={24} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-lg text-slate-900">{autoAddResult.name}</h4>
                          {autoAddResult.developer && (
                            <p className="text-sm text-slate-500">by {autoAddResult.developer}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                        <div className="text-center">
                          <span className="block text-2xl font-bold text-slate-800">{autoAddResult.towers || 1}</span>
                          <span className="text-xs text-slate-500 uppercase">Towers</span>
                        </div>
                        <div className="text-center border-x border-slate-100">
                          <span className="block text-2xl font-bold text-slate-800">{autoAddResult.floors || 1}</span>
                          <span className="text-xs text-slate-500 uppercase">Floors</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-2xl font-bold text-slate-800">{autoAddResult.configurations?.length || 0}</span>
                          <span className="text-xs text-slate-500 uppercase">Configs</span>
                        </div>
                      </div>

                      {autoAddResult.configurations && autoAddResult.configurations.length > 0 && (
                        <div className="pt-4 border-t border-slate-100">
                          <p className="text-sm font-medium text-slate-700 mb-2">Configurations</p>
                          <div className="flex flex-wrap gap-2">
                            {autoAddResult.configurations.map((cfg: any, i: number) => (
                              <span key={i} className="px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full">
                                {typeof cfg === 'string' ? cfg : cfg.name || cfg.type}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {autoAddResult.description && (
                        <div className="pt-4 border-t border-slate-100">
                          <p className="text-sm text-slate-600 line-clamp-3">{autoAddResult.description}</p>
                        </div>
                      )}

                      {autoAddResult.sourceUrl && (
                        <div className="pt-4 border-t border-slate-100">
                          <a 
                            href={autoAddResult.sourceUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-600 hover:underline flex items-center gap-1"
                          >
                            View source <ArrowRight size={14} />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button variant="outline" onClick={resetAutoAdd} className="flex-1">
                        <X size={16} className="mr-2" /> Cancel
                      </Button>
                      <Button onClick={saveAutoAddResult} className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                        <CheckCircle size={16} className="mr-2" /> Save to Inventory
                      </Button>
                    </div>
                  </div>
                )}

                {/* Error State */}
                {autoAddStatus?.status === 'failed' && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <XCircle className="text-red-600" size={24} />
                      <h4 className="font-semibold text-red-800">Auto-add failed</h4>
                    </div>
                    <p className="text-sm text-red-600 mb-4">{autoAddStatus.error || 'An unknown error occurred'}</p>
                    <Button variant="outline" onClick={resetAutoAdd}>
                      Try Again
                    </Button>
                  </div>
                )}
              </div>
            )}
        </div>
      )}

      {/* TAB 3: UPLOAD PLANS */}
      {activeTab === 'upload' && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm max-w-3xl mx-auto w-full animate-in fade-in slide-in-from-right-4 overflow-y-auto">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-xl">
               <UploadCloud className="text-indigo-600 bg-indigo-50 p-1 rounded-md" size={32} /> Upload Floor Plans
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
               <div className="space-y-5">
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">Select Apartment Project</label>
                     <select 
                       className="w-full p-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                       value={uploadContext.aptId}
                       onChange={e => setUploadContext({...uploadContext, aptId: e.target.value})}
                     >
                        <option value="">Select Project...</option>
                        {apartments.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                     </select>
                  </div>
                  {uploadContext.aptId && (
                     <div className="grid grid-cols-3 gap-3">
                        <div>
                           <label className="block text-xs font-medium text-slate-700 mb-2">Tower</label>
                           <select 
                              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={uploadContext.tower}
                              onChange={e => setUploadContext({...uploadContext, tower: e.target.value})}
                           >
                              <option value="">...</option>
                              {Array.from({ length: apartments.find(a => a._id === uploadContext.aptId)?.towers || 0 }).map((_, i) => (
                                 <option key={i} value={i+1}>{i+1}</option>
                              ))}
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-medium text-slate-700 mb-2">Floor</label>
                           <select 
                              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={uploadContext.floor}
                              onChange={e => setUploadContext({...uploadContext, floor: e.target.value})}
                           >
                              <option value="">...</option>
                              {Array.from({ length: apartments.find(a => a._id === uploadContext.aptId)?.floors || 0 }).map((_, i) => (
                                 <option key={i} value={i+1}>{i+1}</option>
                              ))}
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-medium text-slate-700 mb-2">Series</label>
                           <select 
                              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={uploadContext.series}
                              onChange={e => setUploadContext({...uploadContext, series: e.target.value})}
                           >
                              <option value="">...</option>
                              {Array.from({ length: apartments.find(a => a._id === uploadContext.aptId)?.series || 0 }).map((_, i) => (
                                 <option key={i} value={i+1}>{i+1}</option>
                              ))}
                           </select>
                        </div>
                     </div>
                  )}
               </div>

               <div className="border-l border-slate-100 pl-8 flex flex-col justify-center">
                  {uploadContext.aptId && uploadContext.tower && uploadContext.floor && uploadContext.series ? (
                     <div className="space-y-4 animate-in fade-in">
                        {!uploadedFile ? (
                           <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-indigo-200 bg-indigo-50/50 rounded-2xl cursor-pointer hover:bg-indigo-50 transition-colors group">
                              <div className="bg-white p-3 rounded-full mb-3 shadow-sm group-hover:scale-110 transition-transform">
                                <UploadCloud className="text-indigo-500" size={24} />
                              </div>
                              <span className="text-sm font-medium text-indigo-700">Click to upload Plan Image</span>
                              <span className="text-xs text-indigo-400 mt-1">JPG, PNG, PDF (Max 5MB)</span>
                              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                           </label>
                        ) : (
                           <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-100 rounded-xl">
                              <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                <FileText size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-sm font-medium text-slate-800 truncate">{uploadedFile.name}</p>
                                 <p className="text-xs text-slate-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                              <button onClick={() => setUploadedFile(null)} className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition-colors">
                                <Trash2 size={16}/>
                              </button>
                           </div>
                        )}
                        
                        <Button fullWidth disabled={!uploadedFile || isUploading} onClick={handleSavePlan} className="h-12">
                           {isUploading ? (
                             <>
                               <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                               Uploading...
                             </>
                           ) : (
                             <>
                               Save Floor Plan to Database <ArrowRight size={16} className="ml-2" />
                             </>
                           )}
                        </Button>
                     </div>
                  ) : (
                     <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm italic text-center p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <MapPin size={32} className="mb-2 opacity-50" />
                        Please select Project, Tower, Floor & Series to enable upload
                     </div>
                  )}
               </div>
            </div>
        </div>
      )}

      {/* TAB 4: FLOOR PLAN GALLERY */}
      {activeTab === 'gallery' && (
        <div className="flex-1 flex flex-col min-h-0 max-w-6xl mx-auto w-full animate-in fade-in slide-in-from-right-4">
          {/* Gallery Header */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6 flex-shrink-0">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2 mb-2">
                  <Image className="text-indigo-600" size={24} /> Floor Plan Gallery
                </h3>
                <p className="text-sm text-slate-500">View and manage uploaded floor plans for your apartment projects</p>
              </div>

              <div className="flex items-center gap-3">
                {/* Apartment Selector */}
                <select
                  className="p-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none min-w-[200px]"
                  value={galleryAptId}
                  onChange={(e) => {
                    setGalleryAptId(e.target.value);
                    loadGalleryFloorPlans(e.target.value);
                  }}
                >
                  <option value="">Select Apartment...</option>
                  {apartments.map(a => (
                    <option key={a._id} value={a._id}>{a.name}</option>
                  ))}
                </select>

                {/* View Toggle */}
                <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => setGalleryViewMode('grid')}
                    className={`p-2.5 transition-colors ${galleryViewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                  >
                    <Grid size={18} />
                  </button>
                  <button
                    onClick={() => setGalleryViewMode('list')}
                    className={`p-2.5 transition-colors ${galleryViewMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Gallery Content */}
          <div className="flex-1 overflow-y-auto">
            {!galleryAptId ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building size={40} className="text-slate-400" />
                </div>
                <h4 className="text-lg font-semibold text-slate-700 mb-2">Select an Apartment</h4>
                <p className="text-slate-500">Choose an apartment from the dropdown above to view its floor plans</p>
              </div>
            ) : isLoadingGallery ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : galleryFloorPlans.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Image size={40} className="text-indigo-400" />
                </div>
                <h4 className="text-lg font-semibold text-slate-700 mb-2">No Floor Plans Yet</h4>
                <p className="text-slate-500 mb-4">No floor plans have been uploaded for this apartment</p>
                <Button onClick={() => { setUploadContext({ ...uploadContext, aptId: galleryAptId }); setActiveTab('upload'); }}>
                  <UploadCloud size={16} className="mr-2" /> Upload Floor Plan
                </Button>
              </div>
            ) : (
              <>
                {/* Stats Bar */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 mb-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-indigo-100 text-sm">Total Floor Plans</p>
                      <p className="text-3xl font-bold">{galleryFloorPlans.length}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-indigo-100 text-sm">Apartment</p>
                      <p className="text-lg font-semibold">{apartments.find(a => a._id === galleryAptId)?.name}</p>
                    </div>
                  </div>
                </div>

                {/* Grid View */}
                {galleryViewMode === 'grid' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {galleryFloorPlans.map((fp) => (
                      <div key={fp._id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group hover:shadow-lg transition-all">
                        {/* Image */}
                        <div className="relative aspect-video bg-slate-100 overflow-hidden">
                          <img
                            src={fp.imageUrl}
                            alt={`Tower ${fp.tower}, Floor ${fp.floor}, Series ${fp.series}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {/* Overlay on hover */}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                            <button
                              onClick={() => setPreviewImage(fp)}
                              className="p-3 bg-white rounded-full text-slate-700 hover:bg-indigo-500 hover:text-white transition-colors shadow-lg"
                            >
                              <ZoomIn size={20} />
                            </button>
                            <button
                              onClick={() => setDeleteFloorPlanId(fp._id)}
                              className="p-3 bg-white rounded-full text-slate-700 hover:bg-red-500 hover:text-white transition-colors shadow-lg"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                        {/* Info */}
                        <div className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded">Tower {fp.tower}</span>
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded">Floor {fp.floor}</span>
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">Series {fp.series}</span>
                          </div>
                          <p className="text-sm text-slate-600 truncate" title={fp.fileName}>{fp.fileName}</p>
                          <p className="text-xs text-slate-400 mt-1">
                            Uploaded {new Date(fp.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* List View */}
                {galleryViewMode === 'list' && (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Preview</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Location</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">File Name</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Uploaded</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {galleryFloorPlans.map((fp) => (
                          <tr key={fp._id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-4">
                              <img
                                src={fp.imageUrl}
                                alt={`Tower ${fp.tower}`}
                                className="w-16 h-12 object-cover rounded-lg cursor-pointer hover:opacity-80"
                                onClick={() => setPreviewImage(fp)}
                              />
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded">T{fp.tower}</span>
                                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded">F{fp.floor}</span>
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">S{fp.series}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-sm text-slate-600">{fp.fileName}</td>
                            <td className="py-3 px-4 text-sm text-slate-500">{new Date(fp.uploadedAt).toLocaleDateString()}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setPreviewImage(fp)}
                                  className="p-2 hover:bg-indigo-50 rounded-lg text-indigo-500"
                                  title="View"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => setDeleteFloorPlanId(fp._id)}
                                  className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative max-w-5xl max-h-[90vh] w-full">
            {/* Close button */}
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white transition-colors"
            >
              <X size={32} />
            </button>
            
            {/* Image */}
            <div className="bg-white rounded-xl overflow-hidden shadow-2xl">
              <img
                src={previewImage.imageUrl}
                alt={`Tower ${previewImage.tower}, Floor ${previewImage.floor}, Series ${previewImage.series}`}
                className="w-full max-h-[70vh] object-contain"
              />
              
              {/* Info bar */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-sm font-medium rounded-full">Tower {previewImage.tower}</span>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">Floor {previewImage.floor}</span>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm font-medium rounded-full">Series {previewImage.series}</span>
                </div>
                <span className="text-sm text-slate-500">{previewImage.fileName}</span>
              </div>
            </div>

            {/* Navigation arrows for gallery */}
            {galleryFloorPlans.length > 1 && (
              <>
                <button
                  onClick={() => {
                    const currentIndex = galleryFloorPlans.findIndex(fp => fp._id === previewImage._id);
                    const prevIndex = currentIndex > 0 ? currentIndex - 1 : galleryFloorPlans.length - 1;
                    setPreviewImage(galleryFloorPlans[prevIndex]);
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  onClick={() => {
                    const currentIndex = galleryFloorPlans.findIndex(fp => fp._id === previewImage._id);
                    const nextIndex = currentIndex < galleryFloorPlans.length - 1 ? currentIndex + 1 : 0;
                    setPreviewImage(galleryFloorPlans[nextIndex]);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Floor Plan Confirmation Modal */}
      {deleteFloorPlanId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 shadow-xl animate-in zoom-in-95 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Floor Plan?</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to remove this floor plan? This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setDeleteFloorPlanId(null)}>Cancel</Button>
              <Button variant="primary" fullWidth className="bg-red-600 hover:bg-red-700" onClick={() => handleDeleteFloorPlan(deleteFloorPlanId)}>Delete</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 shadow-xl animate-in zoom-in-95 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Apartment?</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to remove this apartment? This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setIsDeleteModalOpen(null)}>Cancel</Button>
              <Button variant="primary" fullWidth className="bg-red-600 hover:bg-red-700" onClick={() => handleDelete(isDeleteModalOpen)}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
