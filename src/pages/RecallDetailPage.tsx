import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  MapPin,
  CheckCircle,
  Clock,
  ChevronRight,
  Package,
  User,
  FileText,
  Send,
  Plus,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';

const RecallDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { recallOrders, confirmRecall, vaccineBatches } = useAppStore();

  const recall = recallOrders.find((r) => r.id === id);
  const batch = vaccineBatches.find((b) => b.id === recall?.batchId);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<{ id: string; name: string } | null>(null);
  const [sealedQuantity, setSealedQuantity] = useState('');
  const [remark, setRemark] = useState('');

  if (!recall) {
    return (
      <div className="pb-24">
        <PageHeader title="召回详情" showBack />
        <EmptyState title="未找到该召回记录" />
      </div>
    );
  }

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

  const handleOpenConfirm = (pointId: string, pointName: string) => {
    setSelectedPoint({ id: pointId, name: pointName });
    setSealedQuantity('');
    setRemark('');
    setShowConfirmModal(true);
  };

  const handleConfirmRecall = () => {
    if (!selectedPoint) return;
    const qty = parseInt(sealedQuantity);
    if (isNaN(qty) || qty <= 0) {
      alert('请输入有效的封存数量');
      return;
    }
    confirmRecall(recall.id, selectedPoint.id, qty, remark || undefined);
    setShowConfirmModal(false);
    setSelectedPoint(null);
    alert('封存确认成功');
  };

  const confirmedCount = recall.confirmations.filter((c) => c.status === 'confirmed').length;
  const progressPercent = Math.round((recall.sealedQuantity / recall.totalQuantity) * 100);

  return (
    <div className="pb-24">
      <PageHeader title="召回详情" showBack />

      <div className="gradient-header px-4 pb-6">
        <div className="flex items-center gap-2 mb-2">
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
        <h2 className="text-lg font-bold mb-1">{recall.vaccineName}</h2>
        <p className="font-mono text-sm text-white/80">批号：{recall.batchNo}</p>
      </div>

      <div className="px-4 -mt-4">
        <div className="card mb-3">
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <FileText size={16} className="text-primary-500" />
            召回原因
          </h3>
          <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{recall.reason}</p>
        </div>

        <div className="card mb-3">
          <div className="grid grid-cols-3 gap-2 text-center mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-600">涉事接种点</p>
              <p className="text-lg font-bold text-blue-700">{recall.affectedPoints}</p>
            </div>
            <div className="p-2 bg-orange-50 rounded-lg">
              <p className="text-xs text-orange-600">召回总数</p>
              <p className="text-lg font-bold text-orange-700">{recall.totalQuantity}</p>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <p className="text-xs text-green-600">已封存</p>
              <p className="text-lg font-bold text-green-700">{recall.sealedQuantity}</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>封存进度</span>
              <span>{confirmedCount}/{recall.confirmations.length} 接种点已确认 · {progressPercent}%</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-400 to-red-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {batch && (
          <div
            onClick={() => navigate(`/batches/${batch.id}`)}
            className="card mb-3 card-hover cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Package size={20} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">关联批次</p>
                  <p className="text-xs text-gray-500">{batch.manufacturer}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-400" />
            </div>
          </div>
        )}

        <div className="card mb-3">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-primary-500" />
            接种点确认状态
          </h3>
          <div className="space-y-3">
            {recall.confirmations.map((conf) => (
              <div
                key={conf.id}
                className="p-3 bg-gray-50 rounded-xl"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900">{conf.pointName}</p>
                      <StatusBadge status={conf.status === 'confirmed' ? 'normal' : 'pending'}>
                        {conf.status === 'confirmed' ? '已确认' : '待确认'}
                      </StatusBadge>
                    </div>
                    {conf.status === 'confirmed' ? (
                      <div className="text-xs text-gray-500 space-y-0.5">
                        <p className="flex items-center gap-1">
                          <CheckCircle size={11} className="text-green-500" />
                          封存数量：{conf.sealedQuantity} 支
                        </p>
                        <p className="flex items-center gap-1">
                          <User size={11} />
                          操作人：{conf.operator}
                        </p>
                        <p className="flex items-center gap-1">
                          <Clock size={11} />
                          确认时间：{conf.confirmedAt?.slice(5, 16)}
                        </p>
                        {conf.remark && (
                          <p className="text-gray-400">备注：{conf.remark}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={11} />
                        等待接种点确认封存
                      </p>
                    )}
                  </div>
                  {conf.status === 'pending' && (
                    <button
                      onClick={() => handleOpenConfirm(conf.pointId, conf.pointName)}
                      className="px-3 py-1.5 rounded-full bg-primary-50 text-primary-600 text-xs font-medium flex items-center gap-1 hover:bg-primary-100 transition-colors"
                    >
                      <Plus size={12} />
                      确认封存
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Send size={16} className="text-primary-500" />
            召回通知记录
          </h3>
          <div className="space-y-2">
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <Send size={14} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">召回通知已发送</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  已向 {recall.affectedPoints} 个接种点发送召回通知
                </p>
                <p className="text-xs text-gray-400 mt-1">{recall.initiatedAt}</p>
              </div>
            </div>
            {recall.confirmations
              .filter((c) => c.status === 'confirmed')
              .map((conf) => (
                <div key={conf.id} className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle size={14} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {conf.pointName} 已确认封存
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      封存 {conf.sealedQuantity} 支 · {conf.operator}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{conf.confirmedAt}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {showConfirmModal && selectedPoint && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center animate-fade-in">
          <div className="bg-white rounded-t-3xl w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">确认封存</h3>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              接种点：<span className="font-semibold text-gray-900">{selectedPoint.name}</span>
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                封存数量（支）<span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={sealedQuantity}
                onChange={(e) => setSealedQuantity(e.target.value)}
                placeholder="请输入封存数量"
                className="input-field"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                备注说明
              </label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="请输入备注信息（可选）"
                rows={3}
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-600 font-medium transition-colors hover:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={handleConfirmRecall}
                className="flex-1 py-3 rounded-xl bg-primary-500 text-white font-medium transition-colors hover:bg-primary-600 shadow-md"
              >
                确认封存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecallDetailPage;
