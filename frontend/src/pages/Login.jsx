import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleLogin(e) {
        e.preventDefault();

        const loginData = {
            email,
            password
        }

        try {
            
            const response = await fetch("http://localhost:5000/api/auth/login", {
                method : "POST",

                headers : {
                    "Content-Type" : "application/json"
                } ,
                
                body : JSON.stringify(loginData)
            })

            const data = await response.json();
            console.log(data);

            if(!response.ok) {
                throw new Error(data.message)
            }

            localStorage.setItem("token",data.token)

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            )
            alert(data.message);

            navigate("/dashboard");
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