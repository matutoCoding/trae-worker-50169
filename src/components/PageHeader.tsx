import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  rightContent?: ReactNode;
  gradient?: boolean;
}

const PageHeader = ({ title, showBack = false, rightContent, gradient = false }: PageHeaderProps) => {
  const navigate = useNavigate();

  return (
    <div
      className={`sticky top-0 z-40 ${
        gradient
          ? 'gradient-header text-white'
          : 'bg-white border-b border-gray-100'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3 min-h-[52px]">
        <div className="flex items-center gap-2">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className={`p-2 -ml-2 rounded-full transition-colors ${
                gradient ? 'hover:bg-white/10' : 'hover:bg-gray-100'
              }`}
            >
              <ChevronLeft size={22} />
            </button>
          )}
          <h1 className={`text-lg font-bold ${gradient ? '' : 'text-gray-900'}`}>
            {title}
          </h1>
        </div>
        {rightContent}
      </div>
    </div>
  );
};

export default PageHeader;
