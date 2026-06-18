import { NavLink, useLocation } from 'react-router-dom';
import { Home, Package, Calendar, User, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store';
import { useEffect, useState } from 'react';

const BottomNav = () => {
  const unreadCount = useAppStore((s) => s.alerts.filter((a) => !a.read).length);
  const location = useLocation();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
  }, [location.pathname]);

  const navItems = [
    { to: '/', icon: Home, label: '首页' },
    { to: '/batches', icon: Package, label: '批次' },
    { to: '/schedule', icon: Calendar, label: '排期' },
    { to: '/occupancy', icon: AlertTriangle, label: '占用' },
    { to: '/profile', icon: User, label: '我的' },
  ];

  return (
    <nav
      className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 z-50 safe-bottom transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="flex justify-around items-center py-2 px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 min-w-[60px] rounded-xl transition-all duration-200 relative ${
                isActive
                  ? 'text-primary-600 bg-primary-50'
                  : 'text-gray-400 hover:text-gray-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                  {to === '/' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-xs mt-0.5 font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
