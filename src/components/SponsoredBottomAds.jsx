import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase"; // adjust path to match your supabase client

export default function SponsoredBottomAds({ slot = "owner_home_bottom" }) {
  const [ads, setAds] = useState([]);

  useEffect(() => {
    let active = true;

    async function fetchAds() {
      const { data } = await supabase
        .from("sponsored_ads")
        .select("*")
        .eq("slot", slot)
        .eq("is_active", true)
        .order("priority", { ascending: false })
        .order("created_at", { ascending: false });

      if (active && data) setAds(data);
    }

    fetchAds();
    return () => {
      active = false;
    };
  }, [slot]);

  if (!ads.length) return null;

  return (
    <section
      aria-label="Sponsored offers"
      style={{
        marginTop: "20px",
        paddingBottom: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "12px",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
        }}
      >
        {ads.map((ad) => (
          <a
            key={ad.id}
            href={ad.target_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: ads.length === 1 ? "1 1 100%" : "0 0 82%",
              scrollSnapAlign: "start",
              position: "relative",
              borderRadius: "18px",
              padding: "16px",
              minHeight: "118px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              textDecoration: "none",
              color: "#1F2937",
              background: ad.image_url
                ? `linear-gradient(135deg, rgba(17,24,39,0.78), rgba(17,24,39,0.52)), url(${ad.image_url}) center/cover no-repeat`
                : ad.bg_color || "#FFF5EE",
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
              <div style={{ color: ad.image_url ? "#FFFFFF" : "#111827" }}>
                <div style={{ fontSize: "15px", fontWeight: 700, lineHeight: 1.3 }}>
                  {ad.title}
                </div>
                {ad.subtitle && (
                  <div
                    style={{
                      fontSize: "12px",
                      marginTop: "4px",
                      opacity: ad.image_url ? 0.9 : 0.75,
                      lineHeight: 1.35,
                    }}
                  >
                    {ad.subtitle}
                  </div>
                )}
              </div>

              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  padding: "2px 7px",
                  borderRadius: "6px",
                  background: ad.image_url ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.06)",
                  color: ad.image_url ? "#FFFFFF" : "#6B7280",
                  flexShrink: 0,
                }}
              >
                {ad.badge_text || "Sponsored"}
              </span>
            </div>

            <div style={{ marginTop: "12px" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "12px",
                  fontWeight: 700,
                  padding: "6px 14px",
                  borderRadius: "999px",
                  background: ad.image_url ? "#FFFFFF" : "#D94E1F",
                  color: ad.image_url ? "#111827" : "#FFFFFF",
                }}
              >
                {ad.cta_text || "Explore"}
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}