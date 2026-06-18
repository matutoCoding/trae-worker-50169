import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Combine,
  Split,
  Layers,
  User,
  CalendarDays,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Scissors,
  Link2,
  Clock,
  MapPin,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';

const OccupancyPage = () => {
  const navigate = useNavigate();
  const { occupancyBlocks, appointments, mergeOccupancy, splitOccupancy, cancelAppointment } = useAppStore();
  const [activeTab, setActiveTab] = useState<'merged' | 'mergeable' | 'timeline'>('merged');
  const [selectedAppointments, setSelectedAppointments] = useState<string[]>([]);

  const mergeableAppointments = appointments.filter(
    (a) => !a.occupancyBlockId && a.status === 'booked'
  );

  const samePersonGroups = mergeableAppointments.reduce((acc, apt) => {
    const key = apt.idCard;
    if (!acc[key]) acc[key] = [];
    acc[key].push(apt);
    return acc;
  }, {} as Record<string, typeof appointments>);

  const eligibleForMerge = Object.values(samePersonGroups).filter((g) => g.length >= 2);

  const handleSelectApt = (id: string) => {
    setSelectedAppointments((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleMerge = () => {
    if (selectedAppointments.length < 2) {
      alert('请至少选择2个预约进行合并');
      return;
    }
    const first = appointments.find((a) => a.id === selectedAppointments[0]);
    const allSamePerson = selectedAppointments.every(
      (id) => appointments.find((a) => a.id === id)?.idCard === first?.idCard
    );
    if (!allSamePerson) {
      alert('只能合并同一接种者的预约');
      return;
    }
    mergeOccupancy(selectedAppointments);
    setSelectedAppointments([]);
    alert('预约已成功合并为整段占用！');
  };

  const handleSplitBlock = (blockId: string, cancelFromId: string) => {
    if (confirm('确定要从该针次开始拆分吗？此针及之后的所有预约都将被取消，时段将被释放。')) {
      splitOccupancy(blockId, cancelFromId);
    }
  };

  const handleCancelAppointment = (id: string) => {
    if (confirm('确定取消该预约吗？')) {
      cancelAppointment(id);
    }
  };

  return (
    <div className="pb-24">
      <PageHeader
        title="占用合并拆分"
        rightContent={
          <button
            onClick={() => navigate('/occupancy/view')}
            className="px-3 py-1.5 rounded-full bg-primary-50 text-primary-600 text-sm font-medium flex items-center gap-1"
          >
            <Layers size={16} />
            时间轴
          </button>
        }
      />

      <div className="px-4 pt-3">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('merged')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'merged'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Link2 size={16} />
            已合并
            {occupancyBlocks.filter((b) => b.status === 'active').length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'merged' ? 'bg-white/20' : 'bg-primary-100 text-primary-600'
                }`}
              >
                {occupancyBlocks.filter((b) => b.status === 'active').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('mergeable')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'mergeable'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Combine size={16} />
            可合并
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'timeline'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Layers size={16} />
            时间轴
          </button>
        </div>

        {activeTab === 'merged' && (
          <div>
            {occupancyBlocks.length > 0 ? (
              <div className="space-y-3">
                {occupancyBlocks.map((block) => (
                  <div key={block.id} className="card animate-fade-in">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Link2 size={16} className="text-primary-500" />
                          <span className="font-semibold text-gray-900">
                            {block.recipientName}
                          </span>
                          <StatusBadge status={block.isMerged ? 'active' : block.status}>
                            {block.isMerged ? '合并中' : block.status === 'split' ? '已拆分' : '已完成'}
                          </StatusBadge>
                        </div>
                        <p className="text-xs text-gray-500">
                          {block.recipientIdCard.replace(/(\d{6})\d{8}(\d{4})/, '$1********$2')} ·{' '}
                          {block.phone}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl mb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500">占用区间</p>
                          <p className="text-sm font-bold text-primary-700">
                            {block.startDate.slice(5)} ~ {block.endDate.slice(5)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">疫苗</p>
                          <p className="text-sm font-bold text-primary-700">
                            {block.vaccineName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">针次</p>
                          <p className="text-sm font-bold text-primary-700">
                            {block.totalDoses}针
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {block.appointments
                        .filter((a) => a.status === 'booked')
                        .map((apt, idx) => (
                          <div
                            key={apt.id}
                            className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-600">
                                {idx + 1}
                              </div>
                              <div>
                                <p className="text-sm text-gray-800">
                                  {apt.date.slice(5)} {apt.time}
                                </p>
                                <p className="text-xs text-gray-500">{apt.pointName}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <StatusBadge status={apt.status}>
                                {apt.status === 'booked' ? '已预约' : apt.status}
                              </StatusBadge>
                              {block.isMerged && apt.status === 'booked' && (
                                <button
                                  onClick={() => handleSplitBlock(block.id, apt.id)}
                                  className="p-1.5 rounded-lg bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors"
                                  title="从此针开始拆分，取消此针及后续预约"
                                >
                                  <Scissors size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      {block.appointments.filter((a) => a.status === 'cancelled').length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <p className="text-xs text-gray-400">
                            已取消 {block.appointments.filter((a) => a.status === 'cancelled').length} 针
                          </p>
                        </div>
                      )}
                    </div>

                    {block.isMerged && (
                      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                        <AlertCircle size={14} className="text-orange-500" />
                        <p className="text-xs text-gray-500 flex-1">
                          点击某针次的剪刀按钮，将取消该针及之后的所有预约，释放后续时段
                        </p>
                        <button
                          onClick={() => handleSplitBlock(block.id, block.appointmentIds[0])}
                          className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-medium flex items-center gap-1 hover:bg-red-100 transition-colors"
                        >
                          <Split size={12} />
                          全部取消
                        </button>
                      </div>
                    )}

                    {block.splitAt && (
                      <p className="mt-2 text-xs text-gray-400">
                        拆分时间：{block.splitAt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Link2 size={36} />}
                title="暂无合并占用记录"
                description="在「可合并」标签中选择多个同一接种者的预约进行合并"
              />
            )}
          </div>
        )}

        {activeTab === 'mergeable' && (
          <div>
            {selectedAppointments.length > 0 && (
              <div className="card mb-3 bg-gradient-to-r from-green-50 to-teal-50 border border-green-200 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-green-800">
                      已选择 {selectedAppointments.length} 个预约
                    </p>
                    <p className="text-xs text-green-600">请确保为同一接种者的连续预约</p>
                  </div>
                  <button
                    onClick={handleMerge}
                    disabled={selectedAppointments.length < 2}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-bold flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-md active:scale-95 transition-all"
                  >
                    <Combine size={16} />
                    合并占用
                  </button>
                </div>
              </div>
            )}

            {eligibleForMerge.length > 0 ? (
              <div className="space-y-4">
                {eligibleForMerge.map((group, gIdx) => (
                  <div key={gIdx} className="card">
                    <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-100">
                      <User size={16} className="text-primary-500" />
                      <span className="font-semibold text-gray-900">{group[0].recipientName}</span>
                      <span className="text-xs text-gray-500">
                        ({group.length}个可合并预约)
                      </span>
                      <Combine size={14} className="text-green-500 ml-auto" />
                    </div>
                    <div className="space-y-2">
                      {group.map((apt) => {
                        const isSelected = selectedAppointments.includes(apt.id);
                        return (
                          <div
                            key={apt.id}
                            onClick={() => handleSelectApt(apt.id)}
                            className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-primary-50 border-2 border-primary-400'
                                : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                                  isSelected
                                    ? 'bg-primary-500 border-primary-500'
                                    : 'border-gray-300'
                                }`}
                              >
                                {isSelected && (
                                  <CheckCircle2 size={14} className="text-white" />
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800">
                                  💉 {apt.vaccineName} · 第{apt.doseNumber}/{apt.totalDoses}针
                                </p>
                                <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                                  <span className="flex items-center gap-0.5">
                                    <CalendarDays size={11} />
                                    {apt.date.slice(5)}
                                  </span>
                                  <span className="flex items-center gap-0.5">
                                    <Clock size={11} />
                                    {apt.time}
                                  </span>
                                  <span className="flex items-center gap-0.5">
                                    <MapPin size={11} />
                                    {apt.pointName.slice(0, 8)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Combine size={36} />}
                title="暂无可合并的预约"
                description="同一接种者连续多针预约才能进行合并占用"
              />
            )}

            {mergeableAppointments.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">
                  所有独立预约 ({mergeableAppointments.length})
                </h3>
                <div className="space-y-2">
                  {mergeableAppointments
                    .filter(
                      (a) =>
                        !eligibleForMerge.flat().some((e) => e.id === a.id)
                    )
                    .map((apt) => {
                      const isSelected = selectedAppointments.includes(apt.id);
                      return (
                        <div
                          key={apt.id}
                          className="card flex items-center justify-between"
                        >
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {apt.recipientName} · {apt.vaccineName}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {apt.date} {apt.time} · {apt.pointName}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleSelectApt(apt.id)}
                              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                                isSelected
                                  ? 'bg-primary-500 text-white'
                                  : 'bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-600'
                              }`}
                            >
                              {isSelected ? '已选' : '选择'}
                            </button>
                            <button
                              onClick={() => handleCancelAppointment(apt.id)}
                              className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div
            onClick={() => navigate('/occupancy/view')}
            className="card card-hover cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Layers size={18} className="text-primary-500" />
                  占用时间轴视图
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  可视化查看所有占用区间及合并状态
                </p>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OccupancyPage;
