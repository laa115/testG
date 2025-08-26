import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api';
import { useAuthStore } from '../store/auth';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const setUser = useAuthStore(state => state.setUser);

  const { data: response } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authApi.me(),
    retry: false,
    refetchOnWindowFocus: false
  });

  useEffect(() => {
    if (response?.data?.user) {
      setUser(response.data.user);
    }
  }, [response, setUser]);

  return <>{children}</>;
};
