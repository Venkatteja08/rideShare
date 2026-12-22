import { useState, useContext } from "react";
import { Link, useNavigate,useLocation } from "react-router-dom";
import {AuthContext} from "../context/AuthContext";

import { API_URL } from "../config/api";

function Login() {

    const { login } = useContext(AuthContext);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();


    const location = useLocation();

    const from = location.state?.from;

    async function handleLogin(e) {
        e.preventDefault();

        const loginData = {
            email,
            password
        }

        try {
            
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method : "POST",

                headers : {
                    "Content-Type" : "application/json"
                } ,
                
                body : JSON.stringify(loginData)
            })

            const data = await response.json();
            

            if(!response.ok) {
                throw new Error(data.message)
            }

            login(data.user, data.token);

            alert(data.message);


            navigate(from || "/", {
                state: from?.state,
                replace: true
            });
        }
        catch(err) {
            setError(err.message);
        }
    }

    return (
        <div className="login-page">

            <div className="login-card">

                <h2>Welcome Back</h2>
                <p>Login to continue your journey</p>

                <form onSubmit={handleLogin}>

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button type="submit" className="submit-login">
                        Login
                    </button>

                </form>

                <p className="register-text">
                    Don't have an account?{" "}
                    <Link to="/register">Sign Up</Link>
                </p>

            </div>

        </div>
    );
}

export default Login;