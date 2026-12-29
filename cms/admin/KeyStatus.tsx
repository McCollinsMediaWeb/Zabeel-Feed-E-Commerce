/** Shows whether the secret payment key has been added in Vercel, without revealing it. */
export function KeyStatus() {
  const ok = !!process.env.NGENIUS_API_KEY;
  return (
    <div style={{ padding: "10px 14px", borderRadius: 6, marginBottom: 16, background: ok ? "#e6f7f2" : "#fff5e6", border: `1px solid ${ok ? "#7fd1b9" : "#f3c27a"}`, fontSize: 13 }}>
      {ok
        ? "API key found. Card payments can run once the box above is ticked and the outlet reference is filled in."
        : "API key not added yet. Add NGENIUS_API_KEY in Vercel → Settings → Environment Variables (from the Network International portal: Settings → Integrations → Service accounts)."}
    </div>
  );
}
