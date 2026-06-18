import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Save, CalendarDays, Factory, Archive, Thermometer } from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';

const BatchRegisterPage = () => {
  const navigate = useNavigate();
  const addBatch = useAppStore((s) => s.addBatch);

  const [formData, setFormData] = useState({
    batchNo: '',
    vaccineName: '',
    manufacturer: '',
    productionDate: '',
    expiryDate: '',
    totalQuantity: '',
    storageCondition: '2-8℃冷藏',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const vaccineOptions = [
    '新冠疫苗（灭活）',
    '新冠疫苗（mRNA）',
    '流感疫苗',
    'HPV九价疫苗',
    '百白破疫苗',
    '麻腮风疫苗',
    '乙肝疫苗',
    '肺炎疫苗',
  ];

  const storageOptions = ['2-8℃冷藏', '-20℃冷冻', '-70℃超低温', '室温保存'];

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.batchNo.trim()) {
      errors.batchNo = '请输入疫苗批号';
    }
    if (!formData.vaccineName) {
      errors.vaccineName = '请选择疫苗名称';
    }
    if (!formData.productionDate) {
      errors.productionDate = '请选择生产日期';
    }
    if (!formData.expiryDate) {
      errors.expiryDate = '请选择有效期';
    } else if (formData.productionDate && new Date(formData.expiryDate) <= new Date(formData.productionDate)) {
      errors.expiryDate = '有效期必须晚于生产日期';
    }
    const qty = parseInt(formData.totalQuantity);
    if (!formData.totalQuantity || isNaN(qty)) {
      errors.totalQuantity = '请输入疫苗数量';
    } else if (qty <= 0) {
      errors.totalQuantity = '疫苗数量必须大于 0';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const success = addBatch({
      batchNo: formData.batchNo.trim(),
      vaccineName: formData.vaccineName,
      manufacturer: formData.manufacturer.trim() || '未填写',
      productionDate: formData.productionDate,
      expiryDate: formData.expiryDate,
      totalQuantity: parseInt(formData.totalQuantity),
      status: 'normal',
      storageCondition: formData.storageCondition,
    });

    if (success) {
      alert('批次登记成功');
      navigate('/batches');
    }
  };

  return (
    <div className="pb-24">
      <PageHeader title="批次登记" showBack />

      <div className="px-4 pt-4">
        <div className="card mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white">
              <Package size={24} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">新批次登记</h2>
              <p className="text-xs text-gray-500">请准确填写疫苗批次信息</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Package size={18} className="text-primary-500" />
              基本信息
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                疫苗批号 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.batchNo}
                onChange={(e) => setFormData({ ...formData, batchNo: e.target.value })}
                placeholder="请输入疫苗批号"
                className="input-field font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                疫苗名称 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.vaccineName}
                onChange={(e) => setFormData({ ...formData, vaccineName: e.target.value })}
                className="input-field"
              >
                <option value="">请选择疫苗类型</option>
                {vaccineOptions.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                生产厂家
              </label>
              <div className="relative">
                <Factory size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={formData.manufacturer}
                  onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                  placeholder="请输入生产厂家"
                  className="input-field pl-11"
                />
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <CalendarDays size={18} className="text-primary-500" />
              日期信息
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  生产日期
                </label>
                <input
                  type="date"
                  value={formData.productionDate}
                  onChange={(e) => setFormData({ ...formData, productionDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  有效期至 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Archive size={18} className="text-primary-500" />
              库存与存储
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                总数量（支） <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.totalQuantity}
                onChange={(e) => setFormData({ ...formData, totalQuantity: e.target.value })}
                placeholder="请输入疫苗数量"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                存储条件
              </label>
              <div className="grid grid-cols-2 gap-2">
                {storageOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFormData({ ...formData, storageCondition: opt })}
                    className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
                      formData.storageCondition === opt
                        ? 'bg-primary-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <Thermometer size={14} />
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4">
          <button onClick={handleSubmit} className="btn-primary w-full py-3.5">
            <Save size={20} />
            提交登记
          </button>
        </div>
      </div>
    </div>
  );
};

export default BatchRegisterPage;
