function Navbar({ role, name, onLogout }) {
  return (
    <div className="navbar">
      <div className="navbar-brand">
        <div className="navbar-mark">M</div>
        <div>
          <div className="navbar-title">MessMate</div>
          <div className="navbar-subtitle">
            {role === "admin" ? "Mess Admin" : "Student"}{name ? ` · ${name}` : ""}
          </div>
        </div>
      </div>
      <button className="btn btn-ghost btn-sm" onClick={onLogout}>
        Logout
      </button>
    </div>
  );
}

export default Navbar;