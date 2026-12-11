import { ImageResponse } from "next/og";

export const alt = "Online Academy — apprendre l'informatique par la pratique";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Image Open Graph générée (couleurs neutres propres à l'image : le thème CSS n'existe pas ici). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#17142b", color: "#faf8f4" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#7c6cf0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 700 }}>OA</div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>Online Academy</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>Apprenez l&apos;informatique en la pratiquant.</div>
          <div style={{ fontSize: 34, opacity: 0.8 }}>Parcours BUT, BTS SIO, titres pro, NSI · quiz · exercices de code</div>
        </div>
      </div>
    ),
    size,
  );
}
