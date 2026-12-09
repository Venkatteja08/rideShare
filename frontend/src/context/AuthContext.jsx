import { createContext,useState } from "react";


export const AuthContext = createContext(null);

export function AuthProvider( {children}) {

    const [user,setUser] = useState(() => {

        const storedUser = localStorage.getItem("user");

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

    function logout() {

        localStorage.removeItem("user");
        
        localStorage.removeItem("token");

        setUser(null);
        setToken(null);
    }

    return (
        <AuthContext.Provider
            value={{user, token, login, logout}}
        >
            {children}
        </AuthContext.Provider>
    )
}