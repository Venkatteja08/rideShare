import { useContext, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";

export function useAuthFetch() {

    const { token, logout } = useContext(AuthContext);

    const authFetch = useCallback(async (url, options = {}) => {

        const headers = new Headers(options.headers);

        headers.set("Authorization", `Bearer ${token}`);

        const response = await fetch(url, {
            ...options,
            headers
        });

        if (response.status === 401) {
            logout();
            throw new Error("Session expired or invalid. Please log in again.");
        }

        return response;

    }, [token, logout]);

    return authFetch;
}