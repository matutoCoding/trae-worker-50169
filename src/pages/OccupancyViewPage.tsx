import { useMemo } from 'react';
import { Layers, Link2, CalendarDays, Clock, User, MapPin, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';

const OccupancyViewPage = () => {
  const { occupancyBlocks, appointments } = useAppStore();

  const days = useMemo(() => {
    const result = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      result.push(d.toISOString().slice(0, 10));
    }
    return result;
  }, []);

  const allOccupancies = useMemo(() => {
    const merged = occupancyBlocks
      .filter((b) => b.status === 'active' || b.status === 'split')
      .map((b) => ({
        id: b.id,
        name: b.recipientName,
        idCard: b.recipientIdCard,
        vaccine: b.vaccineName,
        startDate: b.startDate,
        endDate: b.endDate,
        isMerged: b.isMerged,
        status: b.status,
        color: b.isMerged ? 'primary' : 'gray',
        type: 'block' as const,
      }));

    const single = appointments
      .filter((a) => !a.occupancyBlockId && a.status === 'booked')
      .map((a) => ({
        id: a.id,
        name: a.recipientName,
        idCard: a.idCard,
        vaccine: a.vaccineName,
        startDate: a.date,
        endDate: a.date,
        isMerged: false,
        status: a.status,
        color: 'teal',
        type: 'single' as const,
      }));

    return [...merged, ...single].sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [occupancyBlocks, appointments]);

  const getBarPosition = (start: string, end: string) => {
    const startIdx = days.findIndex((d) => d === start);
    const endIdx = days.findIndex((d) => d === end);
    if (startIdx === -1) return { left: 0, width: 0 };
    const left = (startIdx / days.length) * 100;
    const width = ((Math.max(endIdx, startIdx) - startIdx + 1) / days.length) * 100;
    return { left, width: Math.max(width, 5) };
  };

  const getBarColor = (color: string, isMerged: boolean) => {
    if (isMerged) return 'bg-gradient-to-r from-primary-400 to-primary-600';
    if (color === 'teal') return 'bg-gradient-to-r from-teal-400 to-teal-600';
    return 'bg-gradient-to-r from-gray-400 to-gray-500';
  };

  return (
    <div className="pb-8">
      <PageHeader title="占用时间轴" showBack />

      <div className="px-4 pt-3">
        <div className="card mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Layers size={18} className="text-primary-500" />
            <h3 className="font-semibold text-gray-900">占用区间总览</h3>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2.5 bg-primary-50 rounded-xl">
              <p className="text-xs text-primary-600">合并占用</p>
              <p className="text-lg font-bold text-primary-700">
                {occupancyBlocks.filter((b) => b.isMerged).length}
              </p>
            </div>
            <div className="p-2.5 bg-teal-50 rounded-xl">
              <p className="text-xs text-teal-600">独立预约</p>
              <p className="text-lg font-bold text-teal-700">
                {appointments.filter((a) => !a.occupancyBlockId && a.status === 'booked').length}
              </p>
            </div>
            <div className="p-2.5 bg-orange-50 rounded-xl">
              <p className="text-xs text-orange-600">已拆分</p>
              <p className="text-lg font-bold text-orange-700">
                {occupancyBlocks.filter((b) => b.status === 'split').length}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-3 px-1">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-gradient-to-r from-primary-400 to-primary-600" />
            <span className="text-xs text-gray-600">合并占用</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-gradient-to-r from-teal-400 to-teal-600" />
            <span className="text-xs text-gray-600">独立预约</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-gradient-to-r from-orange-400 to-orange-500 opacity-60" />
            <span className="text-xs text-gray-600">已拆分</span>
          </div>
        </div>

        <div className="card overflow-x-auto">
          <div style={{ minWidth: '600px' }}>
            <div className="flex border-b border-gray-100 pb-2 mb-3">
              <div className="w-32 flex-shrink-0" />
              <div className="flex-1 flex">
                {days.map((d, idx) => {
                  const isToday = d === new Date().toISOString().slice(0, 10);
                  return (
                    <div
                      key={d}
                      className="flex-1 text-center"
                      style={{ minWidth: `${100 / days.length}%` }}
                    >
                      <p
                        className={`text-[10px] ${
                          isToday ? 'text-primary-600 font-bold' : 'text-gray-400'
                        }`}
                      >
                        {['一', '二', '三', '四', '五', '六', '日'][new Date(d).getDay() === 0 ? 6 : new Date(d).getDay() - 1]}
                      </p>
                      <p
                        className={`text-xs font-semibold ${
                          isToday ? 'text-primary-600' : 'text-gray-600'
                        }`}
                      >
                        {d.slice(8, 10)}
                      </p>
                      {isToday && (
                        <div className="w-1 h-1 rounded-full bg-primary-500 mx-auto mt-0.5" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {allOccupancies.map((item, rowIdx) => {
                const { left, width } = getBarPosition(item.startDate, item.endDate);
                return (
                  <div key={item.id} className="flex items-center py-1">
                    <div className="w-32 flex-shrink-0 pr-3">
                      <div className="flex items-center gap-1.5">
                        <User size={12} className="text-gray-400" />
                        <p className="text-xs font-medium text-gray-700 truncate">
                          {item.name}
                        </p>
                      </div>
                      <p className="text-[10px] text-gray-400 truncate">{item.vaccine.slice(0, 8)}</p>
                    </div>
                    <div className="flex-1 relative h-9 bg-gray-50 rounded-lg overflow-hidden">
                      {days.map((_, idx) => (
                        <div
                          key={idx}
                          className="absolute top-0 bottom-0 border-l border-gray-100"
                          style={{ left: `${(idx / days.length) * 100}%` }}
                        />
                      ))}
                      <div
                        className={`absolute top-1/2 -translate-y-1/2 h-7 rounded-lg ${getBarColor(
                          item.color,
                          item.isMerged
                        )} ${item.status === 'split' ? 'opacity-50' : ''} flex items-center px-2 shadow-md transition-all hover:shadow-lg`}
                        style={{ left: `${left}%`, width: `${width}%` }}
                      >
                        {item.isMerged && (
                          <Link2 size={12} className="text-white mr-1 flex-shrink-0" />
                        )}
                        <span className="text-[10px] text-white font-semibold truncate">
                          {width > 15 ? `${item.startDate.slice(5)}~${item.endDate.slice(5)}` : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {allOccupancies.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-400">
                <Layers size={32} className="mx-auto mb-2 opacity-40" />
                暂无占用数据
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <AlertCircle size={16} className="text-orange-500" />
            占用详情列表
          </h3>
          {occupancyBlocks.map((block) => (
            <div key={block.id} className="card">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {block.isMerged ? (
                    <Link2 size={16} className="text-primary-500" />
                  ) : (
                    <CalendarDays size={16} className="text-gray-400" />
                  )}
                  <span className="font-semibold text-gray-900">{block.recipientName}</span>
                  <StatusBadge status={block.isMerged ? 'active' : block.status}>
                    {block.isMerged ? '合并占用' : block.status === 'split' ? '已拆分' : block.status}
                  </StatusBadge>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                <span className="flex items-center gap-0.5">
                  <CalendarDays size={11} />
                  {block.startDate.slice(5)} ~ {block.endDate.slice(5)}
                </span>
                <span className="flex items-center gap-0.5">
                  <Clock size={11} />
                  共{block.totalDoses}针
                </span>
                <span className="flex items-center gap-0.5">
                  <MapPin size={11} />
                  {block.appointments[0]?.pointName.slice(0, 6)}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {block.appointments.map((a, i) => (
                  <span
                    key={a.id}
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      a.status === 'booked'
                        ? 'bg-primary-100 text-primary-700'
                        : a.status === 'cancelled'
                        ? 'bg-gray-100 text-gray-500 line-through'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    第{i + 1}针 {a.date.slice(5)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OccupancyViewPage;
