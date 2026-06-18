import { VaccineBatch } from '@/types';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { CalendarDays, Thermometer, ChevronRight } from 'lucide-react';

interface VaccineBatchCardProps {
  batch: VaccineBatch;
}

const VaccineBatchCard = ({ batch }: VaccineBatchCardProps) => {
  const navigate = useNavigate();

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      normal: '正常',
      warning: '临期',
      recalled: '已召回',
      expired: '已过期',
    };
    return map[status] || status;
  };

  const daysToExpiry = Math.ceil(
    (new Date(batch.expiryDate).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <div
      onClick={() => navigate(`/batches/${batch.id}`)}
      className="card card-hover cursor-pointer animate-fade-in"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="font-mono text-sm font-bold text-gray-900">
              {batch.batchNo}
            </p>
            <StatusBadge status={batch.status}>
              {getStatusText(batch.status)}
            </StatusBadge>
          </div>
          <p className="text-sm text-gray-600">{batch.vaccineName}</p>
        </div>
        <ChevronRight size={20} className="text-gray-300 mt-1" />
      </div>

      <div className="divider" />

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CalendarDays size={16} />
          <span>
            {batch.productionDate}
            <br />
            <span className="text-xs">生产</span>
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Thermometer size={16} />
          <span>
            {batch.expiryDate}
            <br />
            <span className="text-xs">
              {daysToExpiry > 0 ? `剩${daysToExpiry}天` : '已过期'}
            </span>
          </span>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>使用进度</span>
          <span>
            {batch.usedQuantity}/{batch.totalQuantity}
          </span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              batch.usedQuantity / batch.totalQuantity > 0.8
                ? 'bg-gradient-to-r from-orange-400 to-orange-500'
                : 'bg-gradient-to-r from-primary-400 to-primary-600'
            }`}
            style={{
              width: `${(batch.usedQuantity / batch.totalQuantity) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default VaccineBatchCard;
