import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../../features/authSlice';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutUser = () => {
    navigate('/');
    dispatch(logout());
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-white text-green-700 shadow-xs border border-slate-200/80'
        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition ${
      isActive
        ? 'bg-green-50 text-green-700 border border-green-200'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80 print:hidden">
      <nav className="flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 py-3 text-slate-800">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src="/logo.svg" alt="logo" className="h-9 w-auto" />
        </Link>

        {/* Center Pill Navigation (Desktop) */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-full border border-slate-200/70">
          <NavLink to="/app" end className={navLinkClass}>
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/app/interview-coach" className={navLinkClass}>
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
            <span>AI Interview Coach</span>
          </NavLink>

          <NavLink to="/app/outreach" className={navLinkClass}>
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <span>Cover Letter & Outreach</span>
          </NavLink>
        </div>

        {/* Right User Pill & Logout */}
        <div className="flex items-center gap-3">
          {user?.name && (
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200/80 pl-1.5 pr-3 py-1 rounded-full">
              <span className="size-7 rounded-full bg-green-600 text-white text-xs font-semibold flex items-center justify-center uppercase">
                {user.name.charAt(0)}
              </span>
              <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">
                {user.name}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={logoutUser}
            className="group flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-400 text-white text-sm font-medium rounded-full cursor-pointer active:scale-95 transition-all duration-200 shadow-xs"
          >
            <span>Logout</span>
            <svg className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Tab Bar */}
      <div className="flex md:hidden items-center gap-1.5 border-t border-slate-100 px-3 py-2 bg-slate-50/90">
        <NavLink to="/app" end className={mobileLinkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/app/interview-coach" className={mobileLinkClass}>
          Interview
        </NavLink>
        <NavLink to="/app/outreach" className={mobileLinkClass}>
          Outreach
        </NavLink>
      </div>
    </header>
  );
};

export default Navbar;