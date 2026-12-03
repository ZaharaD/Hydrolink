import { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import Card from '../components/Card';
import StatusCard from '../components/StatusCard';
import { ArrowLeft, MapPin, Sprout, Ruler, Thermometer, Droplets, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Champ.css';

const Champ = () => {
  const { systemData, loading, setVanne } = useSystem();
  const [vanneLoading, setVanneLoading] = useState(false);

  const handleVanneToggle = async (active) => {
    setVanneLoading(true);
    await setVanne(active);
    setVanneLoading(false);
  };

  if (loading && !systemData) {
    return (
      <div className="champ">
        <div className="skeleton" style={{ height: '200px', borderRadius: '14px', marginBottom: '12px' }} />
        <div className="skeleton" style={{ height: '100px', borderRadius: '14px', marginBottom: '12px' }} />
      </div>
    );
  }

  const isConnected = systemData?.connected;

  return (
    <div className="champ">
      <header className="champ-header">
        <Link to="/" className="back-button">
          <ArrowLeft size={24} />
        </Link>
        <h1>Mon Champ</h1>
        <MapPin size={24} className="text-secondary" />
      </header>

      <div className="champ-content">
        <Card className="field-banner">
          <div className="field-image">
            <div className="field-placeholder">
              <Sprout size={48} />
              <span>Champ agricole</span>
            </div>
          </div>
          <div className="field-location">
            <MapPin size={16} />
            {systemData?.localisation || 'Localisation non configurée'}
          </div>
        </Card>

        <div className="info-grid">
          <StatusCard 
            icon={Sprout}
            label="Culture"
            value={systemData?.culture || '--'}
            status="normal"
          />
          <StatusCard 
            icon={Ruler}
            label="Superficie"
            value={systemData?.superficie ? `${systemData.superficie} ha` : '--'}
            status="normal"
          />
          <StatusCard 
            icon={Thermometer}
            label="Température"
            value={systemData?.temperature ? `${systemData.temperature} °C` : '--'}
            status="normal"
          />
          <StatusCard 
            icon={Droplets}
            label="Humidité du sol"
            value={systemData?.humiditeSol ? `${systemData.humiditeSol}%` : '--'}
            status={systemData?.humiditeSol >= 60 && systemData?.humiditeSol <= 80 ? 'success' : 'warning'}
          />
        </div>

        <Card className="controls-card">
          <h2 className="card-title">Contrôles manuels</h2>
          <div className="control-buttons">
            <button 
              className="btn btn-primary control-btn"
              onClick={() => handleVanneToggle(true)}
              disabled={vanneLoading || !isConnected}
            >
              {vanneLoading ? <span className="loading" /> : <Droplets size={20} />}
              Arroser maintenant
            </button>
            <button 
              className="btn btn-danger control-btn"
              onClick={() => handleVanneToggle(false)}
              disabled={vanneLoading || !isConnected}
            >
              {vanneLoading ? <span className="loading" /> : <Droplets size={20} />}
              Fermer la vanne
            </button>
          </div>
          {!isConnected && (
            <p className="control-warning text-xs text-secondary">
              ESP32 déconnecté - Contrôles non disponibles
            </p>
          )}
        </Card>

        <Card className="map-card">
          <div className="map-header">
            <h2 className="card-title">Carte du champ</h2>
            <Link to="/parametres" className="view-all">
              Voir tout →
            </Link>
          </div>
          <div className="map-preview">
            <div className="map-placeholder">
              <Compass size={32} />
              <span>Carte interactive</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Champ;
