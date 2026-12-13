
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${
      isActive
        ? 'text-indigo-400'
        : 'text-slate-300 hover:text-white'
    }`;

  return (
    <nav className="border-b border-slate-800 bg-slate-900 px-6 py-4">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <NavLink to="/" className="text-xl font-bold text-white">
          Eventify
        </NavLink>

        <div className="flex flex-wrap items-center gap-5">
          <NavLink to="/" className={linkClass}>
            Events
          </NavLink>

          <NavLink to="/my-bookings" className={linkClass}>
            My Bookings
          </NavLink>

          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
