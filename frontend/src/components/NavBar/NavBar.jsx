import Eyebrow from "../Eyebrow/Eyebrow.jsx";

// Sticky top bar. Anything passed as children renders on the right-hand side.
export default function NavBar({ children, isAdmin, onAdminChange }) {
  return (
    <header className="topbar">
      <div className="topbar_inner">
        <Eyebrow>SL Green · Network Systems Request Portal</Eyebrow>
        {children}
        <div className="topbar_admin">
          <input
            id="is-admin"
            type="checkbox"
            checked={isAdmin}
            onChange={(e) => onAdminChange(e.target.checked)}
          />
          <label htmlFor="is-admin">Is Admin</label>
        </div>
      </div>
    </header>
  );
}
