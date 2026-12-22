// import { useContext } from "react";
// import { Navigate } from "react-router-dom";
// import { AuthContext } from "../context/AuthContext";

// function ProtectedRoute({children}) {

//     const {user,token} = useContext(AuthContext);

//     if(!user || !token) {
        
//         return <Navigate to = "/login" replace/>;
//     }

//     return children;
// }

// export default ProtectedRoute;


import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function ProtectedRoute({ children }) {

    const { user, token } = useContext(AuthContext);

    const location = useLocation();

    if (!user || !token) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return children;
}

export default ProtectedRoute;