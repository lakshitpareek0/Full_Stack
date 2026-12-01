import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <Link to="/" className="font-bold">CampusLoop</Link>
        <nav className="flex gap-5 text-sm" aria-label="Footer">
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/lost-and-found">Lost &amp; Found</Link>
        </nav>
      </div>
    </footer>
  );
}
