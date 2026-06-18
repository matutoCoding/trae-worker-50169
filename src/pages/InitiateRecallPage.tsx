import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Send, CheckCircle, MapPin, Save } from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';

const InitiateRecallPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { vaccineBatches, initiateRecall, getPointsByBatch } = useAppStore();

  const preSelectedBatchId = (location.state as any)?.batchId;

  const [selectedBatchId, setSelectedBatchId] = useState(preSelectedBatchId || '');
  const [reason, setReason] = useState('');
  const [level, setLevel] = useState<'level1' | 'level2' | 'level3'>('level2');

  const selectedBatch = vaccineBatches.find((b) => b.id === selectedBatchId);
  const affectedPoints = selectedBatchId ? getPointsByBatch(selectedBatchId) : [];
  const totalQuantity = affectedPoints.reduce((sum, p) => sum + p.quantity, 0);

  const reasonOptions = [
    '产品质量问题',
    '冷链运输异常',
    '检测指标不达标',
    '安全性风险评估',
    '其他原因',
  ];

  const handleSubmit = () => {
    if (!selectedBatchId || !reason) {
      alert('请选择批次并填写召回原因');
      return;
    }
    initiateRecall({ batchId: selectedBatchId, reason, level });
    alert('召回通知已发起！');
    navigate('/recall');
  };

  return (
    <div className="pb-24">
      <PageHeader title="发起召回" showBack />

      <div className="px-4 pt-4">
        <div className="card bg-gradient-to-br from-red-50 to-orange-50 border border-red-100 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="font-bold text-red-800">紧急召回操作</h2>
              <p className="text-xs text-red-600 mt-0.5">
                请谨慎操作，召回通知将下发至所有涉及的接种点
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900">1. 选择问题批次</h3>

            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="input-field"
            >
              <option value="">请选择疫苗批次</option>
              {vaccineBatches
                .filter((b) => b.status !== 'recalled' && b.status !== 'expired')
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batchNo} - {b.vaccineName}
                  </option>
                ))}
            </select>

            {selectedBatch && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-sm font-bold text-gray-900">
                    {selectedBatch.batchNo}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{selectedBatch.vaccineName}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {selectedBatch.manufacturer} · 有效期至 {selectedBatch.expiryDate}
                </p>
                <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
                  <div>
                    <span className="text-gray-500">总数量：</span>
                    <span className="font-semibold text-gray-800">
                      {selectedBatch.totalQuantity}支
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">已使用：</span>
                    <span className="font-semibold text-gray-800">
                      {selectedBatch.usedQuantity}支
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900">2. 选择召回级别</h3>

            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'level1', label: '一级召回', desc: '最严重', color: 'red' },
                { value: 'level2', label: '二级召回', desc: '较严重', color: 'orange' },
                { value: 'level3', label: '三级召回', desc: '一般', color: 'yellow' },
              ].map(({ value, label, desc, color }) => (
                <button
                  key={value}
                  onClick={() => setLevel(value as any)}
                  className={`p-3 rounded-xl text-center transition-all ${
                    level === value
                      ? color === 'red'
                        ? 'bg-red-500 text-white shadow-lg'
                        : color === 'orange'
                        ? 'bg-orange-500 text-white shadow-lg'
                        : 'bg-yellow-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <p className="text-sm font-bold">{label}</p>
                  <p className={`text-[10px] mt-0.5 ${level === value ? 'text-white/80' : 'text-gray-400'}`}>
                    {desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900">3. 填写召回原因</h3>

            <div className="flex flex-wrap gap-2 mb-2">
              {reasonOptions.map((r) => (
                <button
                  key={r}
                  onClick={() => setReason(r)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                    reason === r
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="请详细描述召回原因..."
              rows={4}
              className="input-field resize-none"
            />
          </div>

          {selectedBatchId && (
            <div className="card space-y-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <MapPin size={18} className="text-primary-500" />
                4. 涉及接种点预览
              </h3>

              {affectedPoints.length > 0 ? (
                <>
                  <div className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Send size={16} className="text-orange-600" />
                      <span className="text-sm text-orange-800">
                        将通知 {affectedPoints.length} 个接种点
                      </span>
                    </div>
                    <span className="font-bold text-orange-700">共 {totalQuantity} 支</span>
                  </div>

                  <div className="space-y-2">
                    {affectedPoints.map(({ point, quantity }) => (
                      <div
                        key={point.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                            <MapPin size={14} className="text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{point.name}</p>
                            <p className="text-xs text-gray-500">{point.district}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary-600">{quantity}支</span>
                          <CheckCircle size={16} className="text-green-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={<MapPin size={28} />}
                  title="该批次暂无接种点分发记录"
                  description=""
                />
              )}
            </div>
          )}
        </div>

        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4">
          <button
            onClick={handleSubmit}
            disabled={!selectedBatchId || !reason}
            className="w-full py-3.5 rounded-full font-bold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-red-500 to-red-600 shadow-lg active:scale-95"
          >
            <Save size={20} />
            确认发起召回
          </button>
        </div>
      </div>
    </div>
  );
};

export default InitiateRecallPage;
