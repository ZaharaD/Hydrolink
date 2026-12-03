import { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import Card from '../components/Card';
import StatusCard from '../components/StatusCard';
import WaterLevel from '../components/WaterLevel';
import { Droplets, Settings, Calendar, CheckCircle, AlertCircle, Wifi, WifiOff, Bell, User } from 'lucide-react';
import hydrolinLogo from '../assets/hydrolin.png';
import './Dashboard.css';

const Dashboard = () => {
  const { systemData, loading, error, mockMode, toggleMockMode, connectionInfo } = useSystem();
  const [showConnectionInfo, setShowConnectionInfo] = useState(false);

  if (loading && !systemData) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="header-skeleton skeleton" />
        </div>
        <div className="dashboard-content">
          <div className="skeleton" style={{ height: '200px', borderRadius: '14px', marginBottom: '12px' }} />
          <div className="skeleton" style={{ height: '100px', borderRadius: '14px', marginBottom: '12px' }} />
          <div className="skeleton" style={{ height: '100px', borderRadius: '14px', marginBottom: '12px' }} />
        </div>
      </div>
    );
  }

  const isConnected = systemData?.connected;
  const isDemo = systemData?.source === 'mock';

  const getPompeStatus = () => {
    if (systemData?.pompeActive === null) return { text: 'Inconnu', status: 'normal' };
    if (systemData?.pompeActive) return { text: 'ON', status: 'success' };
    return { text: 'OFF', status: 'normal' };
  };

  const getVanneStatus = () => {
    if (systemData?.vanneActive === null) return { text: 'Inconnue', status: 'normal' };
    if (systemData?.vanneActive) return { text: 'Ouverte', status: 'success' };
    return { text: 'Fermée', status: 'normal' };
  };

  const getHumiditeStatus = () => {
    const humidite = systemData?.humiditeSol;
    if (humidite === null) return { text: '--', status: 'normal', label: 'Optimale' };
    if (humidite >= 60 && humidite <= 80) return { text: `${humidite}%`, status: 'success', label: 'Optimale' };
    if (humidite < 40) return { text: `${humidite}%`, status: 'danger', label: 'Critique' };
    if (humidite < 60) return { text: `${humidite}%`, status: 'warning', label: 'Faible' };
    return { text: `${humidite}%`, status: 'warning', label: 'Élevée' };
  };

  const humiditeStatus = getHumiditeStatus();
  const pompeStatus = getPompeStatus();
  const vanneStatus = getVanneStatus();

  const formatProchainArrosage = () => {
    if (!systemData?.programme?.actif) return 'Non programmé';
    const { heure, minute } = systemData.programme;
    const h = heure.toString().padStart(2, '0');
    const m = minute.toString().padStart(2, '0');
    return `Aujourd'hui ${h}:${m}`;
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <img src={hydrolinLogo} alt="HydroLink" className="app-logo" />
          <div>
            <h1 className="app-title">HydroLink</h1>
            <p className="app-subtitle">Irrigation intelligente</p>
          </div>
        </div>
        <div className="header-right">
          <button 
            className="icon-button"
            onClick={() => setShowConnectionInfo(!showConnectionInfo)}
            title={isConnected ? 'Connecté' : 'Déconnecté'}
          >
            {isConnected ? <Wifi size={20} /> : <WifiOff size={20} />}
          </button>
          <button className="icon-button" title="Notifications">
            <Bell size={20} />
          </button>
          <div className="user-avatar">
            <User size={20} />
          </div>
        </div>
      </header>

      {showConnectionInfo && (
        <Card className="connection-info">
          <div className="connection-details">
            <div className="connection-status">
              {isConnected ? (
                <span className="text-success flex items-center gap-sm">
                  <CheckCircle size={16} /> ESP32 Connecté
                </span>
              ) : (
                <span className="text-danger flex items-center gap-sm">
                  <AlertCircle size={16} /> ESP32 Déconnecté
                </span>
              )}
            </div>
            {isDemo && (
              <div className="demo-badge">
                Mode démonstration activé
              </div>
            )}
            <div className="connection-url">
              URL: {connectionInfo.baseUrl}
            </div>
            <button 
              className="btn btn-outline btn-sm"
              onClick={toggleMockMode}
            >
              {mockMode ? 'Désactiver' : 'Activer'} mode démo
            </button>
          </div>
        </Card>
      )}

      <div className="greeting">
        <h2>Bonjour Zahara</h2>
        {isConnected ? (
          <p className="system-status text-success flex items-center gap-sm">
            <CheckCircle size={16} /> Votre système fonctionne correctement
          </p>
        ) : (
          <p className="system-status text-danger flex items-center gap-sm">
            <AlertCircle size={16} /> ESP32 déconnecté - En attente de données
          </p>
        )}
      </div>

      <div className="dashboard-content">
        <Card className="water-card">
          <WaterLevel 
            percentage={systemData?.niveauEau}
            volume={systemData?.niveauEau ? Math.round(systemData.niveauEau * 10) : null}
            capacity={systemData?.capaciteCuve}
          />
        </Card>

        <div className="status-grid">
          <StatusCard 
            icon={Droplets}
            label="Humidité du sol"
            value={humiditeStatus.text}
            status={humiditeStatus.status}
            subtext={humiditeStatus.label}
          />
          <StatusCard 
            icon={Settings}
            label="Pompe"
            value={pompeStatus.text}
            status={pompeStatus.status}
            subtext={systemData?.pompeActive ? 'En fonctionnement' : 'À l\'arrêt'}
          />
          <StatusCard 
            icon={Droplets}
            label="Vanne d'irrigation"
            value={vanneStatus.text}
            status={vanneStatus.status}
          />
          <StatusCard 
            icon={Calendar}
            label="Prochain arrosage"
            value={formatProchainArrosage()}
            status="normal"
          />
        </div>

        {!isConnected && (
          <Card className="alert-card">
            <div className="alert-content">
              <AlertCircle size={24} className="text-danger" />
              <div>
                <h3>ESP32 non connecté</h3>
                <p className="text-sm text-secondary">
                  Vérifiez que l'ESP32 est allumé et connecté au réseau WiFi. 
                  Les données affichées sont en mode démonstration.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
