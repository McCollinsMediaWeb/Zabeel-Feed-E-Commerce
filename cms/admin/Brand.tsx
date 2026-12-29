/* eslint-disable @next/next/no-img-element */
export function Logo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <img src="/img/logo.svg" alt="Zabeel Feed" style={{ height: 64, width: "auto" }} />
      <span style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.6 }}>Store admin</span>
    </div>
  );
}
export function Icon() {
  return <img src="/icon.png" alt="Zabeel Feed" style={{ height: 22, width: 22, objectFit: "contain" }} />;
}
