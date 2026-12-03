import { Link, useLocation } from 'react-router-dom';
import { Home, Sprout, BarChart3, Settings } from 'lucide-react';
import './Navigation.css';

const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Accueil' },
    { path: '/champ', icon: Sprout, label: 'Champ' },
    { path: '/rapports', icon: BarChart3, label: 'Rapports' },
    { path: '/parametres', icon: Settings, label: 'Paramètres' }
  ];

  return (
    <nav className="navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
          >
            <Icon size={24} />
            <span className="nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default Navigation;
