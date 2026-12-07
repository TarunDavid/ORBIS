import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import api from '../api';
import { clearPlatformProfile, getPlatformProfile } from '../lib/platformAuth';

const NAV_ITEMS: { to: string; label: string; roles?: string[] }[] = [
  { to: '/dashboard-learner', label: 'Analytics' },
  { to: '/catalog', label: 'Catalog' },
  { to: '/pathways', label: 'Pathways' },
  { to: '/assistant', label: 'AI Assistant' },
  { to: '/virtual-lab', label: 'Virtual Lab' },
  { to: '/content-studio', label: 'Studio', roles: ['trainer', 'admin'] },
  { to: '/edge', label: 'Edge Sync' },
];

/** Header for the competency platform (separate from the student Header). */
const PlatformHeader = () => {
  const navigate = useNavigate();
  const profile = getPlatformProfile();
  const items = NAV_ITEMS.filter((i) => !i.roles || (profile && i.roles.includes(profile.role)));

  const handleLogout = async () => {
    try {
      await api.post('core/logout/');
    } catch {
      /* session may already be gone */
    }
    clearPlatformProfile();
    navigate('/login');
  };

  return (
    <header className="header-bar">
      <div className="header-inner gap-4">
        <div className="header-left shrink-0">
          <button
            onClick={() => navigate('/dashboard-learner')}
            className="header-logo-btn"
            aria-label="Go to Analytics"
          >
            <span className="header-logo-text">ORBIS</span>
            <span className="neon-dot header-online-dot" title="Offline-ready"></span>
          </button>
        </div>

        <nav className="hidden lg:flex items-center gap-1 min-w-0 overflow-x-auto" aria-label="Platform">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap transition-colors ${
                  isActive ? 'text-cobalt bg-cobalt/10' : 'text-gray-600 hover:text-cobalt hover:bg-cobalt/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-right flex items-center gap-2 shrink-0">
          <div className="header-avatar-btn cursor-default" title={profile?.department || ''}>
            <div className="header-avatar bg-cobalt">
              <User size={16} className="text-white" />
            </div>
            <div className="header-user-info">
              <span className="header-user-name">{profile?.username}</span>
              <span className="header-user-grade capitalize">{profile?.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="header-sync-btn clay-btn bg-white text-structural flex items-center gap-1"
            title="Sign out"
          >
            <LogOut size={14} />
            <span className="header-sync-label font-bold tracking-wide">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default PlatformHeader;
