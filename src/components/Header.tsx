export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="/" className="site-logo">
          <span className="logo-icon">🏰</span>
          <span className="logo-text">
            <span className="brand">Chateau Chappell</span>
            <span className="title">Pantry to Plate</span>
          </span>
        </a>
        <nav className="site-nav">
          <a href="/">Recipes</a>
          <a href="/ingredients">My Pantry</a>
          <a href="/family">Family</a>
          <a href="/tips">Tips</a>
        </nav>
      </div>
    </header>
  );
}
