import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: ReactNode;
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  onClick?: () => void;
}

const colorMap = {
  blue: 'from-blue-500 to-blue-600',
  green: 'from-green-500 to-green-600',
  orange: 'from-orange-500 to-orange-600',
  red: 'from-red-500 to-red-600',
  purple: 'from-purple-500 to-purple-600',
};

const bgMap = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  orange: 'bg-orange-50 text-orange-600',
  red: 'bg-red-50 text-red-600',
  purple: 'bg-purple-50 text-purple-600',
};

const StatCard = ({ title, value, icon, trend, color = 'blue', onClick }: StatCardProps) => {
  return (
    <div
      onClick={onClick}
      className={`card card-hover relative overflow-hidden ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
              {trend}
            </p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl ${bgMap[color]} bg-gradient-to-br ${colorMap[color]} text-white`}>
          {icon}
        </div>
      </div>
      {onClick && (
        <ChevronRight
          size={16}
          className="absolute right-3 bottom-3 text-gray-300"
        />
      )}
    </div>
  );
};

export default StatCard;
