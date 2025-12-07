import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Shield, AlertTriangle } from 'lucide-react';
import { Button } from '../../shared/components/ui/Button';
import { Input } from '../../shared/components/ui/Input';
import adminApi from '../lib/adminApi';

interface AdminUser {
  _id: string;
  name: string;
  mobile: string;
  role: 'admin' | 'superadmin';
}

export const ManageAdmins: React.FC = () => {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', mobile: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  // Fetch admins on mount
  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await adminApi.admins.getAll();
      // Backend returns array directly
      setAdmins(Array.isArray(response.data) ? response.data : response.data.admins || []);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch admins';
      setError(errorMsg);
      console.error('Failed to fetch admins:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.mobile) return;

    try {
      setError(null);
      if (editingId) {
        await adminApi.admins.update(editingId, formData);
      } else {
        await adminApi.admins.create({ ...formData, role: 'admin' });
      }
      await fetchAdmins();
      closeModal();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save admin');
      console.error('Failed to save admin:', err);
    }
  };

  const handleEdit = (admin: AdminUser) => {
    setFormData({ name: admin.name, mobile: admin.mobile });
    setEditingId(admin._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      await adminApi.admins.delete(id);
      await fetchAdmins();
      setIsDeleteModalOpen(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete admin');
      console.error('Failed to delete admin:', err);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({ name: '', mobile: '' });
    setEditingId(null);
  };

  if (isLoading) {
    return (
      <div className="h-full p-6 bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full p-6 bg-slate-50 flex flex-col">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">×</button>
        </div>
      )}
      
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Manage Admins</h2>
          <p className="text-slate-500 text-sm">Add or remove personnel with admin access.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={18} className="mr-2" /> Add New Admin
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Mobile</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {admins.map((admin) => (
              <tr key={admin._id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700">
                      <Shield size={14} />
                   </div>
                   {admin.name}
                </td>
                <td className="px-6 py-4 text-slate-600">{admin.mobile}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-bold rounded-full uppercase ${admin.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {admin.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handleEdit(admin)} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
                    <Edit2 size={16} />
                  </button>
                  {admin.role !== 'superadmin' && (
                    <button onClick={() => setIsDeleteModalOpen(admin._id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl animate-in zoom-in-95">
            <h3 className="text-xl font-bold text-slate-900 mb-4">{editingId ? 'Edit Admin' : 'Add New Admin'}</h3>
            <div className="space-y-4">
              <Input label="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <Input label="Mobile Number" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="outline" fullWidth onClick={closeModal}>Cancel</Button>
              <Button fullWidth onClick={handleSave}>Save</Button>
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
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Admin?</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to remove this admin? This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setIsDeleteModalOpen(null)}>Cancel</Button>
              <Button variant="primary" fullWidth className="bg-red-600 hover:bg-red-700 shadow-red-500/30" onClick={() => handleDelete(isDeleteModalOpen)}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
