import Eyebrow from "../Eyebrow/Eyebrow.jsx";

// Sticky top bar. Anything passed as children renders on the right-hand side.
export default function NavBar({ children }) {
  return (
    <header className="topbar">
      <div className="topbar_inner">
        <Eyebrow>SL Green · Network Systems Request Portal</Eyebrow>
        {children}
      </div>
    </header>
  );
}
