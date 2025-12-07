import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, IndianRupee, Save, X, Search, AlertTriangle } from 'lucide-react';
import { Button } from '../../shared/components/ui/Button';
import { Input } from '../../shared/components/ui/Input';
import adminApi from '../lib/adminApi';

interface PricingElement {
  _id: string;
  elementName: string;
  category: string;
  base: number;
  mid: number;
  elite: number;
  exquisite: number;
}

const ROOM_CATEGORIES = ['Hall', 'Dining', 'Kitchen', 'Bedroom', 'Balcony', 'Pooja Room', 'Portico', 'Other'];

export const ManagePricing: React.FC = () => {
  const [elements, setElements] = useState<PricingElement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    elementName: '',
    category: 'Hall',
    base: 0,
    mid: 0,
    elite: 0,
    exquisite: 0,
  });

  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await adminApi.pricing.getAll();
      setElements(Array.isArray(response.data) ? response.data : response.data.pricing || []);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch pricing';
      setError(errorMsg);
      console.error('Failed to fetch pricing:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredElements = elements.filter(el => {
    const matchesCategory = activeCategory === 'All' || el.category === activeCategory;
    const matchesSearch = el.elementName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredElements.length / itemsPerPage);
  const paginatedElements = filteredElements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to page 1 when category or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchTerm]);

  const handleOpenModal = (element?: PricingElement) => {
    if (element) {
      setEditingId(element._id);
      setFormData({
        elementName: element.elementName,
        category: element.category,
        base: element.base,
        mid: element.mid,
        elite: element.elite,
        exquisite: element.exquisite,
      });
    } else {
      setEditingId(null);
      setFormData({
        elementName: '',
        category: activeCategory === 'All' ? 'Hall' : activeCategory,
        base: 0,
        mid: 0,
        elite: 0,
        exquisite: 0,
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.elementName) return;

    try {
      setError(null);
      if (editingId) {
        await adminApi.pricing.update(editingId, formData);
      } else {
        await adminApi.pricing.create(formData);
      }
      await fetchPricing();
      setIsModalOpen(false);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to save pricing';
      setError(errorMsg);
      console.error('Failed to save pricing:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      await adminApi.pricing.delete(id);
      await fetchPricing();
      setIsDeleteModalOpen(null);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete pricing';
      setError(errorMsg);
      console.error('Failed to delete pricing:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full p-6 bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {error && (
        <div className="m-6 mb-0 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 text-xl font-bold">×</button>
        </div>
      )}

      <div className="p-6 bg-white border-b border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Pricing Configuration</h2>
            <p className="text-slate-500 text-sm">Manage base rates for different packages and room elements.</p>
          </div>
          <Button onClick={() => handleOpenModal()}>
            <Plus size={18} className="mr-2" /> Add New Element
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex bg-slate-100 p-1 rounded-xl overflow-x-auto no-scrollbar w-full md:w-auto">
            <button
              onClick={() => setActiveCategory('All')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeCategory === 'All' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              All Items
            </button>
            {ROOM_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search elements..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
              <tr>
                <th className="px-6 py-4">Element Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-right bg-slate-100/50">Basic</th>
                <th className="px-6 py-4 text-right bg-blue-50/30">Mid-Range</th>
                <th className="px-6 py-4 text-right bg-indigo-50/30">Elite</th>
                <th className="px-6 py-4 text-right bg-amber-50/30">Exquisite</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedElements.map((el) => (
                <tr key={el._id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-slate-900">{el.elementName}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {el.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-slate-600">
                    <span className="flex items-center justify-end gap-0.5"><IndianRupee size={12}/>{el.base.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-blue-700 bg-blue-50/10">
                    <span className="flex items-center justify-end gap-0.5"><IndianRupee size={12}/>{el.mid.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-indigo-700 bg-indigo-50/10">
                     <span className="flex items-center justify-end gap-0.5"><IndianRupee size={12}/>{el.elite.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-amber-700 bg-amber-50/10">
                     <span className="flex items-center justify-end gap-0.5"><IndianRupee size={12}/>{el.exquisite.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handleOpenModal(el)} className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => setIsDeleteModalOpen(el._id)} className="p-2 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-red-500">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedElements.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No elements found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {filteredElements.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Configuration' : 'Add New Element'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <Input 
                  label="Element Name" 
                  value={formData.elementName} 
                  onChange={e => setFormData({...formData, elementName: e.target.value})} 
                  placeholder="e.g. Wardrobe"
                />
                
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-slate-700">Category / Room</label>
                  <select 
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    {ROOM_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <IndianRupee size={14} /> Base Pricing Per Unit/Sqft
                </h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Basic Package</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border border-slate-300 rounded-lg text-sm"
                      value={formData.base}
                      onChange={e => setFormData({...formData, base: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-blue-600">Mid-Range</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border border-blue-200 bg-blue-50 rounded-lg text-sm"
                      value={formData.mid}
                      onChange={e => setFormData({...formData, mid: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-indigo-600">Elite</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border border-indigo-200 bg-indigo-50 rounded-lg text-sm"
                      value={formData.elite}
                      onChange={e => setFormData({...formData, elite: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-amber-600">Exquisite</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border border-amber-200 bg-amber-50 rounded-lg text-sm"
                      value={formData.exquisite}
                      onChange={e => setFormData({...formData, exquisite: Number(e.target.value)})}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="px-8">
                <Save size={16} className="mr-2" /> Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 shadow-xl text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Element?</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to remove this pricing element?</p>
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
