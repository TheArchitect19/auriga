import React, { useState } from "react";
import logo from "../../assets/logo.png"
import bg from "../../assets/Loginbg.png"
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../actions/api";
import { useAuth } from "../../contexts/AuthContext";
import AuthWrapper from "../../components/AuthWrapper";

type Props = {
  onLogin?: (domain: string, email: string, password: string) => void;
  bgSrc?: string;
  sealSrc?: string;
};

const Login: React.FC<Props> = ({
  onLogin,
  bgSrc = bg,
  sealSrc = logo,
}) => {
  return (
    <AuthWrapper
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      {(auth) => <LoginContent auth={auth} onLogin={onLogin} bgSrc={bgSrc} sealSrc={sealSrc} />}
    </AuthWrapper>
  );
};

const LoginContent: React.FC<Props & { auth: ReturnType<typeof useAuth> }> = ({
  onLogin,
  bgSrc = bg,
  sealSrc = logo,
  auth,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = auth;
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Call the login API - Gramps expects username and password
      const response = await authAPI.login({
        email: username.trim(), // Using username field as the login username
        password: password
      });

      if (response.success && response.data) {
        // Store user data in auth context
        login(response.data.user, response.data.token);

        // Call the onLogin prop if provided (for backward compatibility)
        onLogin?.('', username.trim(), password);

        // Navigate to homepage
        navigate('/homepage');
      } else {
        setError(response.error || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* MOBILE VIEW (<640px) */}
      <div
        className="relative min-h-dvh bg-cover bg-center sm:hidden"
        style={{ backgroundImage: `url(${bgSrc})` }}
      >
        <div className="absolute inset-0 bg-white/20" />

        {/* Layout: header (safe-area), centered main, footer */}
        <div className="relative z-10 flex min-h-dvh flex-col">
          {/* Safe-area header height (no spacer needed for centering) */}
          <div className="h-[max(16px,env(safe-area-inset-top))]" />

          {/* CENTERED CONTENT */}
          <main className="flex grow items-center">
            <div className="mx-auto w-[min(94vw,400px)]">
              <h1 className="text-[clamp(32px,8.5vw,44px)] leading-[clamp(36px,9.5vw,48px)] font-semibold tracking-tight text-black">
                Log in
              </h1>

              <form
                onSubmit={submit}
                className="mt-2 space-y-3"
                aria-label="Login form"
              >

                <label className="block">
                  <span className="sr-only">Username</span>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    type="text"
                    autoComplete="username"
                    required
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Password</span>
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </label>

                {/* Error message */}
                {error && (
                  <div className="text-red-600 text-sm font-medium text-center">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-3 h-[52px] w-full rounded-md bg-black text-center text-[14px] font-extrabold tracking-[0.11em] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'LOGGING IN...' : 'LOGIN'}
                </button>
              </form>
            </div>
          </main>

          {/* Bottom lockup (still pinned near bottom, with safe-area) */}
          <footer className="mt-auto flex items-center justify-center pb-[max(24px,env(safe-area-inset-bottom))]">
            <img
              src={sealSrc}
              alt="AURIGA Seal"
              className="h-32 w-32 select-none object-contain"
              draggable={false}
            />
            <div className="ml-3 text-[clamp(16px,5vw,20px)] font-semibold text-black">
              <span className="font-normal">by </span>
              <span className="font-extrabold tracking-tight">AURIGA</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Tablet/Desktop guard (≥640px) */}
      <div className="hidden min-h-dvh items-center justify-center bg-neutral-50 sm:flex">
        <div className="mx-6 w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-900">Mobile only</h2>
          <p className="mt-2 text-sm text-neutral-600">
            This web app is optimized for phones. Please open it on a mobile
            device or resize the window below 640px width.
          </p>
        </div>
      </div>
    </>
  );
};

export default Login;
