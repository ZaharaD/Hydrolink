import './StatusCard.css';

const StatusCard = ({ icon: Icon, label, value, status = 'normal', subtext }) => {
  const getStatusClass = () => {
    switch (status) {
      case 'success':
        return 'status-success';
      case 'warning':
        return 'status-warning';
      case 'danger':
        return 'status-danger';
      default:
        return 'status-normal';
    }
  };

  return (
    <div className={`status-card ${getStatusClass()}`}>
      <div className="status-card-icon">
        {Icon && <Icon size={24} />}
      </div>
      <div className="status-card-content">
        <div className="status-card-label">{label}</div>
        <div className="status-card-value">{value}</div>
        {subtext && <div className="status-card-subtext">{subtext}</div>}
      </div>
    </div>
  );
};

export default StatusCard;
