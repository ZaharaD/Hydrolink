import './WaterLevel.css';

const WaterLevel = ({ percentage, volume, capacity }) => {
  const getColor = () => {
    if (percentage >= 60) return '#16A34A';
    if (percentage >= 30) return '#F59E0B';
    return '#EF4444';
  };

  const displayPercentage = percentage !== null ? percentage : '--';
  const displayVolume = volume !== null ? `${volume} L` : '-- L';
  const displayCapacity = capacity !== null ? `${capacity} L` : '-- L';

  return (
    <div className="water-level">
      <div className="water-tank">
        <div 
          className="water-fill"
          style={{ 
            height: `${percentage || 0}%`,
            background: getColor()
          }}
        />
        <div className="water-percentage">{displayPercentage}%</div>
      </div>
      <div className="water-info">
        <div className="water-label">Niveau d'eau</div>
        <div className="water-value" style={{ color: getColor() }}>
          {displayPercentage}%
        </div>
        <div className="water-volume">
          ≈ {displayVolume} sur {displayCapacity}
        </div>
      </div>
    </div>
  );
};

export default WaterLevel;
