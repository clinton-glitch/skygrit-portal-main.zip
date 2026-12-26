import aeroLogo from "../assets/aero-logo.png";
import rwandairLogo from "../assets/rwandair-logo.jpg";

export type Airline = "aero" | "rwandair";

const BRANDS = {
  aero: { name: "Aero", logo: aeroLogo, initials: "AA" },
  rwandair: { name: "RwandAir", logo: rwandairLogo, initials: "RA" },
};

const KEY = "skygrit.airline";

/* VITE_AIRLINE sets the airline for a build. Adding ?airline=rwandair to the address switches it for this browser tab. */
function pick(): Airline {
  const asked = new URLSearchParams(window.location.search).get("airline");
  try {
    if (asked && asked in BRANDS) sessionStorage.setItem(KEY, asked);
    const saved = sessionStorage.getItem(KEY);
    if (saved && saved in BRANDS) return saved as Airline;
  } catch { /* storage can be blocked; fall through */ }
  if (asked && asked in BRANDS) return asked as Airline;
  return import.meta.env.VITE_AIRLINE === "rwandair" ? "rwandair" : "aero";
}

export const airline = pick();
export const brand = BRANDS[airline];
