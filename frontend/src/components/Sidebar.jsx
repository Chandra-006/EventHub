
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Settings,
  LogOut,
  PlusCircle,
  QrCode,
  BarChart3,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const links = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'My Events', path: '/events', icon: CalendarDays },
  { name: 'Participants', path: '/participants', icon: Users },
  { name: 'QR Scanner', path: '/qr-scanner', icon: QrCode },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  const { organization, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 shrink-0 flex-col bg-slate-950 p-5 text-white">
      <h1 className="mb-10 text-2xl font-bold">
        Event<span className="text-indigo-400">Hub</span>
      </h1>

      <p className="mb-3 text-xs font-semibold uppercase text-slate-500">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/dashboard'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}

        <button
          onClick={() => navigate('/events/create')}
          className="mt-5 flex w-full items-center gap-3 rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold hover:bg-indigo-600"
        >
          <PlusCircle size={19} />
          Create Event
        </button>
      </nav>

      <div className="border-t border-slate-800 pt-5">
        <p className="truncate text-sm font-semibold">
          {organization?.organizationName}
        </p>
        <p className="truncate text-xs text-slate-400">
          {organization?.email}
        </p>

        <button
          onClick={handleLogout}
          className="mt-5 flex items-center gap-3 text-sm text-red-400 hover:text-red-300"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
