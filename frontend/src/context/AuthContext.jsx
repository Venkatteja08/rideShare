import { createContext,useState } from "react";
import { isTokenExpired } from "../utils/authUtils";
import { useEffect } from "react";
import { useCallback } from "react";


export const AuthContext = createContext(null);

export function AuthProvider( {children}) {

    const [user,setUser] = useState(() => {

        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");


        if (isTokenExpired(storedToken)) {
            return null;
        }

        return storedUser ? JSON.parse(storedUser) : null;
    })

    const [token,setToken] = useState(() => {
        
        return localStorage.getItem("token");
    });

    function login(userData,userToken) {

        localStorage.setItem("user", JSON.stringify(userData));

        localStorage.setItem("token",userToken);

        setUser(userData);
        setToken(userToken);
    }

    const logout = useCallback(() => {

        localStorage.removeItem("user");
        localStorage.removeItem("token");

        setUser(null);
        setToken(null);

    }, []);

    useEffect(() => {

        if (isTokenExpired(token)) {
            logout();
            return;
        }

        const interval = setInterval(() => {

            if (isTokenExpired(token)) {
                logout();
            }

        }, 1000);

        return () => clearInterval(interval);

    }, [token]);

    return (
        <AuthContext.Provider
            value={{user, token, login, logout}}
        >
            {children}
        </AuthContext.Provider>
    )
}