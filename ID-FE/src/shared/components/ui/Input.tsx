import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, className = '', ...props }) => {
  return (
    <div className={`w-full space-y-1 ${className}`}>
      <label className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative rounded-xl shadow-sm">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}
        <input
          className={`
            block w-full rounded-xl border-slate-200 bg-white 
            py-3 ${icon ? 'pl-10' : 'pl-4'} pr-4
            text-slate-900 placeholder-slate-400
            focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm
            transition-colors duration-200 border
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-red-600 animate-pulse">{error}</p>
      )}
    </div>
  );
};
