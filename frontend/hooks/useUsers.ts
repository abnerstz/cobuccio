import { useQuery } from '@tanstack/react-query';
import { usersService } from '@/services/users.service';
import { useAuthStore } from '@/store/auth-store';

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.findAll(),
  });
};

export const useBalance = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: ['balance'],
    queryFn: () => usersService.getBalance(),
    enabled: isAuthenticated,
  });
};

export const useCurrentUser = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => usersService.getCurrentUser(),
    enabled: isAuthenticated || !!user,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};
