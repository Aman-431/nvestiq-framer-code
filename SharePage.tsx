import * as React from "react";
import { addPropertyControls, ControlType } from "framer";

export default function SharePage(props: { title: string; text: string }) {
  const { title, text } = props;
  const [status, setStatus] = React.useState<"idle"|"shared"|"error">("idle");
  const [feedback, setFeedback] = React.useState<"none"|"copied">("none");
  const referralLink = React.useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get("link") || "";
    } catch { return ""; }
  }, []);

  React.useEffect(() => {
    if (!referralLink || !navigator.share) return;
    const payload = { title, text, url: referralLink };
    navigator.share(payload)
      .then(() => setStatus("shared"))
      .catch(() => {/* user cancelled; keep idle so button shows */});
  }, [referralLink, title, text]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setFeedback("copied");
      setTimeout(() => setFeedback("none"), 2000);
    } catch {
      setStatus("error");
    }
  };

  const shareManually = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title, text, url: referralLink });
      setStatus("shared");
    } catch { /* ignore */ }
  };

  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  const hasLink = !!referralLink;

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <h1 style={styles.h1}>{status === "shared" ? "Thanks for sharing!" : "Sharing your link…"}</h1>
        <p style={styles.p}>
          {!hasLink
            ? "Referral link not found. Go back to your email and try again."
            : canShare
              ? "If the share dialog didn’t appear, tap Share Now."
              : "Your device doesn’t support native share—copy your link instead."}
        </p>

        <div style={styles.row}>
          {canShare && hasLink && (
            <button style={styles.primary} onClick={shareManually}>Share Now</button>
          )}
          {hasLink && (
            <button style={styles.ghost} onClick={copy}>Copy My Referral Link</button>
          )}
        </div>

        {feedback === "copied" && <div style={styles.feedback}>Copied to clipboard!</div>}
        {status === "error" && <div style={styles.error}>Copy failed. Link: {referralLink}</div>}
        <div style={styles.note}>Works best on iOS & Android. Desktop shows copy option.</div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { minHeight: "100vh", display: "grid", placeItems: "center", background: "#f8fafc", padding: 24 },
  card: { width: "100%", maxWidth: 440, background: "#fff", borderRadius: 12, boxShadow: "0 8px 30px rgba(2,8,23,0.08)", padding: 28, textAlign: "center" },
  h1: { fontSize: 22, margin: "0 0 8px" },
  p: { margin: "0 0 20px", color: "#475569" },
  row: { display: "grid", gap: 12, marginTop: 8 },
  primary: { border: "2px solid #1e3a8a", background: "#1e3a8a", color: "#fff", borderRadius: 10, padding: "12px 16px", fontWeight: 700, fontSize: 16, cursor: "pointer" },
  ghost: { border: "2px solid #1e3a8a", background: "transparent", color: "#1e3a8a", borderRadius: 10, padding: "12px 16px", fontWeight: 700, fontSize: 16, cursor: "pointer" },
  feedback: { marginTop: 10, color: "#16a34a", fontWeight: 700 },
  error: { marginTop: 10, color: "#b91c1c", fontWeight: 700 },
  note: { fontSize: 13, color: "#475569", marginTop: 10 }
};

addPropertyControls(SharePage, {
  title: { type: ControlType.String, defaultValue: "Join me on the Nvestiq waitlist!" },
  text:  { type: ControlType.String,  defaultValue: "I’m using Nvestiq to design and backtest trading strategies with AI. Join with my link:" }
});
