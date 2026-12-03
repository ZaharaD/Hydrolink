import { useSystem } from '../context/SystemContext';

export const useSystemData = () => {
  const { systemData, loading, error, refreshData } = useSystem();

  return {
    data: systemData,
    loading,
    error,
    refresh: refreshData
  };
};
