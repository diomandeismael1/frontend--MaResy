import { Link } from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import { logout } from "../features/auth/authSlice";
import logo from "../assets/logo.png";

function Navbar() {

  const { isAuthenticated, user, role } =
    useSelector((state) => state.auth);

  const dispatch = useDispatch();

  function handleLogout() {
    dispatch(logout());
  }

  return (
    <nav className="bg-white shadow-md px-8 py-4 flex justify-between items-center">

      {/* LOGO */}

      <Link
        to="/"
        className="text-2xl font-bold text-rose-500 font-['Pacifico',_cursive]"
      >
        <img src={logo} alt="Logo" className="h-10 w-25" />
      </Link>

      {/* NAVIGATION */}

      <div className="flex items-center gap-5">

        <Link
          to="/"
          className="hover:text-rose-500 transition"
        >
          Accueil
        </Link>

        {
          isAuthenticated && (
            <Link
              to="/dashboard"
              className="hover:text-rose-500 transition"
            >
              Admin
            </Link>
          )
        }
        
        {/* <Link
          to="/dashboard"
          className="hover:text-rose-500 transition"
        >
          Tableau de bord
        </Link> */}

        {/* SI NON CONNECTÉ */}

        {!isAuthenticated && (
          <>
            <Link
              to="/login"
              className="hover:text-rose-500 transition"
            >
              Se connecter
            </Link>
            <Link
              to="/register"
              className="bg-rose-500 text-white px-4 py-2 rounded-xl hover:bg-rose-600 transition"
            >
              Inscription
            </Link>
          </>
        )}

        {/* SI CONNECTÉ */}

        {isAuthenticated && (
          <>
            <span className="text-slate-600">
              Bonjour {user?.first_name}
            </span>
            <Link to="/profile">
                Profile
              </Link>

            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 font-medium"
            >
              
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;