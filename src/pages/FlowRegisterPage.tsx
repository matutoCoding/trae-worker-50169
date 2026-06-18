import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, MapPin, Send, Save, Factory, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';

const FlowRegisterPage = () => {
  const navigate = useNavigate();
  const { vaccineBatches, vaccinePoints, addFlowRecord } = useAppStore();

  const [formData, setFormData] = useState({
    batchId: '',
    pointId: '',
    quantity: '',
    fromLocation: '市疾控中心冷库',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const availableBatches = vaccineBatches.filter(
    (b) => b.status === 'normal' && b.totalQuantity - b.usedQuantity > 0
  );

  const selectedBatch = vaccineBatches.find((b) => b.id === formData.batchId);
  const availableQuantity = selectedBatch
    ? selectedBatch.totalQuantity - selectedBatch.usedQuantity
    : 0;

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.batchId) {
      errors.batchId = '请选择疫苗批次';
    }
    if (!formData.pointId) {
      errors.pointId = '请选择接种点';
    }
    const qty = parseInt(formData.quantity);
    if (!formData.quantity || isNaN(qty)) {
      errors.quantity = '请输入分发数量';
    } else if (qty <= 0) {
      errors.quantity = '分发数量必须大于 0';
    } else if (selectedBatch && qty > availableQuantity) {
      errors.quantity = `库存不足，当前可用 ${availableQuantity} 支`;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const success = addFlowRecord({
      batchId: formData.batchId,
      pointId: formData.pointId,
      quantity: parseInt(formData.quantity),
      fromLocation: formData.fromLocation,
    });

    if (success) {
      alert('流向登记成功');
      navigate('/recall');
    }
  };

  return (
    <div className="pb-24">
      <PageHeader title="流向登记" showBack />

      <div className="px-4 pt-4">
        <div className="card mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white">
              <Send size={24} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">疫苗流向登记</h2>
              <p className="text-xs text-gray-500">登记疫苗发往接种点的流向记录</p>
            </div>
          </div>
        </div>

        {availableBatches.length === 0 && (
          <div className="card mb-4 bg-orange-50 border border-orange-200">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-800">暂无可分发的批次</p>
                <p className="text-xs text-orange-600 mt-0.5">
                  请先登记疫苗批次并确保有可用库存
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Package size={18} className="text-primary-500" />
              选择疫苗批次
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                疫苗批次 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.batchId}
                onChange={(e) => {
                  setFormData({ ...formData, batchId: e.target.value, quantity: '' });
                  setFormErrors({ ...formErrors, batchId: '', quantity: '' });
                }}
                className={`input-field ${formErrors.batchId ? 'border-red-400' : ''}`}
              >
                <option value="">请选择疫苗批次</option>
                {availableBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batchNo} - {b.vaccineName} (可用: {b.totalQuantity - b.usedQuantity}支)
                  </option>
                ))}
              </select>
              {formErrors.batchId && (
                <p className="text-xs text-red-500 mt-1">{formErrors.batchId}</p>
              )}
            </div>

            {selectedBatch && (
              <div className="p-3 bg-blue-50 rounded-xl space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">疫苗名称</span>
                  <span className="font-medium text-gray-900">{selectedBatch.vaccineName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">生产厂家</span>
                  <span className="font-medium text-gray-900">{selectedBatch.manufacturer}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">有效期至</span>
                  <span className="font-medium text-gray-900">{selectedBatch.expiryDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">可用库存</span>
                  <span className="font-bold text-green-600">{availableQuantity} 支</span>
                </div>
              </div>
            )}
          </div>

          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <MapPin size={18} className="text-primary-500" />
              选择接种点
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                发往接种点 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.pointId}
                onChange={(e) => {
                  setFormData({ ...formData, pointId: e.target.value });
                  setFormErrors({ ...formErrors, pointId: '' });
                }}
                className={`input-field ${formErrors.pointId ? 'border-red-400' : ''}`}
              >
                <option value="">请选择接种点</option>
                {vaccinePoints.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} - {p.district}
                  </option>
                ))}
              </select>
              {formErrors.pointId && (
                <p className="text-xs text-red-500 mt-1">{formErrors.pointId}</p>
              )}
            </div>

            {formData.pointId && (
              <div className="p-3 bg-gray-50 rounded-xl">
                {vaccinePoints
                  .filter((p) => p.id === formData.pointId)
                  .map((p) => (
                    <div key={p.id} className="space-y-1">
                      <p className="text-sm font-medium text-gray-900">{p.name}</p>
                      <p className="text-xs text-gray-500">地址：{p.address}</p>
                      <p className="text-xs text-gray-500">
                        联系人：{p.contact} · {p.phone}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Factory size={18} className="text-primary-500" />
              分发信息
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                发出地点
              </label>
              <input
                type="text"
                value={formData.fromLocation}
                onChange={(e) => setFormData({ ...formData, fromLocation: e.target.value })}
                className="input-field"
                placeholder="请输入发出地点"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                分发数量（支） <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => {
                  setFormData({ ...formData, quantity: e.target.value });
                  setFormErrors({ ...formErrors, quantity: '' });
                }}
                placeholder="请输入分发数量"
                className={`input-field ${formErrors.quantity ? 'border-red-400' : ''}`}
              />
              {formErrors.quantity && (
                <p className="text-xs text-red-500 mt-1">{formErrors.quantity}</p>
              )}
              {selectedBatch && !formErrors.quantity && (
                <p className="text-xs text-gray-400 mt-1">
                  最大可分发：{availableQuantity} 支
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4">
          <button
            onClick={handleSubmit}
            disabled={availableBatches.length === 0}
            className="btn-primary w-full py-3.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={20} />
            提交登记
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlowRegisterPage;
