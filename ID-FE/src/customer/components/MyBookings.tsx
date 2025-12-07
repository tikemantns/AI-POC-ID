import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Clock,
  Package,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock4,
  AlertCircle,
  XCircle,
  ArrowLeft,
  RefreshCw,
  Home,
  Sparkles,
} from 'lucide-react';
import customerApi from '../lib/customerApi';
import { useToast } from '../../shared/contexts/ToastContext';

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

interface Room {
  roomName: string;
  furnitureItems: FurnitureItem[];
  addOnItems: AddOnItem[];
  estimatedCost: number;
}

interface Booking {
  _id: string;
  quoteId: string;
  packageName: string;
  totalAmount: number;
  rooms: Room[];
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

interface MyBookingsProps {
  onBack: () => void;
}

const MyBookings: React.FC<MyBookingsProps> = ({ onBack }) => {
  const { error: showError } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await customerApi.bookings.getMyBookings();
      setBookings(response.data.bookings || []);
    } catch {
      showError('Failed to load your enquiries');
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'confirmed':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'in_progress':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock4 size={14} />;
      case 'scheduled':
        return <Calendar size={14} />;
      case 'confirmed':
        return <CheckCircle2 size={14} />;
      case 'in_progress':
        return <RefreshCw size={14} className="animate-spin" />;
      case 'completed':
        return <CheckCircle2 size={14} />;
      case 'cancelled':
        return <XCircle size={14} />;
      default:
        return <AlertCircle size={14} />;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProgressPercentage = (booking: Booking) => {
    const steps = ['confirmed', 'in_progress', 'completed'];
    const siteVisitSteps = ['pending', 'scheduled', 'completed'];
    
    let progress = 0;
    
    // Booking status progress (60%)
    const bookingIndex = steps.indexOf(booking.status);
    if (bookingIndex >= 0) {
      progress += (bookingIndex + 1) / steps.length * 60;
    }
    
    // Site visit progress (40%)
    const visitIndex = siteVisitSteps.indexOf(booking.siteVisit.status);
    if (visitIndex >= 0) {
      progress += (visitIndex + 1) / siteVisitSteps.length * 40;
    }
    
    return Math.min(100, progress);
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your enquiries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-xl font-bold text-slate-900">My Enquiries</h1>
                <p className="text-sm text-slate-500">Track your interior design enquiries</p>
              </div>
            </div>
            <button
              onClick={fetchBookings}
              className="p-2 hover:bg-indigo-50 rounded-lg transition-colors text-indigo-600"
              title="Refresh"
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto">
          {bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
              <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Home size={40} className="text-indigo-500" />
              </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">No Enquiries Yet</h3>
                <p className="text-slate-500 mb-6">
                  You haven't made any enquiries yet. Start planning your dream interior!
                </p>
              <button
                onClick={onBack}
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                <Sparkles size={18} />
                Start Planning
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Booking Header */}
                  <div
                    className="p-5 cursor-pointer"
                    onClick={() => setExpandedBooking(expandedBooking === booking._id ? null : booking._id)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                            <Package size={20} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900">{booking.packageName}</h3>
                            <p className="text-sm text-slate-500">
                              Quote ID: {booking.quoteId}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-4">
                          <div className="flex justify-between text-xs text-slate-500 mb-1">
                            <span>Progress</span>
                            <span>{Math.round(getProgressPercentage(booking))}%</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                              style={{ width: `${getProgressPercentage(booking)}%` }}
                            />
                          </div>
                        </div>

                        {/* Status Badges */}
                        <div className="flex flex-wrap items-center gap-2 mt-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(booking.status)}`}>
                            {getStatusIcon(booking.status)}
                            {booking.status.replace('_', ' ').charAt(0).toUpperCase() + booking.status.slice(1).replace('_', ' ')}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(booking.siteVisit.status)}`}>
                            <Calendar size={12} />
                            Site Visit: {booking.siteVisit.status.charAt(0).toUpperCase() + booking.siteVisit.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold text-slate-900">{formatCurrency(booking.totalAmount)}</p>
                        <p className="text-sm text-slate-500">{booking.rooms.length} rooms</p>
                        <div className="mt-2 text-indigo-600">
                          {expandedBooking === booking._id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedBooking === booking._id && (
                    <div className="border-t border-slate-100 bg-slate-50/50 p-5 animate-in slide-in-from-top-2">
                      {/* Site Visit Details */}
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                          <Calendar className="text-indigo-500" size={16} />
                          Site Visit Details
                        </h4>
                        <div className="bg-white rounded-xl p-4 border border-slate-200">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-slate-500 mb-1">Scheduled Date</p>
                              <p className="font-medium text-slate-800">
                                {booking.siteVisit.scheduledDate
                                  ? formatDate(booking.siteVisit.scheduledDate)
                                  : 'Not scheduled'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 mb-1">Time Slot</p>
                              <p className="font-medium text-slate-800">
                                {booking.siteVisit.scheduledSlot || 'Not specified'}
                              </p>
                            </div>
                            {booking.siteVisit.notes && (
                              <div className="col-span-2">
                                <p className="text-xs text-slate-500 mb-1">Notes</p>
                                <p className="text-sm text-slate-600">{booking.siteVisit.notes}</p>
                              </div>
                            )}
                            {booking.siteVisit.completedAt && (
                              <div className="col-span-2">
                                <p className="text-xs text-slate-500 mb-1">Completed On</p>
                                <p className="font-medium text-emerald-600">
                                  {formatDate(booking.siteVisit.completedAt)}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Rooms Details */}
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                          <Home className="text-indigo-500" size={16} />
                          Room Breakdown
                        </h4>
                        <div className="space-y-2">
                          {booking.rooms.map((room, index) => (
                            <div key={index} className="bg-white rounded-xl p-4 border border-slate-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-slate-800">{room.roomName}</span>
                                <span className="font-semibold text-indigo-600">
                                  {formatCurrency(room.estimatedCost)}
                                </span>
                              </div>
                              {room.furnitureItems.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-xs text-slate-500 mb-1">Furniture</p>
                                  <div className="flex flex-wrap gap-1">
                                    {room.furnitureItems.map((item, i) => (
                                      <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">
                                        {typeof item === 'string' ? item : item.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {room.addOnItems.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-xs text-slate-500 mb-1">Add-ons</p>
                                  <div className="flex flex-wrap gap-1">
                                    {room.addOnItems.map((item, i) => (
                                      <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-600 text-xs rounded">
                                        {typeof item === 'string' ? item : item.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="mt-6 pt-4 border-t border-slate-200">
                        <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                          <Clock className="text-indigo-500" size={16} />
                          Timeline
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>Created: {formatDate(booking.createdAt)}</span>
                          <span>•</span>
                          <span>Updated: {formatDate(booking.updatedAt)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex-shrink-0 bg-white border-t border-slate-200 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <p>Need help? Contact us at <span className="text-indigo-600 font-medium">support@avantspace.com</span></p>
            <p>{bookings.length} enquir{bookings.length !== 1 ? 'ies' : 'y'} found</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyBookings;
