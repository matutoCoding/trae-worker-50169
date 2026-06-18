import { useNavigate } from 'react-router-dom';
import {
  Package,
  AlertTriangle,
  Syringe,
  Thermometer,
  Search,
  Bell,
  ChevronRight,
  Layers,
  Route,
  CalendarClock,
  Combine,
  TrendingUp,
} from 'lucide-react';
import { useAppStore } from '@/store';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';

const HomePage = () => {
  const navigate = useNavigate();
  const { vaccineBatches, recallOrders, appointments, alerts, markAlertRead } = useAppStore();

  const stats = {
    totalBatches: vaccineBatches.length,
    recalling: recallOrders.filter((r) => r.status === 'processing').length,
    todayVaccinations: appointments.filter(
      (a) => a.date === new Date().toISOString().slice(0, 10) && a.status === 'booked'
    ).length,
    warningCount: vaccineBatches.filter((b) => b.status === 'warning').length,
  };

  const quickActions = [
    { icon: Package, label: '批次登记', path: '/batches/register', color: 'bg-blue-100 text-blue-600' },
    { icon: Search, label: '批号反查', path: '/recall', color: 'bg-green-100 text-green-600' },
    { icon: Route, label: '流向追踪', path: '/recall', color: 'bg-purple-100 text-purple-600' },
    { icon: AlertTriangle, label: '发起召回', path: '/recall/initiate', color: 'bg-red-100 text-red-600' },
    { icon: CalendarClock, label: '接种排期', path: '/schedule', color: 'bg-orange-100 text-orange-600' },
    { icon: Combine, label: '合并占用', path: '/occupancy', color: 'bg-indigo-100 text-indigo-600' },
    { icon: Thermometer, label: '温度记录', path: '/batches', color: 'bg-teal-100 text-teal-600' },
    { icon: Layers, label: '占用拆分', path: '/occupancy/view', color: 'bg-pink-100 text-pink-600' },
  ];

  const recentBatches = vaccineBatches.slice(0, 3);
  const unreadAlerts = alerts.filter((a) => !a.read).slice(0, 3);

  const getSeverityColor = (severity: string) => {
    if (severity === 'danger') return 'bg-red-50 border-red-100';
    if (severity === 'warning') return 'bg-orange-50 border-orange-100';
    return 'bg-blue-50 border-blue-100';
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'danger') return <AlertTriangle size={18} className="text-red-500" />;
    if (severity === 'warning') return <AlertTriangle size={18} className="text-orange-500" />;
    return <Bell size={18} className="text-blue-500" />;
  };

  return (
    <div className="pb-24">
      <div className="gradient-header pt-3 pb-16 px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-white/80">疾控疫苗冷链管理</p>
            <h1 className="text-xl font-bold mt-0.5">您好，管理员 👋</h1>
          </div>
          <div className="relative">
            <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
              <Bell size={22} />
            </button>
            {alerts.filter((a) => !a.read).length > 0 && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-400 rounded-full border-2 border-primary-600" />
            )}
          </div>
        </div>

        <div
          onClick={() => navigate('/recall')}
          className="bg-white/10 backdrop-blur rounded-2xl p-3 mt-2 flex items-center gap-3 cursor-pointer hover:bg-white/15 transition-colors"
        >
          <Search size={18} className="text-white/70" />
          <span className="text-sm text-white/70">输入疫苗批号进行反查追踪...</span>
        </div>
      </div>

      <div className="px-4 -mt-10">
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            title="疫苗批次"
            value={stats.totalBatches}
            icon={<Package size={20} />}
            color="blue"
            trend={<><TrendingUp size={12} /> 本月新增5批</>}
            onClick={() => navigate('/batches')}
          />
          <StatCard
            title="召回进行中"
            value={stats.recalling}
            icon={<AlertTriangle size={20} />}
            color="red"
            onClick={() => navigate('/recall')}
          />
          <StatCard
            title="今日接种"
            value={stats.todayVaccinations}
            icon={<Syringe size={20} />}
            color="green"
            onClick={() => navigate('/schedule')}
          />
          <StatCard
            title="临期预警"
            value={stats.warningCount}
            icon={<Thermometer size={20} />}
            color="orange"
            onClick={() => navigate('/batches')}
          />
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title mb-0">快捷入口</h2>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map(({ icon: Icon, label, path, color }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white shadow-card hover:shadow-card-hover transition-all active:scale-95"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon size={22} />
                </div>
                <span className="text-xs text-gray-600 font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {unreadAlerts.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="section-title mb-0 flex items-center gap-2">
                预警通知
                <span className="text-xs font-normal bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                  {unreadAlerts.length}条
                </span>
              </h2>
            </div>
            <div className="space-y-2">
              {unreadAlerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => {
                    markAlertRead(alert.id);
                    if (alert.type === 'temperature' && alert.relatedId) {
                      navigate(`/batches/${alert.relatedId}`);
                    } else if (alert.type === 'recall' && alert.relatedId) {
                      navigate(`/recall/${alert.relatedId}`);
                    }
                  }}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${getSeverityColor(
                    alert.severity
                  )} cursor-pointer transition-all active:scale-[0.99]`}
                >
                  {getSeverityIcon(alert.severity)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{alert.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                      {alert.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{alert.timestamp}</p>
                  </div>
                  <ChevronRight size={16} className="text-gray-400 mt-0.5" />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title mb-0">最近批次</h2>
            <button
              onClick={() => navigate('/batches')}
              className="text-sm text-primary-600 font-medium flex items-center gap-0.5"
            >
              查看全部 <ChevronRight size={16} />
            </button>
          </div>
          <div className="space-y-2">
            {recentBatches.map((batch) => (
              <div
                key={batch.id}
                onClick={() => navigate(`/batches/${batch.id}`)}
                className="card card-hover cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-semibold text-gray-900">
                      {batch.batchNo}
                    </span>
                    <StatusBadge status={batch.status}>
                      {batch.status === 'normal'
                        ? '正常'
                        : batch.status === 'warning'
                        ? '临期'
                        : batch.status === 'recalled'
                        ? '召回'
                        : '过期'}
                    </StatusBadge>
                  </div>
                  <p className="text-sm text-gray-600">{batch.vaccineName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    效期至 {batch.expiryDate}
                  </p>
                </div>
                <ChevronRight size={20} className="text-gray-300" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
