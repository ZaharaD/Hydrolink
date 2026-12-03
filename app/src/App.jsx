import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SystemProvider } from './context/SystemContext';
import Dashboard from './pages/Dashboard';
import Champ from './pages/Champ';
import Rapports from './pages/Rapports';
import Parametres from './pages/Parametres';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';
import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <SystemProvider>
                  <div className="app">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/champ" element={<Champ />} />
                      <Route path="/rapports" element={<Rapports />} />
                      <Route path="/parametres" element={<Parametres />} />
                    </Routes>
                    <Navigation />
                  </div>
                </SystemProvider>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
