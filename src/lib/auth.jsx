import React, { createContext, useContext, useState } from "react";
import { useGetMe, getGetMeQueryKey } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
const AuthContext = createContext(undefined);
export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => {
        const t = localStorage.getItem("Authorization");
        return t ? t.replace("Bearer ", "") : null;
    });
    const queryClient = useQueryClient();
    const { data: user, isLoading } = useGetMe({
        query: {
            enabled: !!token,
            queryKey: getGetMeQueryKey(),
            retry: false,
        }
    });
    const login = (newToken, newUser) => {
        localStorage.setItem("Authorization", `Bearer ${newToken}`);
        setToken(newToken);
        queryClient.setQueryData(getGetMeQueryKey(), newUser);
    };
    const logout = () => {
        localStorage.removeItem("Authorization");
        setToken(null);
        queryClient.setQueryData(getGetMeQueryKey(), null);
        window.location.href = "/login";
    };
    return (<AuthContext.Provider value={{ token, user: user || null, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>);
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
