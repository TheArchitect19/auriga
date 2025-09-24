import React, { useState } from "react";
import logo from "../../assets/logo.png"
import bg from "../../assets/Loginbg.png"
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../actions/api";
import { useAuth } from "../../contexts/AuthContext";
import type { RegisterRequest } from "../../types";
import AuthWrapper from "../../components/AuthWrapper";
type Props = {
  onLogin?: (domain: string, email: string, password: string) => void;
  bgSrc?: string;
  sealSrc?: string;
};

const Register: React.FC<Props> = ({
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
      {(auth) => <RegisterContent auth={auth} onLogin={onLogin} bgSrc={bgSrc} sealSrc={sealSrc} />}
    </AuthWrapper>
  );
};

const RegisterContent: React.FC<Props & { auth: ReturnType<typeof useAuth> }> = ({
  onLogin,
  bgSrc = bg,
  sealSrc = logo,
  auth,
}) => {
  const [formData, setFormData] = useState<RegisterRequest>({
    name: "",
    age: 0,
    phone: "",
    email: "",
    password: "",
    bloodGroup: "A+",
    description: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = auth;
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? parseInt(value) || 0 : value
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await authAPI.register(formData);

      if (response.success && response.data) {
        // Store user data in auth context
        login(response.data.user, response.data.token);

        // Call the onLogin prop if provided (for backward compatibility)
        onLogin?.("", formData.email, formData.password);

        // Navigate to homepage
        navigate('/homepage');
      } else {
        setError(response.error || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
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
                Register
              </h1>

              <form
                onSubmit={submit}
                className="mt-4 space-y-3"
                aria-label="Registration form"
              >
                <label className="block">
                  <span className="sr-only">Full Name</span>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    autoComplete="name"
                    required
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Age</span>
                  <input
                    name="age"
                    value={formData.age || ""}
                    onChange={handleInputChange}
                    placeholder="Age"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    type="number"
                    min="1"
                    max="120"
                    autoComplete="off"
                    required
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Phone Number</span>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Phone Number"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    type="tel"
                    autoComplete="tel"
                    required
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Email</span>
                  <input
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="email@example.com"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Password</span>
                  <input
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black placeholder-black/60 outline-none"
                    type="password"
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Blood Group</span>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleInputChange}
                    className="h-12 w-full rounded-[3px] border border-black bg-white/90 px-3 text-base text-black outline-none"
                    required
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </label>

                <label className="block">
                  <span className="sr-only">Description (Optional)</span>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Description (Optional)"
                    className="h-20 w-full rounded-[3px] border border-black bg-white/90 px-3 py-2 text-base text-black placeholder-black/60 outline-none resize-none"
                    autoComplete="off"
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
                  className="mt-4 h-[52px] w-full rounded-md bg-black text-center text-[14px] font-extrabold tracking-[0.11em] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'REGISTERING...' : 'REGISTER'}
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

export default Register;
