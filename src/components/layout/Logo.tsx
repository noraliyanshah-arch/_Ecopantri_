import React from 'react';

export const Logo: React.FC = () => {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md">
        <img src="/logo.png" alt="Ecopantri Logo" className="w-full h-full object-cover" />
      </div>
      <span className="text-2xl font-black text-gray-900">Ecopantri</span>
    </div>
  );
};
