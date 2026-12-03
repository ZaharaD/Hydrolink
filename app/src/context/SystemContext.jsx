import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api.js';

const SystemContext = createContext(null);

export const useSystem = () => {
  const context = useContext(SystemContext);
  if (!context) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
};

export const SystemProvider = ({ children }) => {
  const [systemData, setSystemData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mockMode, setMockMode] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(3000);

  const fetchSystemData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiService.getSystemStatus();
      setSystemData(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    apiService.setMockMode(mockMode);
    fetchSystemData();
    
    const interval = setInterval(fetchSystemData, refreshInterval);
    return () => clearInterval(interval);
  }, [mockMode, refreshInterval, fetchSystemData]);

  const triggerPompe = async () => {
    const result = await apiService.triggerPompe();
    if (result.success) {
      await fetchSystemData();
    }
    return result;
  };

  const setVanne = async (active) => {
    const result = await apiService.setVanne(active);
    if (result.success) {
      await fetchSystemData();
    }
    return result;
  };

  const setProgramme = async (heure, minute, duree) => {
    const result = await apiService.setProgramme(heure, minute, duree);
    if (result.success) {
      await fetchSystemData();
    }
    return result;
  };

  const disableProgramme = async () => {
    const result = await apiService.disableProgramme();
    if (result.success) {
      await fetchSystemData();
    }
    return result;
  };

  const updateSeuils = async (seuils) => {
    const result = await apiService.updateSeuils(seuils);
    if (result.success) {
      await fetchSystemData();
    }
    return result;
  };

  const toggleMockMode = () => {
    setMockMode(prev => !prev);
  };

  const value = {
    systemData,
    loading,
    error,
    mockMode,
    refreshInterval,
    setRefreshInterval,
    triggerPompe,
    setVanne,
    setProgramme,
    disableProgramme,
    updateSeuils,
    toggleMockMode,
    refreshData: fetchSystemData,
    connectionInfo: apiService.getConnectionInfo()
  };

  return (
    <SystemContext.Provider value={value}>
      {children}
    </SystemContext.Provider>
  );
};
