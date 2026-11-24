import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSession } from "../auth/AuthContext";

export function Header() {
  const { user, cart, signOut } = useSession();
  const navigate = useNavigate();
  const itemCount = cart?.items.reduce((total, line) => total + line.quantity, 0) ?? 0;

  return (
    <header className="site-header">
      <div className="notice" role="note">
        Fictional store for a Claude Code workshop. Nothing here is real: no real products, orders
        or payments.
      </div>
      <div className="header-bar">
        <Link to="/" className="brand" aria-label="VoltShop Demo home">
          <span className="brand-mark" aria-hidden="true">
            ⚡
          </span>
          VoltShop <span className="brand-demo">Demo</span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Shop
          </NavLink>
          <NavLink to="/cart">Cart{user ? ` (${itemCount})` : ""}</NavLink>
          {user && <NavLink to="/orders">My orders</NavLink>}
          {user?.is_admin && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <button
              type="button"
              className="link-button"
              onClick={() => {
                signOut();
                navigate("/");
              }}
            >
              Sign out {user.name.split(" ")[0]}
            </button>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
