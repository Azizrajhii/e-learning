import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import "./Login.css";
import {
  Award,
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ScanFace,
  Users,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PublicClientApplication } from "@azure/msal-browser";
import { config } from "./config";
import MicrosoftIcon from "./assets/MicrosoftIcon.png";
import LogoSopra from "./../UserComponents/images/LS.png";
import FaceIDAnimation from "./FaceIDAnimation"; 

export default function LoginPage() {
  const [showFaceID, setShowFaceID] = useState(false);
  const closeFaceID = useCallback(() => setShowFaceID(false), []);
  const [theme, setTheme] = useState(localStorage.getItem("theme-mode") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const [rememberMe, setRememberMe] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [msalInstance, setMsalInstance] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem("token");
  }, []);

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      document.getElementById("email").value = rememberedEmail;
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    const initializeMsal = async () => {
      const instance = new PublicClientApplication({
        auth: {
          clientId: config.appId,
          redirectUri: config.redirectUri,
          authority: config.authority,
        },
        cache: {
          cacheLocation: "sessionStorage",
          storeAuthStateInCookie: false,
        },
      });

      await instance.initialize();
      setMsalInstance(instance);
    };

    initializeMsal();
  }, []);

  const loginWithMicrosoft = async () => {
    if (isLoggingIn || !msalInstance) return;
    setIsLoggingIn(true);
  
    try {
      if (msalInstance.getAllAccounts().length > 0) {
        await msalInstance.logoutPopup();
      }
  
      const response = await msalInstance.loginPopup({
        scopes: config.scopes,
        prompt: "login",
      });
  
      const accessToken = response.accessToken;
  
      // Récupérer les informations du compte Microsoft
      const account = msalInstance.getAllAccounts()[0];
  
      console.log("User Info from Microsoft:");
      console.log("Email:", account.username);
      console.log("Display Name:", account.name);
  
      const userResponse = await fetch(
        "/api/user/microsoft-login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            email: account.username, 
            firstName: account.idTokenClaims.given_name, 
            lastName: account.idTokenClaims.family_name,
            displayName: account.name
          }),
        }
      );
  
      const result = await userResponse.json();
      if (userResponse.ok) {
        navigate("/SkillShareHub");
        localStorage.setItem("token", result.token);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Login Microsoft échoué:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };
  
  const onSubmit = async (data) => {
    try {
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", data.email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }
      const response = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (response.ok) {
        if(result.role === "salarie"){
          navigate("/SkillShareHub");
        } else {
          navigate("/Admin");
        }
        localStorage.setItem("token", result.token);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Erreur réseau:", error);
    }
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <div className="login-page">
      {showFaceID && <FaceIDAnimation onClose={closeFaceID} />}

      <aside className="login-brand">
        <div className="login-brand-logo">
          <img src={LogoSopra} alt="" />
          <div>
            <strong>SkillShare Hub</strong>
            <span>LEARNING PLATFORM</span>
          </div>
        </div>

        <div className="login-brand-body">
          <h1>
            Learn new skills,
            <br />
            <span>grow your career.</span>
          </h1>
          <p>
            Courses from expert trainers, quizzes to test yourself and a community
            to learn with, all in one place.
          </p>

          <ul className="login-benefits">
            <li>
              <span><BookOpen size={18} /></span>
              Guided courses with videos and quizzes
            </li>
            <li>
              <span><Award size={18} /></span>
              Certificates when you complete a course
            </li>
            <li>
              <span><Users size={18} /></span>
              Live workshops and a Q&amp;A community
            </li>
          </ul>
        </div>

        <div className="login-brand-quote">
          <p>“I finished Python for Beginners in three weeks and now automate our monthly HR reports.”</p>
          <span>Yasmine G. · Junior Data Analyst</span>
        </div>
      </aside>

      <main className="login-main">
        <div className="login-card">
          <h2 className="login-title">Welcome back 👋</h2>
          <p className="login-subtitle">Sign in to continue learning.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="login-form" noValidate>
            <div className="login-field">
              <label htmlFor="email">Email</label>
              <div className="login-input">
                <Mail size={18} />
                <input
                  name="email"
                  placeholder="you@company.com"
                  type="email"
                  id="email"
                  autoComplete="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  })}
                />
              </div>
              {errors.email && <span className="login-error">{errors.email.message}</span>}
            </div>

            <div className="login-field">
              <div className="login-label-row">
                <label htmlFor="password">Password</label>
                <Link to="/resetpassword" className="login-link">
                  Forgot password?
                </Link>
              </div>
              <div className="login-input">
                <Lock size={18} />
                <input
                  type={isPasswordVisible ? "text" : "password"}
                  placeholder="Enter your password"
                  id="password"
                  autoComplete="current-password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={togglePasswordVisibility}
                  aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                >
                  {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="login-error">{errors.password.message}</span>}
            </div>

            <label className="login-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <button type="submit" className="login-submit" disabled={isLoggingIn}>
              {isLoggingIn ? "Signing in..." : "Sign in"}
            </button>

            <div className="login-separator">
              <span>or continue with</span>
            </div>

            <div className="login-alt">
              <button
                type="button"
                className="login-alt-button"
                onClick={loginWithMicrosoft}
                disabled={isLoggingIn}
              >
                <img src={MicrosoftIcon} alt="" />
                Microsoft
              </button>
              <button
                type="button"
                className="login-alt-button"
                onClick={() => setShowFaceID(true)}
              >
                <ScanFace size={18} />
                Face ID
              </button>
            </div>
          </form>

          <p className="login-signup">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="login-link">
              Create one
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
