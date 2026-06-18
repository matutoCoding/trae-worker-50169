import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Thermometer,
  Package,
  Factory,
  Archive,
  AlertTriangle,
  Send,
  Plus,
  MapPin,
  User,
  Clock,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';

const BatchDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    vaccineBatches,
    getTemperatureLogs,
    getFlowRecordsByBatch,
    addTemperatureLog,
    getPointsByBatch,
  } = useAppStore();

  const batch = vaccineBatches.find((b) => b.id === id);
  const temperatureLogs = batch ? getTemperatureLogs(batch.id) : [];
  const flowRecords = batch ? getFlowRecordsByBatch(batch.id) : [];
  const affectedPoints = batch ? getPointsByBatch(batch.id) : [];

  const [activeTab, setActiveTab] = useState<'temp' | 'flow' | 'points'>('temp');
  const [showTempForm, setShowTempForm] = useState(false);
  const [newTemp, setNewTemp] = useState('');
  const [newLocation, setNewLocation] = useState('市疾控中心冷库');
  const [tempRange, setTempRange] = useState<'24h' | '7d'>('24h');

  if (!batch) {
    return (
      <div className="pb-24">
        <PageHeader title="批次详情" showBack />
        <EmptyState title="未找到该批次信息" />
      </div>
    );
  }

  const handleAddTemp = () => {
    if (!newTemp) return;
    addTemperatureLog(batch.id, parseFloat(newTemp), newLocation);
    setNewTemp('');
    setShowTempForm(false);
  };

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      normal: '正常',
      warning: '临期',
      recalled: '已召回',
      expired: '已过期',
    };
    return map[status] || status;
  };

  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const filteredLogs = temperatureLogs.filter((log) => {
    const logTime = new Date(log.recordedAt);
    return tempRange === '24h' ? logTime >= twentyFourHoursAgo : logTime >= sevenDaysAgo;
  });

  const displayLogs = filteredLogs.length > 0 ? filteredLogs : temperatureLogs.slice(-24);
  const abnormalLogs = displayLogs.filter((l) => l.status !== 'normal');

  const maxTemp = Math.max(...displayLogs.map((t) => t.temperature));
  const minTemp = Math.min(...displayLogs.map((t) => t.temperature));
  const avgTemp =
    displayLogs.reduce((sum, t) => sum + t.temperature, 0) / displayLogs.length;

  return (
    <div className="pb-24">
      <PageHeader
        title="批次详情"
        showBack
        rightContent={
          <button
            onClick={() =>
              navigate('/recall/initiate', { state: { batchId: batch.id } })
            }
            className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-sm font-medium flex items-center gap-1 hover:bg-red-100 transition-colors"
          >
            <AlertTriangle size={16} />
            发起召回
          </button>
        }
      />

      <div className="gradient-header px-4 pb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-mono text-lg font-bold">{batch.batchNo}</span>
          <StatusBadge status={batch.status}>{getStatusText(batch.status)}</StatusBadge>
        </div>
        <h2 className="text-xl font-semibold mb-3">{batch.vaccineName}</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm text-white/80">
            <Factory size={16} />
            <span>{batch.manufacturer}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white/80">
            <Archive size={16} />
            <span>{batch.storageCondition}</span>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4">
        <div className="card grid grid-cols-4 gap-2">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">总数量</p>
            <p className="text-lg font-bold text-gray-900">
              {batch.totalQuantity}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">已使用</p>
            <p className="text-lg font-bold text-primary-600">
              {batch.usedQuantity}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">剩余</p>
            <p className="text-lg font-bold text-green-600">
              {batch.totalQuantity - batch.usedQuantity}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">使用率</p>
            <p className="text-lg font-bold text-orange-500">
              {Math.round((batch.usedQuantity / batch.totalQuantity) * 100)}%
            </p>
          </div>
        </div>

        <div className="card mt-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <CalendarDays size={16} />
                <span className="text-xs">生产日期</span>
              </div>
              <p className="text-sm font-semibold text-gray-900">
                {batch.productionDate}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <Clock size={16} />
                <span className="text-xs">有效期至</span>
              </div>
              <p className="text-sm font-semibold text-gray-900">
                {batch.expiryDate}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4 mb-3">
          {[
            { key: 'temp', label: '温度记录', icon: Thermometer },
            { key: 'flow', label: '流向追踪', icon: Send },
            { key: 'points', label: '接种点', icon: MapPin },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-all ${
                activeTab === key
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'temp' && (
          <div>
            <div className="card mb-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <FileText size={18} />
                  冷链监控
                </h3>
                <button
                  onClick={() => setShowTempForm(!showTempForm)}
                  className="text-sm text-primary-600 font-medium flex items-center gap-1"
                >
                  <Plus size={16} />
                  新增记录
                </button>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setTempRange('24h')}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    tempRange === '24h'
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  最近24小时
                </button>
                <button
                  onClick={() => setTempRange('7d')}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    tempRange === '7d'
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  最近7天
                </button>
              </div>

              {abnormalLogs.length > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} className="text-red-500" />
                    <span className="text-sm font-semibold text-red-700">
                      检测到 {abnormalLogs.length} 条异常温度记录
                    </span>
                  </div>
                  <div className="text-xs text-red-600">
                    {abnormalLogs.map((log) => (
                      <span key={log.id} className="mr-3">
                    {log.recordedAt.slice(5, 16)} {log.temperature}℃
                      {log.status === 'high' ? '(偏高)' : '(偏低)'}
                    </span>
                  ))}
                  </div>
                </div>
              )}

              {showTempForm && (
                <div className="mb-4 p-3 bg-gray-50 rounded-xl animate-fade-in">
                  <div className="mb-3">
                    <label className="block text-xs text-gray-500 mb-1">温度值 (℃)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newTemp}
                      onChange={(e) => setNewTemp(e.target.value)}
                      placeholder="例如: 4.5"
                      className="input-field"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="block text-xs text-gray-500 mb-1">记录位置</label>
                    <input
                      type="text"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <button onClick={handleAddTemp} className="btn-primary w-full py-2.5">
                    提交记录
                  </button>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-2 bg-green-50 rounded-xl">
                  <p className="text-xs text-green-600 mb-0.5">最低</p>
                  <p className="text-lg font-bold text-green-700">
                    {minTemp.toFixed(1)}℃
                  </p>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-xl">
                  <p className="text-xs text-blue-600 mb-0.5">平均</p>
                  <p className="text-lg font-bold text-blue-700">
                    {avgTemp.toFixed(1)}℃
                  </p>
                </div>
                <div className="text-center p-2 bg-red-50 rounded-xl">
                  <p className="text-xs text-red-600 mb-0.5">最高</p>
                  <p className="text-lg font-bold text-red-700">
                    {maxTemp.toFixed(1)}℃
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2">
                  温度趋势（{tempRange === '24h' ? '最近24小时' : '最近7天'}）
                </p>
                <div className="relative h-28 bg-gray-50 rounded-xl p-3 overflow-hidden">
                  <div className="absolute inset-0 flex flex-col justify-between py-4 px-3 pointer-events-none">
                    <div className="h-px bg-red-200 border-dashed" />
                    <div className="h-px bg-gray-200 border-dashed" />
                    <div className="h-px bg-blue-200 border-dashed" />
                  </div>
                  {displayLogs.length > 1 ? (
                    <svg className="w-full h-full" viewBox="0 0 100 60" preserveAspectRatio="none">
                      <polyline
                        fill="none"
                        stroke="#1E88E5"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={displayLogs.map((log, i) => {
                          const x = (i / (displayLogs.length - 1)) * 100;
                          const y = 60 - ((log.temperature - 0) / 12) * 60;
                          return `${x},${y}`;
                        }).join(' ')}
                      />
                      {displayLogs.map((log, i) => {
                        const x = (i / (displayLogs.length - 1)) * 100;
                        const y = 60 - ((log.temperature - 0) / 12) * 60;
                        return (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r={log.status === 'normal' ? 1.5 : 3}
                            fill={
                              log.status === 'normal'
                                ? '#1E88E5'
                                : log.status === 'high'
                                ? '#F44336'
                                : '#FF9800'
                            }
                            stroke={log.status !== 'normal' ? '#fff' : 'none'}
                            strokeWidth={log.status !== 'normal' ? 1 : 0}
                          />
                        );
                      })}
                    </svg>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-gray-400">
                      暂无足够数据显示趋势
                    </div>
                  )}
                </div>
                <div className="flex justify-between mt-1 text-[10px] text-gray-400">
                  <span>{tempRange === '24h' ? '24h前' : '7天前'}</span>
                  <span>现在</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {displayLogs.slice(0, 20).map((log) => (
                <div key={log.id} className="card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        log.status === 'normal'
                          ? 'bg-green-100'
                          : log.status === 'high'
                          ? 'bg-red-100'
                          : 'bg-orange-100'
                      }`}
                    >
                      <Thermometer
                        size={20}
                        className={
                          log.status === 'normal'
                            ? 'text-green-600'
                            : log.status === 'high'
                            ? 'text-red-600'
                            : 'text-orange-600'
                        }
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">
                          {log.temperature}℃
                        </span>
                        <StatusBadge status={log.status === 'normal' ? 'normal' : log.status}>
                          {log.status === 'normal' ? '正常' : log.status === 'high' ? '偏高' : '偏低'}
                        </StatusBadge>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        <MapPin size={12} className="inline mr-1" />
                        {log.location}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">{log.recordedAt.slice(5, 16)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'flow' && (
          <div>
            {flowRecords.length > 0 ? (
              <div className="relative">
                <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-gray-200" />
                <div className="space-y-0">
                  {flowRecords.map((flow, idx) => (
                    <div key={flow.id} className="relative pl-12 pb-5 last:pb-0">
                      <div
                        className={`absolute left-0 top-1 w-10 h-10 rounded-full flex items-center justify-center ${
                          flow.status === 'arrived'
                            ? 'bg-green-100'
                            : 'bg-orange-100'
                        } z-10`}
                      >
                        {idx === 0 ? (
                          <Factory size={18} className={flow.status === 'arrived' ? 'text-green-600' : 'text-orange-600'} />
                        ) : idx === flowRecords.length - 1 ? (
                          <MapPin size={18} className={flow.status === 'arrived' ? 'text-green-600' : 'text-orange-600'} />
                        ) : (
                          <Package size={18} className={flow.status === 'arrived' ? 'text-green-600' : 'text-orange-600'} />
                        )}
                      </div>
                      <div className="card">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {flow.fromLocation}
                            </p>
                            <div className="flex items-center gap-1 my-1 text-primary-500">
                              <ChevronDown size={14} />
                              <ChevronUp size={14} className="-mt-2" />
                            </div>
                            <p className="text-sm font-semibold text-gray-900">
                              {flow.toLocation}
                            </p>
                          </div>
                          <StatusBadge status={flow.status}>
                            {flow.status === 'arrived' ? '已到达' : '运输中'}
                          </StatusBadge>
                        </div>
                        <div className="divider" />
                        <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Package size={12} />
                            <span>{flow.quantity}支</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <User size={12} />
                            <span>{flow.operator}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={12} />
                            <span>发: {flow.shippedAt.slice(5, 16)}</span>
                          </div>
                          {flow.arrivedAt && (
                            <div className="flex items-center gap-1">
                              <Clock size={12} />
                              <span>到: {flow.arrivedAt.slice(5, 16)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState title="暂无流向记录" icon={<Send size={36} />} />
            )}
          </div>
        )}

        {activeTab === 'points' && (
          <div>
            {affectedPoints.length > 0 ? (
              <div className="space-y-2">
                {affectedPoints.map(({ point, quantity }) => (
                  <div key={point.id} className="card">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <MapPin size={20} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{point.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{point.address}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            <User size={12} className="inline mr-1" />
                            {point.contact} · {point.phone}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">接收数量</p>
                        <p className="text-lg font-bold text-primary-600">{quantity}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="暂无接种点分发记录" icon={<MapPin size={36} />} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BatchDetailPage;
