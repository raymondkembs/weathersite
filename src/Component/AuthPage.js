import { useState } from "react";
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "../Style/AuthPage.css";

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState("");
  const navigate = useNavigate();
  const [success, setSuccess] = useState("");

const handleAuth = async (e) => {
  e.preventDefault();
  setError("");
  setSuccess("");
  setLoading(true);

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/bet");
    } else {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        balance: 50,
        createdAt: new Date()
      });

      // 👇 IMPORTANT: do NOT navigate
      setSuccess("Account created successfully! You can now log in.");
      setIsLogin(true);
      setEmail("");
      setPassword("");
    }
  } catch (err) {
    // setError(err.message);
    setError("Invalid username or password")
  }finally {
    setLoading(false); // 👈 stop loading no matter what
  }
};

  return (
    <>
  
    <div className="auth-page">

      {/* background glow */}
      <div className="auth-bg"></div>

      <div className="bg-circle circle-1"></div>
      <div className="bg-circle circle-2"></div>
      <div className="bg-circle circle-3"></div>

      <div className="bg-ring ring-1"></div>
      <div className="bg-ring ring-2"></div>

      <div className="auth-card">

        {/* left branding panel */}
        <div className="auth-side">
          <h1>WeatherBet</h1>
          <p>Predict. Play. Profit.</p>
          <span>A modern forecasting & prediction experience.</span>
        </div>

        {/* form panel */}
        <div className="auth-form-wrapper">

          <div className="auth-toggle">
            <button
              className={isLogin ? "active" : ""}
              onClick={() => setIsLogin(true)}
            >
              Login
            </button>

            <button
              className={!isLogin ? "active" : ""}
              onClick={() => setIsLogin(false)}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth} className="auth-form">
            <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit">
              {isLogin ? "Login" : "Sign Up"}
            </button>

            {/* {error && <p className="error">{error}</p>} */}
            {success && <div className="success-banner">{success}</div>}
            {error && <div className="error-banner">{error}</div>}
            {loading && <div className="loading-banner">Loading...</div>}
          </form>

        </div>
      </div>
    </div>
    </>
  );
}

export default AuthPage;