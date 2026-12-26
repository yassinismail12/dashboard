// src/pages/Login.jsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

// OAuth callbacks (Facebook/Instagram/WhatsApp connect) redirect the
// browser to "/" with query params rather than straight to "/client",
// since root is the one path guaranteed to load on any static host without
// depending on a working SPA rewrite rule. This forwards those cases on to
// the actual dashboard client-side, where React Router always works
// regardless of server/host redirect config.
const OAUTH_CALLBACK_MARKERS = ["connected", "choose_page", "whatsapp"];

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const isOAuthCallback = OAUTH_CALLBACK_MARKERS.some((key) => params.has(key));
        if (isOAuthCallback) {
            navigate(`/client${window.location.search}`, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("https://bot.fusionegypt.com/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
                setLoading(false);
                return;
            }

            const meRes = await fetch("https://bot.fusionegypt.com/api/me", {
                credentials: "include",
            });
            if (!meRes.ok) {
                setError("Could not verify user");
                setLoading(false);
                return;
            }

            const meData = await meRes.json();
            localStorage.setItem("userRole", meData.role);

            if (meData.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/client");
            }

        } catch (err) {
            console.error("❌ Login error:", err);
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen flex-col gap-4 bg-slate-50 px-4 py-8">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm"
            >
                <h2 className="mb-5 text-center text-xl font-semibold tracking-tight text-slate-900">Login</h2>

                {error && (
                    <div className="bg-red-100 text-red-700 mb-3 rounded-lg p-3 text-sm">{error}</div>
                )}

                <div className="mb-3">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                    <input
                        type="email"
                        className="w-full px-3 py-2 text-sm"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                    <input
                        type="password"
                        className="w-full px-3 py-2 text-sm"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full rounded-lg py-2.5 text-sm font-medium text-white ${
                        loading
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                <p className="text-center text-sm mt-4">
                    Don’t have an account?{" "}
                    <Link to="/register" className="text-blue-600 hover:underline">
                        Sign up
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
