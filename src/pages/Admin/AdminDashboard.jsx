import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase"; // adjust path to your supabase client

const INITIAL_FORM = {
  slot: "owner_home_bottom",
  badge_text: "Sponsored",
  title: "",
  subtitle: "",
  cta_text: "Explore",
  target_url: "",
  bg_color: "#FFF5EE",
  priority: 0,
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [ads, setAds] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const [{ data: statsData }, { data: adsData }] = await Promise.all([
      supabase.rpc("get_admin_signup_stats"),
      supabase.from("sponsored_ads").select("*").order("priority", { ascending: false }).order("created_at", { ascending: false }),
    ]);
    if (statsData) setStats(statsData);
    if (adsData) setAds(adsData);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateAd(e) {
    e.preventDefault();
    setSaving(true);

    let imageUrl = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const filePath = `${form.slot}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("ad-banners")
        .upload(filePath, imageFile);

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from("ad-banners")
          .getPublicUrl(filePath);
        imageUrl = publicUrlData.publicUrl;
      }
    }

    await supabase.from("sponsored_ads").insert({
      ...form,
      priority: Number(form.priority) || 0,
      image_url: imageUrl,
      is_active: true,
    });

    setForm(INITIAL_FORM);
    setImageFile(null);
    setSaving(false);
    loadData();
  }

  async function toggleAdStatus(ad) {
    await supabase
      .from("sponsored_ads")
      .update({ is_active: !ad.is_active })
      .eq("id", ad.id);
    loadData();
  }

  async function deleteAd(id) {
    await supabase.from("sponsored_ads").delete().eq("id", id);
    loadData();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FAF7F4", padding: "24px" }}>
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: 700, margin: 0 }}>Nest Pay Admin</h1>
            <p style={{ fontSize: "13px", color: "#6B7280", margin: "4px 0 0" }}>
              Signups overview & Home screen ad placements
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{ padding: "8px 16px", borderRadius: "10px", border: "1px solid #E5E7EB", background: "#fff", fontWeight: 600, cursor: "pointer" }}
          >
            Sign Out
          </button>
        </div>

        {/* 1. Signup Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "28px" }}>
          <div style={{ background: "#D94E1F", color: "#fff", borderRadius: "18px", padding: "20px" }}>
            <div style={{ fontSize: "13px", opacity: 0.9 }}>Total Property Owners</div>
            <div style={{ fontSize: "34px", fontWeight: 700, margin: "6px 0" }}>
              {stats ? stats.total_owners : "—"}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.9 }}>
              +{stats ? stats.owners_last_7d : 0} in last 7 days
            </div>
          </div>

          <div style={{ background: "#FFFFFF", borderRadius: "18px", padding: "20px", boxShadow: "0 4px 14px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: "13px", color: "#6B7280" }}>Total Tenants</div>
            <div style={{ fontSize: "34px", fontWeight: 700, margin: "6px 0", color: "#111827" }}>
              {stats ? stats.total_tenants : "—"}
            </div>
            <div style={{ fontSize: "12px", color: "#059669", fontWeight: 600 }}>
              +{stats ? stats.tenants_last_7d : 0} in last 7 days
            </div>
          </div>
        </div>

        {/* 2. Create New Ad Placement */}
        <div style={{ background: "#FFFFFF", borderRadius: "18px", padding: "22px", boxShadow: "0 4px 14px rgba(0,0,0,0.04)", marginBottom: "24px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700, marginTop: 0, marginBottom: "16px" }}>
            Add Sponsored Ad Placement
          </h2>
          <form onSubmit={handleCreateAd} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: 600 }}>Placement Slot</label>
              <select
                value={form.slot}
                onChange={(e) => setForm({ ...form, slot: e.target.value })}
                style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #E5E7EB", marginTop: "4px" }}
              >
                <option value="home_banner_a">Ad Place A (Compact Banner)</option>
                <option value="home_carousel_b">Ad Place B (Bottom Promo Card)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 600 }}>Headline Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Upgrade with NestPartner"
                style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #E5E7EB", marginTop: "4px", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 600 }}>Subtitle</label>
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="Up to 20% off home insurance"
                style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #E5E7EB", marginTop: "4px", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 600 }}>Button Text</label>
              <input
                value={form.cta_text}
                onChange={(e) => setForm({ ...form, cta_text: e.target.value })}
                placeholder="Check Offers"
                style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #E5E7EB", marginTop: "4px", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 600 }}>Destination URL *</label>
              <input
                type="url"
                required
                value={form.target_url}
                onChange={(e) => setForm({ ...form, target_url: e.target.value })}
                placeholder="https://..."
                style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #E5E7EB", marginTop: "4px", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 600 }}>Banner / Icon Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                style={{ width: "100%", padding: "7px", borderRadius: "10px", border: "1px solid #E5E7EB", marginTop: "4px", boxSizing: "border-box" }}
              />
            </div>

            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
              <button
                type="submit"
                disabled={saving}
                style={{ padding: "10px 22px", borderRadius: "10px", border: "none", background: "#D94E1F", color: "#fff", fontWeight: 600, cursor: "pointer" }}
              >
                {saving ? "Publishing..." : "Publish Ad"}
              </button>
            </div>
          </form>
        </div>

        {/* 3. Active & Scheduled Ads List */}
        <div style={{ background: "#FFFFFF", borderRadius: "18px", padding: "22px", boxShadow: "0 4px 14px rgba(0,0,0,0.04)" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700, marginTop: 0, marginBottom: "14px" }}>
            Configured Ads ({ads.length})
          </h2>
          {ads.length === 0 ? (
            <p style={{ color: "#6B7280", fontSize: "14px" }}>No ads created yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {ads.map((ad) => (
                <div
                  key={ad.id}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px", borderRadius: "12px", border: "1px solid #F3F4F6", gap: "12px", flexWrap: "wrap" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    {ad.image_url && (
                      <img src={ad.image_url} alt="" style={{ width: "48px", height: "48px", borderRadius: "10px", objectFit: "cover" }} />
                    )}
                    <div>
                      <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: ad.slot === "home_banner_a" ? "#FEF3C7" : "#DBEAFE", color: "#1F2937" }}>
                        {ad.slot === "home_banner_a" ? "AD PLACE A" : "AD PLACE B"}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: "15px", marginTop: "4px" }}>{ad.title}</div>
                      {ad.subtitle && <div style={{ fontSize: "13px", color: "#6B7280" }}>{ad.subtitle}</div>}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => toggleAdStatus(ad)}
                      style={{ padding: "6px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", background: ad.is_active ? "#ECFDF5" : "#F3F4F6", color: ad.is_active ? "#065F46" : "#4B5563", fontWeight: 600, fontSize: "12px", cursor: "pointer" }}
                    >
                      {ad.is_active ? "Active" : "Paused"}
                    </button>
                    <button
                      onClick={() => deleteAd(ad.id)}
                      style={{ padding: "6px 12px", borderRadius: "8px", border: "1px solid #FEE2E2", background: "#FEF2F2", color: "#B91C1C", fontWeight: 600, fontSize: "12px", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}