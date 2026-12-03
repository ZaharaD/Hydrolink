import { useState, useEffect } from 'react';
import { useSystem } from '../context/SystemContext';
import { apiService } from '../services/api';
import Card from '../components/Card';
import StatusCard from '../components/StatusCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Clock, Leaf, ArrowUp, Calendar } from 'lucide-react';
import './Rapports.css';

const Rapports = () => {
  const { systemData, loading } = useSystem();
  const [selectedFilter, setSelectedFilter] = useState('eau');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [chartData, setChartData] = useState([]);

  const filters = [
    { id: 'eau', label: 'Eau' },
    { id: 'humidite', label: 'Humidité' },
    { id: 'pump', label: 'Pompe' },
    { id: 'irrigation', label: 'Arrosage' }
  ];

  const periods = [
    { id: '7days', label: '7 derniers jours' },
    { id: '30days', label: '30 derniers jours' },
    { id: '3months', label: '3 derniers mois' }
  ];

  const loadChartData = async () => {
    const data = await apiService.getHistorique(selectedFilter, selectedPeriod);
    setChartData(data);
  };

  useEffect(() => {
    loadChartData();
  }, [selectedFilter, selectedPeriod]);

  const getChartColor = () => {
    switch (selectedFilter) {
      case 'eau':
        return '#16A34A';
      case 'humidite':
        return '#3B82F6';
      case 'pump':
        return '#F59E0B';
      case 'irrigation':
        return '#8B5CF6';
      default:
        return '#16A34A';
    }
  };

  const getChartLabel = () => {
    switch (selectedFilter) {
      case 'eau':
        return 'Consommation (L)';
      case 'humidite':
        return 'Humidité (%)';
      case 'pump':
        return 'Durée (min)';
      case 'irrigation':
        return 'Cycles';
      default:
        return 'Valeur';
    }
  };

  const getConsumptionChange = () => {
    if (chartData.length < 2) return null;
    const last = chartData[chartData.length - 1].valeur;
    const prev = chartData[chartData.length - 2].valeur;
    const change = ((last - prev) / prev * 100).toFixed(0);
    return { value: Math.abs(change), positive: change >= 0 };
  };

  const consumptionChange = getConsumptionChange();

  if (loading && !systemData) {
    return (
      <div className="rapports">
        <div className="skeleton" style={{ height: '200px', borderRadius: '14px', marginBottom: '12px' }} />
      </div>
    );
  }

  const isConnected = systemData?.connected;

  return (
    <div className="rapports">
      <header className="rapports-header">
        <h1>Rapports</h1>
        <select 
          className="period-select"
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
        >
          {periods.map(period => (
            <option key={period.id} value={period.id}>{period.label}</option>
          ))}
        </select>
      </header>

      <div className="rapports-content">
        <div className="filter-tabs">
          {filters.map(filter => (
            <button
              key={filter.id}
              className={`filter-tab ${selectedFilter === filter.id ? 'filter-tab-active' : ''}`}
              onClick={() => {
                setSelectedFilter(filter.id);
                loadChartData();
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <Card className="chart-card">
          <div className="chart-header">
            <div>
              <h2 className="card-title">
                {selectedFilter === 'eau' ? 'Consommation d\'eau' : 
                 selectedFilter === 'humidite' ? 'Humidité du sol' :
                 selectedFilter === 'pump' ? 'Utilisation pompe' : 'Cycles d\'arrosage'}
              </h2>
              {selectedFilter === 'eau' && consumptionChange && (
                <div className="consumption-change">
                  <span className="consumption-value">
                    {chartData.length > 0 ? chartData[chartData.length - 1].valeur : 0} L
                  </span>
                  <span className={`consumption-trend ${consumptionChange.positive ? 'trend-up' : 'trend-down'}`}>
                    {consumptionChange.positive ? '↑' : '↓'} +{consumptionChange.value}%
                  </span>
                </div>
              )}
            </div>
          </div>
          
          {chartData.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748B"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#64748B"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    label={{ value: getChartLabel(), angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="valeur" 
                    stroke={getChartColor()}
                    strokeWidth={2}
                    dot={{ fill: getChartColor(), strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="chart-empty">
              <p className="text-secondary">Aucune donnée disponible</p>
            </div>
          )}
        </Card>

        <div className="summary-grid">
          <StatusCard 
            icon={Clock}
            label="Temps d'arrosage total"
            value={systemData?.tempsArrosageTotal || '--'}
            status="normal"
          />
          <StatusCard 
            icon={Leaf}
            label="Économie d'eau"
            value={systemData?.economieEau ? `≈ ${systemData.economieEau}%` : '--'}
            status="success"
          />
        </div>

        <Card className="activity-card">
          <div className="activity-header">
            <h2 className="card-title">Activité récente</h2>
            <button className="view-all">Voir tout →</button>
          </div>
          <div className="activity-list">
            {systemData?.programme?.actif ? (
              <div className="activity-item">
                <div className="activity-icon">
                  <Clock size={20} />
                </div>
                <div className="activity-content">
                  <div className="activity-title">Arrosage automatique effectué</div>
                  <div className="activity-time">Aujourd'hui {systemData.programme.heure}:00</div>
                </div>
              </div>
            ) : (
              <div className="activity-item">
                <div className="activity-icon">
                  <Calendar size={20} />
                </div>
                <div className="activity-content">
                  <div className="activity-title">Aucune activité récente</div>
                  <div className="activity-time">Programme désactivé</div>
                </div>
              </div>
            )}
          </div>
        </Card>

        {!isConnected && (
          <Card className="alert-card">
            <p className="text-sm text-secondary">
              ESP32 déconnecté - Données historiques non disponibles en mode déconnecté
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Rapports;
