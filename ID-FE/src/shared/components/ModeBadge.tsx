import React from 'react';
import { Shield, User } from 'lucide-react';

interface ModeBadgeProps {
  role: 'admin' | 'user' | 'superadmin';
}

export const ModeBadge: React.FC<ModeBadgeProps> = ({ role }) => {
  const isAdmin = role === 'admin' || role === 'superadmin';
  
  return (
    <div className="fixed top-4 right-4 z-50">
      <div 
        className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg ${
          isAdmin 
            ? 'bg-indigo-600 text-white' 
            : 'bg-gray-100 text-gray-800'
        }`}
      >
        {isAdmin ? (
          <>
            <Shield className="w-4 h-4" />
            <span className="text-sm font-semibold">
              {role === 'superadmin' ? 'Super Admin Mode' : 'Admin Mode'}
            </span>
          </>
        ) : (
          <>
            <User className="w-4 h-4" />
            <span className="text-sm font-semibold">User Mode</span>
          </>
        )}
      </div>
    </div>
  );
};
