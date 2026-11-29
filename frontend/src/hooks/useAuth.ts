import { useQuery } from "@tanstack/react-query";
import api from "../api/axios";

export interface AuthUser {
  id: number;
  userName: string;
  email: string;
  phoneNumber: string;
}

function useAuth() {
  const { isLoading, data } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.get("/me");
      return res;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return { isLoading, data, user: data, isAuthenticated: !!data };
}

export default useAuth;