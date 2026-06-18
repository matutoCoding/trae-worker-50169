import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, User, CheckCircle, XCircle } from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';
import StatCard from '@/components/StatCard';

const SchedulePage = () => {
  const { timeSlots, appointments, vaccinePoints } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedPoint, setSelectedPoint] = useState('all');
  const [activeTab, setActiveTab] = useState<'calendar' | 'appointments'>('calendar');

  const weekDays = useMemo(() => {
    const days = [];
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  const selectedDateStr = currentDate.toISOString().slice(0, 10);

  const filteredSlots = timeSlots.filter(
    (s) =>
      s.date === selectedDateStr &&
      (selectedPoint === 'all' || s.pointId === selectedPoint)
  );

  const todayAppointments = appointments.filter((a) => a.date === selectedDateStr);

  const stats = {
    totalSlots: filteredSlots.length,
    available: filteredSlots.filter((s) => s.status === 'available').length,
    partial: filteredSlots.filter((s) => s.status === 'partial').length,
    full: filteredSlots.filter((s) => s.status === 'full').length,
  };

  const prevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const nextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  const formatDateHeader = () => {
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth() + 1;
    return `${y}年${m}月`;
  };

  const getSlotBgColor = (status: string) => {
    if (status === 'available') return 'bg-green-50 border-green-200';
    if (status === 'partial') return 'bg-yellow-50 border-yellow-200';
    return 'bg-gray-100 border-gray-200';
  };

  const getSlotTextColor = (status: string) => {
    if (status === 'available') return 'text-green-700';
    if (status === 'partial') return 'text-yellow-700';
    return 'text-gray-500';
  };

  return (
    <div className="pb-24">
      <PageHeader title="接种排期" />

      <div className="px-4 pt-3">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'calendar'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            排期日历
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'appointments'
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            预约列表
            {todayAppointments.length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'appointments' ? 'bg-white/20' : 'bg-primary-100 text-primary-600'
                }`}
              >
                {todayAppointments.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'calendar' && (
          <>
            <div className="card mb-4">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={prevWeek}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ChevronLeft size={20} className="text-gray-600" />
                </button>
                <h3 className="font-bold text-gray-900">{formatDateHeader()}</h3>
                <button
                  onClick={nextWeek}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ChevronRight size={20} className="text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-1">
                {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
                  <div key={d} className="text-center text-xs text-gray-400 py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((d) => {
                  const isToday =
                    d.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
                  const isSelected =
                    d.toISOString().slice(0, 10) === selectedDateStr;
                  const daySlots = timeSlots.filter(
                    (s) => s.date === d.toISOString().slice(0, 10)
                  );
                  const hasAvailable = daySlots.some((s) => s.status !== 'full');

                  return (
                    <button
                      key={d.toISOString()}
                      onClick={() => setCurrentDate(d)}
                      className={`py-2 rounded-xl text-center transition-all relative ${
                        isSelected
                          ? 'bg-primary-500 text-white shadow-md'
                          : isToday
                          ? 'bg-primary-50 text-primary-600'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span className="text-sm font-semibold">{d.getDate()}</span>
                      {hasAvailable && !isSelected && (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <select
                value={selectedPoint}
                onChange={(e) => setSelectedPoint(e.target.value)}
                className="input-field"
              >
                <option value="all">全部接种点</option>
                {vaccinePoints.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-4 gap-2 mb-4">
              <StatCard title="全部时段" value={stats.totalSlots} icon={<Clock size={14} />} color="blue" />
              <StatCard title="充足" value={stats.available} icon={<CheckCircle size={14} />} color="green" />
              <StatCard title="紧张" value={stats.partial} icon={<Clock size={14} />} color="orange" />
              <StatCard title="约满" value={stats.full} icon={<XCircle size={14} />} color="red" />
            </div>

            {filteredSlots.length > 0 ? (
              <div className="space-y-2">
                {vaccinePoints
                  .filter((p) => selectedPoint === 'all' || p.id === selectedPoint)
                  .map((point) => {
                    const pointSlots = filteredSlots.filter((s) => s.pointId === point.id);
                    if (pointSlots.length === 0) return null;
                    return (
                      <div key={point.id} className="card">
                        <div className="flex items-center gap-2 mb-3">
                          <MapPin size={16} className="text-primary-500" />
                          <span className="font-semibold text-gray-900">{point.name}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {pointSlots.map((slot) => (
                            <div
                              key={slot.id}
                              className={`p-2.5 rounded-xl border ${getSlotBgColor(slot.status)} transition-all`}
                            >
                              <div className={`text-sm font-bold ${getSlotTextColor(slot.status)}`}>
                                {slot.startTime}
                              </div>
                              <div className={`text-xs ${getSlotTextColor(slot.status)} opacity-70`}>
                                {slot.endTime}
                              </div>
                              <div className="text-[10px] text-gray-500 mt-1">
                                {slot.booked}/{slot.capacity}
                              </div>
                              <div className="h-1 bg-gray-200 rounded-full mt-1 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    slot.status === 'full'
                                      ? 'bg-gray-400'
                                      : slot.status === 'partial'
                                      ? 'bg-yellow-500'
                                      : 'bg-green-500'
                                  }`}
                                  style={{ width: `${(slot.booked / slot.capacity) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <EmptyState
                icon={<Clock size={36} />}
                title="该日暂无排期"
                description="请选择其他日期或接种点"
              />
            )}
          </>
        )}

        {activeTab === 'appointments' && (
          <div>
            {todayAppointments.length > 0 ? (
              <div className="space-y-2">
                {todayAppointments.map((apt) => (
                  <div key={apt.id} className="card">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <User size={16} className="text-gray-500" />
                          <span className="font-semibold text-gray-900">
                            {apt.recipientName}
                          </span>
                          <StatusBadge status={apt.status}>
                            {apt.status === 'booked'
                              ? '已预约'
                              : apt.status === 'completed'
                              ? '已完成'
                              : '已取消'}
                          </StatusBadge>
                          {apt.occupancyBlockId && (
                            <span className="badge badge-info">合并占用</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          身份证：{apt.idCard.replace(/(\d{6})\d{8}(\d{4})/, '$1********$2')}
                        </p>
                      </div>
                    </div>
                    <div className="divider" />
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <MapPin size={14} className="text-gray-400" />
                        <span className="text-xs">{apt.pointName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Clock size={14} className="text-gray-400" />
                        <span className="text-xs">
                          {apt.date.slice(5)} {apt.time}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 p-2 bg-primary-50 rounded-lg">
                      <p className="text-xs text-primary-700">
                        💉 {apt.vaccineName} · 第 {apt.doseNumber}/{apt.totalDoses} 针
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<User size={36} />}
                title="当日暂无预约"
                description="请选择其他日期查看预约信息"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SchedulePage;
