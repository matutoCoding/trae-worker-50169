import { User, Settings, Bell, Shield, HelpCircle, LogOut, ChevronRight, Package, AlertTriangle, Calendar, Layers, FileText, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { vaccineBatches, recallOrders, appointments, occupancyBlocks } = useAppStore();

  const menuItems = [
    { icon: Package, label: '我的批次', path: '/batches', count: vaccineBatches.length, color: 'bg-blue-100 text-blue-600' },
    { icon: AlertTriangle, label: '召回管理', path: '/recall', count: recallOrders.length, color: 'bg-red-100 text-red-600' },
    { icon: Calendar, label: '接种排期', path: '/schedule', count: null, color: 'bg-orange-100 text-orange-600' },
    { icon: Layers, label: '占用管理', path: '/occupancy', count: occupancyBlocks.length, color: 'bg-purple-100 text-purple-600' },
  ];

  const settingsItems = [
    { icon: Bell, label: '消息通知' },
    { icon: Shield, label: '隐私安全' },
    { icon: HelpCircle, label: '帮助中心' },
    { icon: Settings, label: '系统设置' },
  ];

  return (
    <div className="pb-24">
      <div className="gradient-header pt-6 pb-16 px-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
            <User size={32} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">疾控管理员</h2>
            <p className="text-sm text-white/80 mt-0.5">北京市疾控中心</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/20">
                <Building2 size={10} className="inline mr-1" />
                管理员权限
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-10">
        <div className="grid grid-cols-4 gap-2">
          <StatCard title="批次总数" value={vaccineBatches.length} icon={<Package size={16} />} color="blue" />
          <StatCard title="召回进行" value={recallOrders.filter(r => r.status === 'processing').length} icon={<AlertTriangle size={16} />} color="red" />
          <StatCard title="今日预约" value={appointments.filter(a => a.date === new Date().toISOString().slice(0, 10)).length} icon={<Calendar size={16} />} color="green" />
          <StatCard title="合并占用" value={occupancyBlocks.filter(b => b.isMerged).length} icon={<Layers size={16} />} color="purple" />
        </div>

        <div className="card mt-4 overflow-hidden p-0">
          <h3 className="font-semibold text-gray-900 px-4 pt-4">功能入口</h3>
          <div className="divider" />
          <div className="divide-y divide-gray-50">
            {menuItems.map(({ icon: Icon, label, path, count, color }) => (
              <div
                key={label}
                onClick={() => navigate(path)}
                className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon size={18} />
                  </div>
                  <span className="text-sm font-medium text-gray-800">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {count !== null && (
                    <span className="text-xs text-gray-400">{count}条</span>
                  )}
                  <ChevronRight size={18} className="text-gray-300" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card mt-3 overflow-hidden p-0">
          <h3 className="font-semibold text-gray-900 px-4 pt-4">系统设置</h3>
          <div className="divider" />
          <div className="divide-y divide-gray-50">
            {settingsItems.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gray-100 text-gray-600">
                    <Icon size={18} />
                  </div>
                  <span className="text-sm font-medium text-gray-800">{label}</span>
                </div>
                <ChevronRight size={18} className="text-gray-300" />
              </div>
            ))}
          </div>
        </div>

        <div className="card mt-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gray-100 text-gray-500">
              <FileText size={18} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">关于系统</p>
              <p className="text-xs text-gray-400">疾控疫苗冷链管理 v1.0.0</p>
            </div>
          </div>
          </div>

        <button className="w-full mt-4 py-3.5 rounded-full border border-gray-200 text-gray-500 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
          <LogOut size={18} />
          退出登录
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
