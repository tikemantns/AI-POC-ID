import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, User, Phone, Mail, Package, Home, 
  ChevronRight, Search, Filter, X, CheckCircle, AlertCircle,
  MapPin, IndianRupee, FileText, ArrowLeft, Loader
} from 'lucide-react';
import { useToast } from '../../shared/contexts/ToastContext';
import adminApi from '../lib/adminApi';

interface FurnitureItem {
  name: string;
  price: number;
  quantity?: number;
}

interface AddOnItem {
  name: string;
  price: number;
  quantity?: number;
}

interface Booking {
  _id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  quoteId: string;
  packageName: string;
  totalAmount: number;
  rooms: Array<{
    roomName: string;
    furnitureItems: FurnitureItem[];
    addOnItems: AddOnItem[];
    estimatedCost: number;
  }>;
  siteVisit: {
    status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
    scheduledDate?: string;
    scheduledSlot?: string;
    notes?: string;
    completedAt?: string;
  };
  status: 'draft' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  draft: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
  confirmed: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  in_progress: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  completed: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};

const VISIT_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending: { bg: 'bg-slate-100', text: 'text-slate-600' },
  scheduled: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  completed: { bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
};

export const ManageBookings: React.FC = () => {
  const { success: showSuccess, error: showError } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      
      const response = await adminApi.bookings.getAll(params);
      setBookings(response.data.bookings || []);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
      showError('Failed to load enquiries');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId: string, newStatus: string, isVisitStatus = false) => {
    try {
      setIsUpdating(true);
      const updateData = isVisitStatus 
        ? { siteVisitStatus: newStatus }
        : { status: newStatus };
      
      await adminApi.bookings.updateStatus(bookingId, updateData);
      showSuccess('Enquiry updated successfully');
      fetchBookings();
      
      if (selectedBooking?._id === bookingId) {
        const response = await adminApi.bookings.getById(bookingId);
        setSelectedBooking(response.data.booking);
      }
    } catch (err) {
      showError('Failed to update enquiry');
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      booking.customerName?.toLowerCase().includes(search) ||
      booking.customerPhone?.includes(search) ||
      booking.quoteId?.toLowerCase().includes(search) ||
      booking.packageName?.toLowerCase().includes(search)
    );
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-50">
        <Loader className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  // Detail View
  if (selectedBooking) {
    const booking = selectedBooking;
    const statusColor = STATUS_COLORS[booking.status] || STATUS_COLORS.draft;
    const visitStatusColor = VISIT_STATUS_COLORS[booking.siteVisit?.status] || VISIT_STATUS_COLORS.pending;

    return (
      <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => setSelectedBooking(null)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-slate-900">Enquiry Details</h2>
            <p className="text-sm text-slate-500">Quote #{booking.quoteId}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor.bg} ${statusColor.text} border ${statusColor.border}`}>
            {booking.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto space-y-6">
            
            {/* Customer Info Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User size={18} className="text-slate-400" /> Customer Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                    {booking.customerName?.charAt(0) || 'C'}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{booking.customerName}</p>
                    <p className="text-sm text-slate-500">Customer</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{booking.customerPhone}</p>
                    <p className="text-sm text-slate-500">Phone</p>
                  </div>
                </div>
                {booking.customerEmail && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{booking.customerEmail}</p>
                      <p className="text-sm text-slate-500">Email</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Package & Amount */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Package size={18} className="text-slate-400" /> Package Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Package</span>
                    <span className="font-semibold text-slate-900">{booking.packageName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Total Rooms</span>
                    <span className="font-semibold text-slate-900">{booking.rooms?.length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="text-slate-600">Total Amount</span>
                    <span className="text-xl font-bold text-indigo-600">{formatCurrency(booking.totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Calendar size={18} className="text-slate-400" /> Site Visit
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Status</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${visitStatusColor.bg} ${visitStatusColor.text}`}>
                      {booking.siteVisit?.status?.toUpperCase() || 'PENDING'}
                    </span>
                  </div>
                  {booking.siteVisit?.scheduledDate && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Date</span>
                      <span className="font-semibold text-slate-900">{formatDate(booking.siteVisit.scheduledDate)}</span>
                    </div>
                  )}
                  {booking.siteVisit?.scheduledSlot && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Time Slot</span>
                      <span className="font-semibold text-slate-900">{booking.siteVisit.scheduledSlot}</span>
                    </div>
                  )}
                </div>
                
                {/* Update Visit Status */}
                <div className="mt-4 pt-4 border-t">
                  <label className="text-xs font-medium text-slate-500 uppercase mb-2 block">Update Visit Status</label>
                  <div className="flex gap-2">
                    {['scheduled', 'completed', 'cancelled'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(booking._id, status, true)}
                        disabled={isUpdating || booking.siteVisit?.status === status}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          booking.siteVisit?.status === status
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        } disabled:opacity-50`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Rooms Breakdown */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Home size={18} className="text-slate-400" /> Room Selections
              </h3>
              <div className="space-y-4">
                {booking.rooms?.length > 0 ? (
                  booking.rooms.map((room, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 rounded-xl">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-slate-900">{room.roomName}</h4>
                        <span className="text-sm font-medium text-indigo-600">
                          {formatCurrency(room.estimatedCost || 0)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {room.furnitureItems?.length > 0 && (
                          <div>
                            <p className="text-xs text-slate-500 uppercase mb-1">Furniture</p>
                            <div className="flex flex-wrap gap-2">
                              {room.furnitureItems.map((item, i) => (
                                <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-600">
                                  {typeof item === 'string' ? item : item.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {room.addOnItems?.length > 0 && (
                          <div>
                            <p className="text-xs text-slate-500 uppercase mb-1">Add-ons</p>
                            <div className="flex flex-wrap gap-2">
                              {room.addOnItems.map((item, i) => (
                                <span key={i} className="px-2 py-1 bg-indigo-50 border border-indigo-100 rounded-lg text-xs text-indigo-600">
                                  {typeof item === 'string' ? item : item.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-center py-4">No room selections available</p>
                )}
              </div>
            </div>

            {/* Update Booking Status */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Update Enquiry Status</h3>
              <div className="flex gap-3 flex-wrap">
                {['confirmed', 'in_progress', 'completed', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleUpdateStatus(booking._id, status)}
                    disabled={isUpdating || booking.status === status}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      booking.status === status
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    } disabled:opacity-50`}
                  >
                    {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            {booking.siteVisit?.notes && (
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <FileText size={18} className="text-slate-400" /> Notes
                </h3>
                <p className="text-slate-600">{booking.siteVisit.notes}</p>
              </div>
            )}

            {/* Timeline */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <CheckCircle size={16} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Enquiry Created</p>
                    <p className="text-sm text-slate-500">{formatDate(booking.createdAt)}</p>
                  </div>
                </div>
                {booking.siteVisit?.scheduledDate && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Site Visit Scheduled</p>
                      <p className="text-sm text-slate-500">{formatDate(booking.siteVisit.scheduledDate)} • {booking.siteVisit.scheduledSlot}</p>
                    </div>
                  </div>
                )}
                {booking.siteVisit?.completedAt && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <CheckCircle size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Site Visit Completed</p>
                      <p className="text-sm text-slate-500">{formatDate(booking.siteVisit.completedAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Filters */}
      <div className="p-6 bg-white border-b border-slate-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search by name, phone, or quote ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-3">
            <Filter size={18} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              <option value="">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700">No enquiries found</h3>
              <p className="text-slate-500 mt-1">Enquiries will appear here when customers make requests.</p>
            </div>
          ) : (
            filteredBookings.map((booking) => {
              const statusColor = STATUS_COLORS[booking.status] || STATUS_COLORS.draft;
              const visitStatusColor = VISIT_STATUS_COLORS[booking.siteVisit?.status] || VISIT_STATUS_COLORS.pending;

              return (
                <div
                  key={booking._id}
                  onClick={() => setSelectedBooking(booking)}
                  className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg hover:border-indigo-200 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                        {booking.customerName?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {booking.customerName}
                        </h3>
                        <p className="text-sm text-slate-500 flex items-center gap-2">
                          <Phone size={14} /> {booking.customerPhone}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">Quote #{booking.quoteId}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColor.bg} ${statusColor.text} border ${statusColor.border}`}>
                        {booking.status.replace('_', ' ').toUpperCase()}
                      </span>
                      <p className="text-lg font-bold text-slate-900 mt-2">{formatCurrency(booking.totalAmount)}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Package size={16} className="text-slate-400" />
                        {booking.packageName}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Home size={16} className="text-slate-400" />
                        {booking.rooms?.length || 0} rooms
                      </div>
                      {booking.siteVisit?.scheduledDate && (
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-slate-400" />
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${visitStatusColor.bg} ${visitStatusColor.text}`}>
                            {booking.siteVisit.status} - {formatDate(booking.siteVisit.scheduledDate)}
                          </span>
                        </div>
                      )}
                    </div>
                    <ChevronRight size={20} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
