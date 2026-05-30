import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export const useDataFetch = (fetchFunction, sampleData, entityName = 'Data') => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchFunction();
      if (response.data && response.data.data) {
        setData(response.data.data);
      } else if (response.data) {
        setData(response.data);
      } else {
        setData(sampleData);
      }
    } catch (error) {
      console.error(`Failed to fetch ${entityName}:`, error);
      setError(`Unable to connect to server. Showing sample ${entityName}.`);
      setData(sampleData);
      toast.warning(`Using sample ${entityName} data. Backend connection issue.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, setData, loading, error, refetch: fetchData };
};

export default useDataFetch;