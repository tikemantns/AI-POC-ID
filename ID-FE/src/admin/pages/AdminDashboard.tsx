import React, { useState } from 'react';
import { LayoutDashboard, Users, Building, IndianRupee, LogOut, CalendarCheck } from 'lucide-react';
import { DashboardHome } from '../views/DashboardHome';
import { ManageAdmins } from '../views/ManageAdmins';
import { ManageApartments } from '../views/ManageApartments';
import { ManagePricing } from '../views/ManagePricing';
import { ManageBookings } from '../views/ManageBookings';
import { useAdminAuth } from '../hooks/useAdminAuth';

type ViewType = 'DASHBOARD' | 'ENQUIRIES' | 'ADMINS' | 'APARTMENTS' | 'PRICING';

const AdminDashboard: React.FC = () => {
  const { logout } = useAdminAuth();
  const [activeView, setActiveView] = useState<ViewType>('DASHBOARD');

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden">
      
      {/* LEFT: Main Content Area (Dashboards) */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm z-10">
           <h1 className="text-xl font-bold text-slate-800">
             {activeView === 'DASHBOARD' && 'Business Overview'}
             {activeView === 'ENQUIRIES' && 'Enquiry Management'}
             {activeView === 'ADMINS' && 'Personnel Management'}
             {activeView === 'APARTMENTS' && 'Apartment Inventory'}
             {activeView === 'PRICING' && 'Pricing Configuration'}
           </h1>
           <div className="text-sm text-slate-500">
             Welcome, Super Admin
           </div>
        </div>

        {/* View Content */}
        <div className="flex-1 overflow-hidden relative">
           {activeView === 'DASHBOARD' && <DashboardHome />}
           {activeView === 'ENQUIRIES' && <ManageBookings />}
           {activeView === 'ADMINS' && <ManageAdmins />}
           {activeView === 'APARTMENTS' && <ManageApartments />}
           {activeView === 'PRICING' && <ManagePricing />}
        </div>
      </div>

      {/* RIGHT: Sidebar / Functionalities Panel */}
      <div className="w-64 bg-slate-900 text-white flex flex-col flex-shrink-0 border-l border-slate-800 shadow-xl">
        <div className="p-6 border-b border-slate-800">
          <span className="font-bold text-lg tracking-wide text-white">Avant Admin</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveView('DASHBOARD')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'DASHBOARD' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboards</span>
          </button>

          <button 
            onClick={() => setActiveView('ENQUIRIES')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'ENQUIRIES' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <CalendarCheck size={20} />
            <span className="font-medium">Enquiries</span>
          </button>

          <div className="pt-4 pb-2 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider">
            Management
          </div>

          <button 
            onClick={() => setActiveView('ADMINS')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'ADMINS' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Users size={20} />
            <span className="font-medium">Admins</span>
          </button>

          <button 
            onClick={() => setActiveView('APARTMENTS')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'APARTMENTS' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Building size={20} />
            <span className="font-medium">Apartments</span>
          </button>

          <button 
            onClick={() => setActiveView('PRICING')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'PRICING' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <IndianRupee size={20} />
            <span className="font-medium">Pricing Config</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
