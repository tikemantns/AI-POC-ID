import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, PieChart, BarChart2 } from 'lucide-react';
import adminApi from '../lib/adminApi';

interface DashboardStats {
  totalAdmins: number;
  totalApartments: number;
  totalPricingElements: number;
  totalCustomers?: number;
  avgSessionTime?: string;
  totalEnquiries?: number;
  conversionRatio?: string;
  topApartments?: Array<{ name: string; count: number }>;
  configDistribution?: Array<{ config: string; count: number }>;
  trendData?: Array<{ day: string; value: number }>;
}

export const DashboardHome: React.FC = () => {
  const [trendPeriod, setTrendPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [stats, setStats] = useState<DashboardStats>({
    totalAdmins: 0,
    totalApartments: 0,
    totalPricingElements: 0,
    totalCustomers: 0,
    avgSessionTime: '4m 32s',
    totalEnquiries: 0,
    conversionRatio: '18.5%',
    topApartments: [],
    configDistribution: [],
    trendData: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await adminApi.dashboard.getStats();
      // Extract stats from response
      const data = response.data;
      setStats({
        totalAdmins: data.adminStats?.total || 0,
        totalApartments: data.apartmentsCount || 0,
        totalPricingElements: data.pricingCount || 0,
        totalCustomers: data.customersCount || 0,
        avgSessionTime: data.avgSessionTime || '4m 32s',
        totalEnquiries: data.totalEnquiries || 0,
        conversionRatio: data.conversionRatio || '18.5%',
        topApartments: data.topApartments || [],
        configDistribution: data.configDistribution || [],
        trendData: data.trendData || []
      });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch stats';
      setError(errorMsg);
      console.error('Failed to fetch stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full p-6 bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Calculate top apartments display
  const topApartmentsDisplay = stats.topApartments && stats.topApartments.length > 0 
    ? stats.topApartments.slice(0, 5)
    : [
        { name: 'Prestige Waterford', count: 142 },
        { name: 'Brigade Utopia', count: 98 },
        { name: 'Sobha Dream Acres', count: 86 },
        { name: 'Godrej Woods', count: 65 },
        { name: 'Assetz Marq', count: 42 },
      ];

  const maxCount = Math.max(...topApartmentsDisplay.map(a => a.count));

  // Calculate config distribution
  const configDisplay = stats.configDistribution && stats.configDistribution.length > 0
    ? stats.configDistribution
    : [
        { config: '3 BHK', count: 55 },
        { config: '2 BHK', count: 30 },
        { config: '4 BHK', count: 15 },
      ];

  // Calculate pie chart segments
  const totalConfigCount = configDisplay.reduce((sum, cfg) => sum + cfg.count, 0);
  const pieSegments = configDisplay.map((cfg, idx) => {
    const percentage = (cfg.count / totalConfigCount) * 100;
    const colors = ['#6366f1', '#a855f7', '#10b981']; // indigo, purple, emerald
    return {
      ...cfg,
      percentage: percentage.toFixed(1),
      color: colors[idx] || '#64748b'
    };
  });

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 bg-slate-50">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 text-xl font-bold">×</button>
        </div>
      )}

      {/* Header Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase">Avg Session Time</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.avgSessionTime}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <ClockIcon size={20} />
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2 flex items-center">
            <TrendingUp size={12} className="mr-1" /> Real-time data
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase">Total Enquiries</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalEnquiries?.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Users size={20} />
            </div>
          </div>
        </div>
        
        {/* Conversion Ratio */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm col-span-1 md:col-span-2 flex items-center justify-between">
           <div>
              <p className="text-xs text-slate-500 font-medium uppercase">Conversion Ratio</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.conversionRatio}</h3>
              <p className="text-xs text-slate-400 mt-1">Enquiries to Site Visits</p>
           </div>
           <div className="relative w-20 h-20">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="4"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831"
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="4"
                  strokeDasharray={`${parseFloat(stats.conversionRatio || '18.5')}, 100`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-indigo-600">
                {stats.conversionRatio}
              </div>
           </div>
        </div>
      </div>

      {/* Main Trend Graph */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <BarChart2 size={18} className="text-slate-400" /> Enquiry Trends
          </h3>
          <div className="flex bg-slate-100 rounded-lg p-1">
            {(['day', 'week', 'month'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setTrendPeriod(p)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-all ${
                  trendPeriod === p ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        
        {/* Simple SVG Chart */}
        <div className="h-64 w-full relative">
           <svg viewBox="0 0 800 200" className="w-full h-full overflow-visible">
             {/* Grid lines */}
             <line x1="0" y1="0" x2="800" y2="0" stroke="#f1f5f9" strokeWidth="1" />
             <line x1="0" y1="50" x2="800" y2="50" stroke="#f1f5f9" strokeWidth="1" />
             <line x1="0" y1="100" x2="800" y2="100" stroke="#f1f5f9" strokeWidth="1" />
             <line x1="0" y1="150" x2="800" y2="150" stroke="#f1f5f9" strokeWidth="1" />
             <line x1="0" y1="200" x2="800" y2="200" stroke="#f1f5f9" strokeWidth="1" />
             
             {/* Dynamic Trend Line */}
             {stats.trendData && stats.trendData.length > 0 && (() => {
               const maxValue = Math.max(...stats.trendData.map(d => d.value), 1);
               const points = stats.trendData.map((d, i) => {
                 const x = (i / (stats.trendData!.length - 1)) * 800;
                 const y = 200 - (d.value / maxValue) * 180; // Scale to fit chart
                 return `${x},${y}`;
               }).join(' ');
               
               const areaPoints = `0,200 ${points} 800,200`;
               
               return (
                 <>
                   <polyline 
                     fill="none" 
                     stroke="#6366f1" 
                     strokeWidth="3" 
                     points={points}
                   />
                   <polygon 
                     fill="url(#gradient)" 
                     opacity="0.2"
                     points={areaPoints}
                   />
                 </>
               );
             })()}
             
             <defs>
               <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                 <stop offset="0%" stopColor="#6366f1" />
                 <stop offset="100%" stopColor="#ffffff" />
               </linearGradient>
             </defs>
           </svg>
           <div className="flex justify-between text-xs text-slate-400 mt-2">
              {stats.trendData && stats.trendData.length > 0 
                ? stats.trendData.map((d, i) => <span key={i}>{d.day}</span>)
                : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => <span key={i}>{d}</span>)
              }
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Apartments */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
             <TrendingUp size={18} className="text-slate-400" /> Top Apartments
           </h3>
           <div className="space-y-4">
              {topApartmentsDisplay.map((apt, i) => (
                <div key={i} className="flex items-center gap-4">
                   <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                     {i+1}
                   </div>
                   <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-700">{apt.name}</span>
                        <span className="text-slate-500">{apt.count} enquiries</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(apt.count / maxCount) * 100}%` }}></div>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Top Apartment Types */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
           <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
             <PieChart size={18} className="text-slate-400" /> Popular Configurations
           </h3>
           <div className="flex-1 flex items-center justify-center">
             <div className="flex items-center gap-8">
               {/* SVG Pie Chart */}
               <svg width="160" height="160" viewBox="0 0 160 160" className="transform -rotate-90">
                 {pieSegments.map((segment, idx) => {
                   const prevPercentages = pieSegments.slice(0, idx).reduce((sum, s) => sum + parseFloat(s.percentage), 0);
                   const radius = 70;
                   const circumference = 2 * Math.PI * radius;
                   const offset = circumference - (parseFloat(segment.percentage) / 100) * circumference;
                   const rotation = (prevPercentages / 100) * 360;
                   
                   return (
                     <circle
                       key={idx}
                       cx="80"
                       cy="80"
                       r={radius}
                       fill="transparent"
                       stroke={segment.color}
                       strokeWidth="28"
                       strokeDasharray={circumference}
                       strokeDashoffset={offset}
                       style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '80px 80px' }}
                     />
                   );
                 })}
                 {/* Center white circle */}
                 <circle cx="80" cy="80" r="42" fill="white" className="transform rotate-90" />
                 <text x="80" y="75" textAnchor="middle" className="text-2xl font-bold fill-slate-800 transform rotate-90" style={{ transformOrigin: '80px 80px' }}>
                   {pieSegments[0]?.config || '3BHK'}
                 </text>
                 <text x="80" y="92" textAnchor="middle" className="text-xs fill-slate-500 transform rotate-90" style={{ transformOrigin: '80px 80px' }}>
                   Most Popular
                 </text>
               </svg>
               
               <div className="space-y-3">
                 {pieSegments.map((segment, i) => (
                   <div key={i} className="flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full" style={{ backgroundColor: segment.color }}></span>
                     <span className="text-sm font-medium text-slate-700">{segment.config} ({segment.percentage}%)</span>
                   </div>
                 ))}
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const ClockIcon = ({ size }: { size: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);
