import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';
import useAuthStore from '../store/authStore.js';

const useBootstrapAuth = () => {
  const [loading, setLoading] = useState(true);
  const { token, setAuth, logout } = useAuthStore();

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        setAuth(data.data.user, token);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [logout, setAuth, token]);

  return { loading };
};

export default useBootstrapAuth;
