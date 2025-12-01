import React from 'react';
import { Flame } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  };

  return (
    <div className="flex items-center space-x-3">
      <div className={`${sizes[size]} bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg`}>
        <Flame className={`${size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'} text-white`} />
      </div>
      {showText && (
        <div className="flex flex-col">
          <h1 className={`${textSizes[size]} font-bold text-gray-800 leading-tight`}>
            ChickenSystem
          </h1>
          <p className="text-xs text-gray-500 -mt-1">Pollería Cusco</p>
        </div>
      )}
    </div>
  );
};