import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { API_URL } from "../config/api";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleRegister(e) {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            setError("Enter a valid 10-digit mobile number");
            return;
        }

        setError("");

        const userData = {
            name,
            email,
            password,
            phone: phone.trim()
        }


        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method : "POST",

                headers : {
                    "Content-Type" : "application/json"
                },

                body : JSON.stringify(userData)
            });

             const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message);
            }
            
            alert(data.message);

            navigate("/login");
        }
        catch(err){
            setError(err.message);
        }
    }

    return (
        <div className="login-page">

            <div className="login-card">

                <h2>Create Account</h2>
                <p>Join RideShare and start your journey</p>

                <form onSubmit={handleRegister}>

                    <div className="form-group">
                        <label>Full Name</label>

                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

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
                        <label>Phone Number</label>

                        <input
                            type="tel"
                            placeholder="Enter your mobile number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            pattern="[6-9][0-9]{9}"
                            maxLength={10}
                            title="Enter a valid 10-digit Indian mobile number"
                            required
                        />
                    </div>



                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Confirm Password</label>

                        <input
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>



                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button type="submit" className="submit-login">
                        Sign Up
                    </button>

                </form>

                <p className="register-text">
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
                </p>

            </div>

        </div>
    );
}

export default Register;