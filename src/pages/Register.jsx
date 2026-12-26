import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "https://bot.fusionegypt.com";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function safeJson(res) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccess("");

    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName) {
      setError("Name is required");
      return;
    }

    if (!cleanEmail) {
      setError("Email is required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // optional but recommended
    if (String(password || "").length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      // Step 1: register (this sets cookie token)
      const res = await fetch(`${API}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        setError(data?.error || data?.message || "Registration failed");
        setLoading(false);
        return;
      }

      // Step 2: get user info (/api/me)
      const meRes = await fetch(`${API}/api/me`, {
        credentials: "include",
      });

      const meData = await safeJson(meRes);

      if (!meRes.ok || !meData) {
        setError("Could not verify user after registration");
        setLoading(false);
        return;
      }

      // ✅ store useful info for dashboards/header
      localStorage.setItem("userRole", meData.role || "client");
      localStorage.setItem("userEmail", meData.email || cleanEmail);

      // if your /api/me returns clientId (recommended), store it
      if (meData.clientId) {
        localStorage.setItem("clientId", meData.clientId);
      } else {
        // keep it predictable
        localStorage.removeItem("clientId");
      }

      setSuccess("✅ Account created! Redirecting...");

      // Step 3: redirect based on role
      if (meData.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/client");
      }
    } catch (err) {
      console.error("❌ Register error:", err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen flex-col gap-4 bg-slate-50 px-4 py-8">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm">
        <h2 className="mb-5 text-center text-xl font-semibold tracking-tight text-slate-900">Create Account</h2>

        {error && <div className="bg-red-100 text-red-700 mb-3 rounded-lg p-3 text-sm">{error}</div>}
        {success && <div className="bg-green-100 text-green-700 mb-3 rounded-lg p-3 text-sm">{success}</div>}

        <div className="mb-3">
          <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
          <input
            type="text"
            className="w-full px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>

        <div className="mb-3">
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            className="w-full px-3 py-2 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="mb-3 relative">
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input
            type={showPassword ? "text" : "password"}
            className="w-full px-3 py-2 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        <div className="mb-4 relative">
          <label className="mb-1 block text-sm font-medium text-slate-700">Confirm Password</label>
          <input
            type={showPassword ? "text" : "password"}
            className="w-full px-3 py-2 text-sm"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          <div className="flex items-center mt-2">
            <input
              id="show-password"
              type="checkbox"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
              className="mr-2"
            />
            <label htmlFor="show-password" className="text-sm">
              Show Password
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full rounded-lg py-2.5 text-sm font-medium text-white ${
            loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>

        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
      <p className="text-xs text-slate-500">
        <a href="/privacy.html" className="hover:text-slate-800 hover:underline">Privacy Policy</a>
        <span className="mx-2">·</span>
        <a href="/terms.html" className="hover:text-slate-800 hover:underline">Terms</a>
      </p>
    </div>
  );
}