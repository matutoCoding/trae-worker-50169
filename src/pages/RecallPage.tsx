import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, AlertTriangle, MapPin, CheckCircle, Clock, ChevronRight, Send, Filter } from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';
import StatCard from '@/components/StatCard';

const RecallPage = () => {
  const navigate = useNavigate();
  const { recallOrders, getBatchByNo, vaccineBatches } = useAppStore();
  const [searchBatchNo, setSearchBatchNo] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'recalls'>('search');

  const handleSearch = () => {
    if (!searchBatchNo.trim()) return;
    const batch = getBatchByNo(searchBatchNo.trim());
    if (batch) {
      const points = useAppStore.getState().getPointsByBatch(batch.id);
      const flows = useAppStore.getState().getFlowRecordsByBatch(batch.id);
      setSearchResult({ batch, points, flows });
    } else {
      setSearchResult({ notFound: true });
    }
  };

  const getLevelColor = (level: string) => {
    if (level === 'level1') return 'bg-red-100 text-red-700';
    if (level === 'level2') return 'bg-orange-100 text-orange-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  const getLevelText = (level: string) => {
    if (level === 'level1') return '一级召回';
    if (level === 'level2') return '二级召回';
    return '三级召回';
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="流向召回"
        rightContent={
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/flow/register')}
              className="px-3 py-1.5 rounded-full bg-green-50 text-green-600 text-sm font-medium flex items-center gap-1 hover:bg-green-100 transition-colors"
            >
              <Send size={16} />
              流向登记
            </button>
            <button
              onClick={() => navigate('/recall/initiate')}
              className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-sm font-medium flex items-center gap-1 hover:bg-red-100 transition-colors"
            >
              <AlertTriangle size={16} />
              发起召回
            </button>
          </div>
        }
      />

      <div className="px-4 pt-3">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('search')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'search'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            批号反查
          </button>
          <button
            onClick={() => setActiveTab('recalls')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'recalls'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            召回列表
            {recallOrders.length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'recalls' ? 'bg-white/20' : 'bg-primary-100 text-primary-600'
                }`}
              >
                {recallOrders.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'search' && (
          <div>
            <div className="card mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                输入疫苗批号进行反查
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchBatchNo}
                    onChange={(e) => setSearchBatchNo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="例如: CV202601001"
                    className="input-field pl-11 font-mono"
                  />
                </div>
                <button onClick={handleSearch} className="btn-primary px-5">
                  反查
                </button>
              </div>

              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2">快速选择：</p>
                <div className="flex flex-wrap gap-2">
                  {vaccineBatches.slice(0, 5).map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setSearchBatchNo(b.batchNo);
                      }}
                      className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-600 transition-colors font-mono"
                    >
                      {b.batchNo}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {searchResult && (
              <div className="animate-fade-in">
                {searchResult.notFound ? (
                  <EmptyState
                    icon={<Search size={36} />}
                    title="未找到该批号"
                    description="请检查批号是否正确"
                  />
                ) : (
                  <>
                    <div
                      onClick={() => navigate(`/batches/${searchResult.batch.id}`)}
                      className="card mb-3 card-hover cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono font-bold text-gray-900">
                              {searchResult.batch.batchNo}
                            </span>
                            <StatusBadge status={searchResult.batch.status}>
                              {searchResult.batch.status === 'normal'
                                ? '正常'
                                : searchResult.batch.status === 'warning'
                                ? '临期'
                                : searchResult.batch.status === 'recalled'
                                ? '已召回'
                                : '过期'}
                            </StatusBadge>
                          </div>
                          <p className="text-sm text-gray-600">
                            {searchResult.batch.vaccineName}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {searchResult.batch.manufacturer}
                          </p>
                        </div>
                        <ChevronRight size={20} className="text-gray-300" />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <StatCard
                        title="发往接种点"
                        value={searchResult.points.length}
                        icon={<MapPin size={16} />}
                        color="blue"
                      />
                      <StatCard
                        title="分发总量"
                        value={searchResult.points.reduce((s: number, p: any) => s + p.quantity, 0)}
                        icon={<Send size={16} />}
                        color="purple"
                      />
                      <StatCard
                        title="流向记录"
                        value={searchResult.flows.length}
                        icon={<Filter size={16} />}
                        color="green"
                      />
                    </div>

                    {searchResult.points.length > 0 && (
                      <div className="card">
                        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <MapPin size={18} className="text-primary-500" />
                          发往接种点列表
                        </h3>
                        <div className="space-y-3">
                          {searchResult.points.map(({ point, quantity }: any) => (
                            <div
                              key={point.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                            >
                              <div>
                                <p className="text-sm font-semibold text-gray-900">
                                  {point.name}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {point.address}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500">接收</p>
                                <p className="font-bold text-primary-600">{quantity}支</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResult.batch.status !== 'recalled' && (
                      <button
                        onClick={() =>
                          navigate('/recall/initiate', {
                            state: { batchId: searchResult.batch.id },
                          })
                        }
                        className="btn-danger w-full mt-4"
                      >
                        <AlertTriangle size={20} />
                        对该批次发起召回
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {!searchResult && (
              <EmptyState
                icon={<Search size={36} />}
                title="输入批号开始反查"
                description="可以查询疫苗批次的流向信息和发往的接种点"
              />
            )}
          </div>
        )}

        {activeTab === 'recalls' && (
          <div>
            {recallOrders.length > 0 ? (
              <div className="space-y-3">
                {recallOrders.map((recall) => (
                  <div
                    key={recall.id}
                    onClick={() => navigate(`/recall/${recall.id}`)}
                    className="card card-hover cursor-pointer animate-fade-in"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`badge ${getLevelColor(recall.level)}`}>
                            <AlertTriangle size={12} className="mr-1" />
                            {getLevelText(recall.level)}
                          </span>
                          <StatusBadge status={recall.status}>
                            {recall.status === 'pending'
                              ? '待处理'
                              : recall.status === 'processing'
                              ? '进行中'
                              : '已完成'}
                          </StatusBadge>
                        </div>
                        <p className="font-mono text-sm font-bold text-gray-900">
                          {recall.batchNo}
                        </p>
                        <p className="text-sm text-gray-600">{recall.vaccineName}</p>
                      </div>
                      <ChevronRight size={20} className="text-gray-300" />
                    </div>

                    <p className="text-sm text-gray-500 bg-gray-50 rounded-lg p-2.5 mb-3 line-clamp-2">
                      {recall.reason}
                    </p>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        <p className="text-xs text-blue-600">涉事接种点</p>
                        <p className="font-bold text-blue-700">{recall.affectedPoints}</p>
                      </div>
                      <div className="p-2 bg-orange-50 rounded-lg">
                        <p className="text-xs text-orange-600">召回总数</p>
                        <p className="font-bold text-orange-700">{recall.totalQuantity}</p>
                      </div>
                      <div className="p-2 bg-green-50 rounded-lg">
                        <p className="text-xs text-green-600">已封存</p>
                        <p className="font-bold text-green-700">{recall.sealedQuantity}</p>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>封存进度</span>
                        <span>
                          {Math.round((recall.sealedQuantity / recall.totalQuantity) * 100)}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-red-400 to-red-600 rounded-full transition-all duration-500"
                          style={{
                            width: `${(recall.sealedQuantity / recall.totalQuantity) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="divider" />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <CheckCircle size={12} className="text-green-500" />
                          {recall.confirmations.filter((c) => c.status === 'confirmed').length}/
                          {recall.confirmations.length} 已确认
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={12} />
                        {recall.initiatedAt.slice(5, 16)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<CheckCircle size={36} />}
                title="暂无召回记录"
                description="所有疫苗批次运行正常"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecallPage;
