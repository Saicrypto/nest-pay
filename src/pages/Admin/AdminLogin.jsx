import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase"; // adjust path to your supabase client

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError || !data?.user) {
      setError(signInError?.message || "Invalid admin credentials.");
      setSubmitting(false);
      return;
    }

    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleRow) {
      await supabase.auth.signOut();
      setError("Access denied. This account does not have admin privileges.");
      setSubmitting(false);
      return;
    }

    navigate("/admin", { replace: true });
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FAF7F4", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <form
        onSubmit={handleSubmit}
        style={{ width: "100%", maxWidth: "400px", background: "#FFFFFF", borderRadius: "20px", padding: "28px", boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#D94E1F", color: "#fff", fontWeight: 700, display: "grid", placeItems: "center" }}>
            N
          </div>
          <div>
            <h1 style={{ fontSize: "18px", fontWeight: 700, margin: 0 }}>Nest Pay Admin</h1>
            <p style={{ fontSize: "12px", color: "#6B7280", margin: 0 }}>Internal operations portal</p>
          </div>
        </div>

        {error && (
          <div style={{ background: "#FEE2E2", color: "#991B1B", padding: "10px 12px", borderRadius: "10px", fontSize: "13px", marginBottom: "14px" }}>
            {error}
          </div>
        )}

        <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
          Admin Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@nestpay.in"
          style={{ width: "100%", padding: "11px 12px", borderRadius: "10px", border: "1px solid #E5E7EB", marginBottom: "14px", fontSize: "14px", boxSizing: "border-box" }}
        />

        <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          style={{ width: "100%", padding: "11px 12px", borderRadius: "10px", border: "1px solid #E5E7EB", marginBottom: "20px", fontSize: "14px", boxSizing: "border-box" }}
        />

        <button
          type="submit"
          disabled={submitting}
          style={{ width: "100%", padding: "12px", borderRadius: "12px", border: "none", background: "#D94E1F", color: "#FFFFFF", fontWeight: 600, fontSize: "15px", cursor: "pointer" }}
        >
          {submitting ? "Signing in..." : "Sign in to Admin"}
        </button>
      </form>
    </div>
  );
}