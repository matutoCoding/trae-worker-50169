import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter } from 'lucide-react';
import { useAppStore } from '@/store';
import VaccineBatchCard from '@/components/VaccineBatchCard';
import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';

const BatchesPage = () => {
  const navigate = useNavigate();
  const { vaccineBatches } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const statusFilters = [
    { value: 'all', label: '全部' },
    { value: 'normal', label: '正常' },
    { value: 'warning', label: '临期' },
    { value: 'recalled', label: '已召回' },
    { value: 'expired', label: '已过期' },
  ];

  const filteredBatches = vaccineBatches.filter((b) => {
    const matchesSearch =
      !searchText ||
      b.batchNo.toLowerCase().includes(searchText.toLowerCase()) ||
      b.vaccineName.toLowerCase().includes(searchText.toLowerCase()) ||
      b.manufacturer.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = filterStatus === 'all' || b.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="pb-24">
      <PageHeader
        title="疫苗批次"
        rightContent={
          <button
            onClick={() => navigate('/batches/register')}
            className="p-2 rounded-full bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors"
          >
            <Plus size={22} />
          </button>
        }
      />

      <div className="px-4 pt-3">
        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="搜索批号、疫苗名称、生产厂家..."
            className="input-field pl-11"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilterStatus(f.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                filterStatus === f.value
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
              {f.value !== 'all' && (
                <span className="ml-1 opacity-70">
                  ({vaccineBatches.filter((b) => b.status === f.value).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {filteredBatches.length > 0 ? (
          <div className="space-y-3">
            {filteredBatches.map((batch) => (
              <VaccineBatchCard key={batch.id} batch={batch} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Filter size={36} />}
            title="未找到匹配批次"
            description="请尝试调整搜索关键词或筛选条件"
          />
        )}
      </div>
    </div>
  );
};

export default BatchesPage;
