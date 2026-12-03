import { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';
import Card from '../components/Card';
import { Info, Clock, AlertTriangle, Wifi, HelpCircle, LogOut, User, MapPin, Mail } from 'lucide-react';
import './Parametres.css';

const Parametres = () => {
  const { systemData, setProgramme, disableProgramme, updateSeuils, connectionInfo } = useSystem();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const [programme, setProgrammeState] = useState({
    heure: systemData?.programme?.heure || 17,
    minute: systemData?.programme?.minute || 0,
    duree: systemData?.programme?.duree || 60,
    actif: systemData?.programme?.actif || false
  });

  const [seuils, setSeuilsState] = useState({
    pompe: systemData?.seuils?.pompe || 50,
    alerteCuveBas: systemData?.seuils?.alerteCuveBas || 20,
    alerteCuveHaut: systemData?.seuils?.alerteCuveHaut || 90,
    humiditeMin: systemData?.seuils?.humiditeMin || 40,
    humiditeMax: systemData?.seuils?.humiditeMax || 80
  });

  const handleProgrammeSave = async () => {
    const validation = authService.validateInput(programme, {
      heure: { required: true, type: 'number', min: 0, max: 23 },
      minute: { required: true, type: 'number', min: 0, max: 59 },
      duree: { required: true, type: 'number', min: 1, max: 120 }
    });

    if (!validation.isValid) {
      alert('Veuillez vérifier les valeurs du programme');
      return;
    }

    setSaving(true);
    await setProgramme(programme.heure, programme.minute, programme.duree);
    setSaving(false);
  };

  const handleProgrammeDisable = async () => {
    setSaving(true);
    await disableProgramme();
    setProgrammeState(prev => ({ ...prev, actif: false }));
    setSaving(false);
  };

  const handleSeuilsSave = async () => {
    const validation = authService.validateInput(seuils, {
      pompe: { required: true, type: 'number', min: 0, max: 100 },
      alerteCuveBas: { required: true, type: 'number', min: 0, max: 100 },
      alerteCuveHaut: { required: true, type: 'number', min: 0, max: 100 },
      humiditeMin: { required: true, type: 'number', min: 0, max: 100 },
      humiditeMax: { required: true, type: 'number', min: 0, max: 100 }
    });

    if (!validation.isValid) {
      alert('Veuillez vérifier les valeurs des seuils');
      return;
    }

    setSaving(true);
    await updateSeuils(seuils);
    setSaving(false);
  };

  const isConnected = systemData?.connected;

  return (
    <div className="parametres">
      <header className="parametres-header">
        <h1>Paramètres</h1>
        <button className="icon-button" title="Informations">
          <Info size={24} />
        </button>
      </header>

      <div className="parametres-content">
        <Card className="profile-card">
          <div className="profile-content">
            <div className="profile-avatar">
              <User size={32} />
            </div>
            <div className="profile-info">
              <h2 className="profile-name">Zahara Diallo</h2>
              <div className="profile-email flex items-center gap-sm">
                <Mail size={16} />
                zahara.diallo@gmail.com
              </div>
            </div>
          </div>
        </Card>

        <Card className="settings-card">
          <h2 className="section-title">
            <Clock size={20} />
            Horaires d'irrigation
          </h2>
          <div className="settings-form">
            <div className="form-row">
              <label className="form-label">Statut</label>
              <div className="form-toggle">
                <span className={`toggle-status ${programme.actif ? 'active' : 'inactive'}`}>
                  {programme.actif ? 'Actif' : 'Inactif'}
                </span>
              </div>
            </div>
            
            <div className="form-row">
              <label className="form-label">Heure</label>
              <input
                type="number"
                min="0"
                max="23"
                value={programme.heure}
                onChange={(e) => setProgrammeState(prev => ({ ...prev, heure: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>
            
            <div className="form-row">
              <label className="form-label">Minute</label>
              <input
                type="number"
                min="0"
                max="59"
                value={programme.minute}
                onChange={(e) => setProgrammeState(prev => ({ ...prev, minute: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>
            
            <div className="form-row">
              <label className="form-label">Durée (minutes)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={programme.duree}
                onChange={(e) => setProgrammeState(prev => ({ ...prev, duree: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>

            <div className="form-actions">
              <button
                className="btn btn-primary"
                onClick={handleProgrammeSave}
                disabled={saving || !isConnected}
              >
                {saving ? <span className="loading" /> : 'Enregistrer'}
              </button>
              {programme.actif && (
                <button
                  className="btn btn-outline"
                  onClick={handleProgrammeDisable}
                  disabled={saving || !isConnected}
                >
                  Désactiver
                </button>
              )}
            </div>
          </div>
        </Card>

        <Card className="settings-card">
          <h2 className="section-title">
            <AlertTriangle size={20} />
            Seuils d'alertes
          </h2>
          <div className="settings-form">
            <div className="form-row">
              <label className="form-label">Déclenchement pompe (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={seuils.pompe}
                onChange={(e) => setSeuilsState(prev => ({ ...prev, pompe: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>
            
            <div className="form-row">
              <label className="form-label">Alerte cuve bas (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={seuils.alerteCuveBas}
                onChange={(e) => setSeuilsState(prev => ({ ...prev, alerteCuveBas: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>
            
            <div className="form-row">
              <label className="form-label">Alerte cuve haut (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={seuils.alerteCuveHaut}
                onChange={(e) => setSeuilsState(prev => ({ ...prev, alerteCuveHaut: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>
            
            <div className="form-row">
              <label className="form-label">Humidité min (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={seuils.humiditeMin}
                onChange={(e) => setSeuilsState(prev => ({ ...prev, humiditeMin: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>
            
            <div className="form-row">
              <label className="form-label">Humidité max (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={seuils.humiditeMax}
                onChange={(e) => setSeuilsState(prev => ({ ...prev, humiditeMax: parseInt(e.target.value) }))}
                className="form-input"
                disabled={!isConnected}
              />
            </div>

            <div className="form-actions">
              <button
                className="btn btn-primary"
                onClick={handleSeuilsSave}
                disabled={saving || !isConnected}
              >
                {saving ? <span className="loading" /> : 'Enregistrer'}
              </button>
            </div>
          </div>
        </Card>

        <Card className="settings-card">
          <h2 className="section-title">
            <Wifi size={20} />
            Connexion des capteurs
          </h2>
          <div className="sensor-status">
            {isConnected ? (
              <div className="sensor-connected text-success flex items-center gap-sm">
                <span className="status-indicator status-indicator-active" />
                Tous les capteurs connectés
              </div>
            ) : (
              <div className="sensor-disconnected text-danger flex items-center gap-sm">
                <span className="status-indicator" />
                ESP32 déconnecté
              </div>
            )}
            <div className="connection-details text-xs text-secondary mt-sm">
              URL: {connectionInfo.baseUrl}
            </div>
          </div>
        </Card>

        <Card className="settings-card">
          <h2 className="section-title">Informations</h2>
          <div className="info-links">
            <button className="info-link">
              À propos du projet
            </button>
            <button className="info-link">
              <HelpCircle size={16} />
              Aide et support
            </button>
          </div>
        </Card>

        <button className="btn btn-danger logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          Se déconnecter
        </button>

        {!isConnected && (
          <Card className="alert-card">
            <p className="text-sm text-secondary">
              ESP32 déconnecté - Les modifications ne seront pas appliquées au système
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Parametres;
