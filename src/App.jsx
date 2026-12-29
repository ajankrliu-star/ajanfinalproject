import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, Award, Battery, Bell, Bike, Bookmark,
  BookmarkCheck, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, Compass, Gauge, Heart, House, ImagePlus, LogOut, Menu, MessageCircle, MoreHorizontal,
  Plus, Search, Settings, ShieldAlert, SlidersHorizontal, Sparkles, Star, Trash2, Trophy,
  UserRound, Users, Wrench, X, Zap,
} from "lucide-react";
const Features = React.lazy(() => import("./Features.jsx").then(({ Features: Component }) => ({ default: Component })));
const PerformanceChart = React.lazy(() => import("./PerformanceChart.jsx"));
import { toolkitGroups } from "./toolkitLinks.js";
import { sanitizeLocalData } from "./lib/riderData.js";

const STORAGE_KEY = "redline-platform-v1";
const bikePhotos = {
  red: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1100&q=85",
  sport: "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1400&q=88",
  cafe: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1100&q=85",
  road: "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=1600&q=90",
  detail: "https://images.unsplash.com/photo-1656420731047-3eb41c9d1dee?auto=format&fit=crop&w=1200&q=88",
};

const catalog = [
  { id: "pani-v4", brand: "Ducati", model: "Panigale V4 S", year: 2024, cc: 1103, hp: 215, torque: 123.6, weight: 174, top: 299, price: 39995, category: "Superbike", image: bikePhotos.red, engine: "90° V4", acceleration: "2.9 sec", fuel: "17 L" },
  { id: "r1", brand: "Yamaha", model: "YZF-R1", year: 2023, cc: 998, hp: 200, torque: 112.4, weight: 201, top: 299, price: 18499, category: "Sport", image: bikePhotos.sport, engine: "Inline-four", acceleration: "3.0 sec", fuel: "17 L" },
  { id: "ninja-h2", brand: "Kawasaki", model: "Ninja H2", year: 2024, cc: 998, hp: 228, torque: 141.7, weight: 238, top: 337, price: 31900, category: "Superbike", image: bikePhotos.road, engine: "Supercharged inline-four", acceleration: "2.8 sec", fuel: "17 L" },
  { id: "streetfighter", brand: "Ducati", model: "Streetfighter V4", year: 2024, cc: 1103, hp: 208, torque: 123, weight: 178, top: 299, price: 27995, category: "Naked", image: bikePhotos.cafe, engine: "90° V4", acceleration: "3.1 sec", fuel: "16 L" },
  { id: "tiger", brand: "Triumph", model: "Tiger 900 GT Pro", year: 2024, cc: 888, hp: 106, torque: 90, weight: 222, top: 210, price: 17695, category: "Adventure", image: bikePhotos.detail, engine: "Inline-three", acceleration: "3.7 sec", fuel: "20 L" },
  { id: "bonneville", brand: "Triumph", model: "Bonneville T120", year: 2023, cc: 1200, hp: 79, torque: 105, weight: 236, top: 180, price: 12495, category: "Classic", image: bikePhotos.cafe, engine: "Parallel twin", acceleration: "4.1 sec", fuel: "14.5 L" },
];

const guides = [
  { id: "oil", title: "Oil & filter change", group: "Engine", level: "Beginner", duration: "45 min", tools: ["Socket set", "Oil pan", "Torque wrench"], parts: ["Correct grade oil", "Oil filter", "Drain washer"], warning: "Hot oil can cause burns. Let the engine cool, support the bike securely, and dispose of used oil at an approved facility.", steps: ["Warm the engine briefly, then switch it off and secure the motorcycle upright.", "Position a drain pan and remove the drain plug carefully. Allow oil to drain fully.", "Replace the drain washer and reinstall the plug to the manufacturer torque specification.", "Remove the old filter, lubricate the new filter seal, and install to specification.", "Add the specified oil quantity, check the level, and inspect for leaks after a short run."] },
  { id: "chain", title: "Clean & lubricate chain", group: "Drivetrain", level: "Beginner", duration: "30 min", tools: ["Rear stand", "Chain brush", "Gloves"], parts: ["Motorcycle chain cleaner", "Chain lubricant"], warning: "Keep hands, clothing, and tools away from moving parts. Never run the engine in gear to rotate the wheel.", steps: ["Secure the motorcycle on a stable stand and make sure the engine is off.", "Inspect the chain for tight spots, damaged links, and excessive wear.", "Apply motorcycle-safe cleaner and brush gently around the chain.", "Wipe the chain dry and apply lubricant to the inner rollers.", "Check slack at the tightest point against the service manual specification."] },
  { id: "battery", title: "Battery health check", group: "Electrical", level: "Beginner", duration: "20 min", tools: ["Multimeter", "Safety glasses"], parts: ["Battery terminal grease"], warning: "Remove jewelry and avoid shorting terminals. If a battery is swollen, leaking, or hot, do not handle it; seek professional service.", steps: ["Switch off the ignition and read the battery type and service guidance.", "Inspect the case and terminals for corrosion or damage.", "With the meter set correctly, measure resting voltage across the terminals.", "If safe and applicable, check charging voltage with the engine running.", "Reconnect terminals securely and record the date and readings."] },
  { id: "brakes", title: "Brake pad inspection", group: "Brakes", level: "Intermediate", duration: "40 min", tools: ["Inspection light", "Service manual"], parts: ["Replacement pads if needed"], warning: "Brakes are safety-critical. If you are unsure, find fluid leaks, uneven wear, or reduced braking, do not ride; use a qualified technician.", steps: ["Park securely and allow the brakes to cool completely.", "Use an inspection light to check pad thickness without disturbing the caliper.", "Check rotor surfaces for grooves, cracks, or discoloration.", "Compare measurements and limits with the motorcycle service manual.", "Arrange professional replacement if pads are at limit or any fault is found."] },
  { id: "tires", title: "Tire pressure & condition", group: "Chassis", level: "Beginner", duration: "15 min", tools: ["Accurate tire gauge"], parts: [], warning: "Never ride on damaged, under-inflated, or excessively worn tires. Use cold-pressure values from the motorcycle manufacturer.", steps: ["Check tires when cold and inspect tread, sidewalls, and valve stems.", "Measure front and rear pressures with an accurate gauge.", "Adjust to the cold pressures listed in the owner's manual or placard.", "Look for embedded objects, cracks, bulges, and wear indicators.", "If damage or abnormal wear is present, consult a tire professional before riding."] },
];

const guideImages = {
  oil: bikePhotos.detail,
  chain: bikePhotos.road,
  battery: bikePhotos.sport,
  brakes: bikePhotos.cafe,
  tires: bikePhotos.red,
};

const auctionSeed = [
  { id: "a1", brand: "Ducati", model: "Monster 821", year: 2020, cc: 821, mileage: 8600, currentBid: 7250, bidCount: 13, seller: "Cascade Motor Co.", location: "Bend, OR", image: bikePhotos.cafe, endsAt: Date.now() + 1000 * 60 * 60 * 2 + 1000 * 60 * 18, favorite: false, highestBidder: "Rider 24" },
  { id: "a2", brand: "BMW", model: "S 1000 RR", year: 2019, cc: 999, mileage: 12100, currentBid: 12400, bidCount: 21, seller: "Mile One Auctions", location: "Boise, ID", image: bikePhotos.sport, endsAt: Date.now() + 1000 * 60 * 60 * 8 + 1000 * 60 * 43, favorite: false, highestBidder: "TrackDayDan" },
  { id: "a3", brand: "Triumph", model: "Bonneville T120", year: 2018, cc: 1200, mileage: 9400, currentBid: 8100, bidCount: 8, seller: "Private seller · demo", location: "Vancouver, BC", image: bikePhotos.red, endsAt: Date.now() + 1000 * 60 * 60 * 27, favorite: false, highestBidder: "MotoMia" },
];

const seeded = {
  authenticated: false,
  user: { id: "rider-01", username: "Alex Morgan", email: "demo@redline.app", avatar: "AM", bio: "Weekend miles. Everyday mindset.", xp: 640, theme: "dark", notifications: true },
  garage: [
    { id: "g1", brand: "Ducati", model: "Panigale V4 S", year: 2022, cc: 1103, category: "Superbike", color: "Ducati Red", hp: 214, torque: 123, weight: 174, top: 299, engine: "90° V4", transmission: "6-speed", purchaseDate: "2023-04-12", price: 28400, mileage: 8200, condition: "Excellent", ownership: "Owned", image: bikePhotos.red, description: "The weekend weapon.", mods: "Akrapovič exhaust, rearsets", favorite: true, services: [{ name: "Oil & filter", date: "2025-02-08", mileage: 7600 }] },
    { id: "g2", brand: "Yamaha", model: "XSR900", year: 2021, cc: 847, category: "Naked", color: "Midnight black", hp: 115, torque: 87.5, weight: 193, top: 225, engine: "Inline-three", transmission: "6-speed", purchaseDate: "2022-08-20", price: 9600, mileage: 12450, condition: "Good", ownership: "Owned", image: bikePhotos.cafe, description: "Retro soul, modern pace.", mods: "Tail tidy", favorite: false, services: [] },
  ],
  posts: [
    { id: "p1", user: "Mia Chen", handle: "@miarides", avatar: "MC", time: "18 min", text: "Early start, empty canyon, and a perfect sunrise. This is why we ride. 🏍️", image: bikePhotos.road, likes: 128, comments: 18, replies: [], liked: false, saved: false },
    { id: "p2", user: "Jordan Lee", handle: "@jlee_moto", avatar: "JL", time: "1 hr", text: "Finally finished the winter service on the R1. Fresh fluids and ready for the first track day.", image: bikePhotos.sport, likes: 86, comments: 12, replies: [], liked: false, saved: false },
  ],
  listings: [
    { id: "l1", brand: "BMW", model: "S 1000 RR", year: 2022, cc: 999, price: 18900, mileage: 4200, location: "Portland, OR", image: bikePhotos.sport, description: "Clean title, dealer serviced. Demo listing.", seller: "Northline Moto", favorite: false },
    { id: "l2", brand: "Triumph", model: "Street Triple RS", year: 2021, cc: 765, price: 11200, mileage: 6800, location: "Seattle, WA", image: bikePhotos.cafe, description: "Excellent condition with tasteful upgrades. Demo listing.", seller: "Rider Exchange", favorite: false },
  ],
  auctions: auctionSeed,
  wishlist: [{ id: "w1", brand: "Kawasaki", model: "Ninja H2", year: 2024, price: 31900, saved: 8500, notes: "The long-term dream." }],
  savedGuides: [],
  completedGuides: [],
  guideSteps: {},
  following: ["Mia Chen", "Jordan Lee"],
  notifications: [
    { id: "n1", text: "Your Panigale service is due in 300 miles.", time: "Today", read: false },
    { id: "n2", text: "Mia Chen started following your garage.", time: "Yesterday", read: false },
    { id: "n3", text: "You unlocked the Weekend Wrench badge.", time: "2 days ago", read: true },
  ],
};

const navItems = [
  { path: "/", label: "Overview", icon: House },
  { path: "/garage", label: "My Garage", icon: Bike },
  { path: "/explore", label: "Explore", icon: Compass },
  { path: "/compare", label: "Compare", icon: SlidersHorizontal },
  { path: "/performance", label: "Performance", icon: Gauge },
  { path: "/customizer", label: "Customizer", icon: Sparkles },
  { path: "/maintenance", label: "Maintenance", icon: Wrench },
  { path: "/features", label: "Riders Tool Kit", icon: Sparkles },
  { path: "/marketplace", label: "Marketplace", icon: ArrowDown },
  { path: "/community", label: "Community", icon: Users },
  { path: "/wishlist", label: "Wishlist", icon: Heart },
  { path: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { path: "/notifications", label: "Notifications", icon: Bell },
  { path: "/settings", label: "Settings", icon: Settings },
];

function readPersistentValue(key, initialValue) {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return initialValue;
      return sanitizeLocalData(JSON.parse(saved));
    }
    catch (error) { console.error("Unable to read REDLINE data from local storage.", error); return initialValue; }
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => readPersistentValue(key, initialValue));
  const [storageEnabled, setStorageEnabled] = useState(true);
  useEffect(() => {
    if (!storageEnabled) return;
    try { localStorage.setItem(key, JSON.stringify(sanitizeLocalData(value))); }
    catch (error) { console.error("Unable to save REDLINE data to local storage.", error); }
  }, [key, value, storageEnabled]);
  return [value, setValue, setStorageEnabled];
}

function money(value) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(value) || 0); }
function cx(...values) { return values.filter(Boolean).join(" "); }
function Card({ children, className = "" }) { return <section className={cx("surface-card rounded-2xl border border-white/[.07] bg-[#151515]", className)}>{children}</section>; }
function Badge({ children, tone = "neutral", className = "" }) {
  const tones = { neutral: "bg-white/[.07] text-zinc-300", red: "bg-redline-red/10 text-redline-red", green: "bg-emerald-500/10 text-emerald-400", amber: "bg-amber-400/10 text-amber-300" };
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", tones[tone], className)}>{children}</span>;
}
function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = variant === "primary" ? "bg-redline-red text-white hover:bg-red-500 shadow-glow" :
    variant === "outline" ? "border border-white/10 bg-white/[.03] text-white hover:bg-white/[.08]" :
      variant === "ghost" ? "text-zinc-400 hover:bg-white/[.06] hover:text-white" : "border border-red-500/20 text-red-400 hover:bg-red-500/10";
  return <button className={cx("inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-50", styles, className)} {...props}>{children}</button>;
}
function Input({ label, className = "", ...props }) {
  return <label className={cx("block space-y-2", className)}>{label && <span className="text-xs font-semibold text-zinc-400">{label}</span>}
    <input className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-redline-red/60" {...props} />
  </label>;
}
function Select({ label, children, className = "", ...props }) {
  return <label className={cx("block space-y-2", className)}>{label && <span className="text-xs font-semibold text-zinc-400">{label}</span>}
    <select className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-3.5 py-3 text-sm text-white outline-none focus:border-redline-red/60" {...props}>{children}</select>
  </label>;
}
function SectionTitle({ eyebrow, title, description, action }) {
  return <div className="page-intro mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div>{eyebrow && <div className="page-eyebrow mb-2 text-[10px] font-black uppercase tracking-[.24em] text-redline-red">{eyebrow}</div>}
      <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm text-zinc-500">{description}</p>}</div>{action}
  </div>;
}
function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => { const close = e => e.key === "Escape" && onClose(); window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, [onClose]);
  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className={cx("animate-rise-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-[#131313] p-5 shadow-2xl sm:rounded-2xl sm:p-7", wide ? "max-w-3xl" : "max-w-xl")}>
      <div className="mb-6 flex items-center justify-between"><h2 className="text-lg font-bold text-white">{title}</h2><button onClick={onClose} className="rounded-full p-2 text-zinc-500 hover:bg-white/10 hover:text-white"><X size={18}/></button></div>{children}
    </div>
  </div>;
}
function EmptyState({ icon: Icon = Bike, title, text, action }) {
  return <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-6 text-center">
    <div className="mb-4 rounded-2xl bg-white/[.04] p-4 text-zinc-500"><Icon size={24}/></div><h3 className="font-bold text-white">{title}</h3><p className="mt-2 max-w-sm text-sm text-zinc-500">{text}</p>{action && <div className="mt-5">{action}</div>}
  </div>;
}
function Progress({ value, color = "bg-redline-red" }) {
  return <div className="h-1.5 overflow-hidden rounded-full bg-white/[.07]"><div className={cx("h-full rounded-full transition-all duration-500", color)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }}/></div>;
}
function BikeImage({ src, className = "", alt = "Motorcycle" }) {
  const [failed, setFailed] = useState(false);
  return <div className={cx("relative overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-950", className)}>
    {!failed && src ? <img src={src} onError={() => setFailed(true)} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" alt={alt} loading="lazy" decoding="async"/> : <div className="flex h-full items-center justify-center text-zinc-600"><Bike size={42}/></div>}
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/[.03]"/>
  </div>;
}

function AuthPage({ onContinueDemo }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const submit = e => {
    e.preventDefault();
    setError("Account sign-in and registration aren't available in this local-only version. Continue in the local demo.");
  };
  return <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090909] px-4 py-10">
    <div className="absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-red-600/10 blur-[130px]"/><div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-red-600/10 blur-[140px]"/>
    <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#111] shadow-2xl lg:grid-cols-[1.05fr_.95fr]">
      <div className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden p-10 lg:flex">
        <BikeImage src={bikePhotos.red} className="absolute inset-0 opacity-60"/>
        <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/30 to-[#090909]"/>
        <div className="relative flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-redline-red"><Gauge size={23}/></span><span className="text-xl font-black tracking-[.15em]">REDLINE</span></div>
        <div className="relative max-w-md"><Badge tone="red">The rider's ecosystem</Badge><h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-tight">Ride beyond<br/><span className="text-redline-red">the ordinary.</span></h1><p className="mt-5 text-sm leading-6 text-zinc-300">Your garage, your community, and everything that keeps you moving. All in one place.</p></div>
        <div className="relative flex gap-8 text-xs text-zinc-300"><span>01 — Build your garage</span><span>02 — Ride together</span></div>
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <div className="mb-10 flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-redline-red"><Gauge size={23}/></span><span className="text-xl font-black tracking-[.15em]">REDLINE</span></div>
        <p className="text-[10px] font-black uppercase tracking-[.25em] text-redline-red">{mode === "login" ? "Welcome back" : "Join the ride"}</p>
        <h2 className="mt-2 text-3xl font-black">{mode === "login" ? "Sign in to REDLINE" : "Create your account"}</h2>
        <p className="mt-2 text-sm text-zinc-500">This version runs locally in your browser. Continue with the demo to use REDLINE.</p>
        <div role="status" className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">Account sign-in and registration are unavailable in this local-only version.</div>
        <div role="tablist" aria-label="Account access" className="mt-6 grid grid-cols-2 rounded-xl border border-white/[.07] bg-[#0b0b0b] p-1">
          {[["login", "Sign in"], ["register", "Sign up"]].map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={mode === value} onClick={() => { setError(""); setMode(value); }} className={cx("rounded-lg px-4 py-2.5 text-sm font-bold transition", mode === value ? "bg-redline-red text-white" : "text-zinc-500 hover:text-white")}>{label}</button>)}
        </div>
        <form className="mt-5 space-y-4" onSubmit={submit}>
          {mode === "register" && <Input label="Username" autoComplete="username" placeholder="How riders know you" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required/>}
          <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required/>
          <Input label="Password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required/>
          {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          <Button className="w-full !py-3.5">{mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></Button>
        </form>
        <div className="mt-6 border-t border-white/[.07] pt-5">
          <Button className="w-full !py-3.5" onClick={onContinueDemo}>Continue in local demo <ArrowRight size={16}/></Button>
          <p className="mt-3 text-center text-[10px] leading-5 text-zinc-600">Demo data stays in this browser. No password is required or saved.</p>
        </div>
        <p className="mt-7 text-center text-sm text-zinc-500">{mode === "login" ? "New to REDLINE?" : "Already have an account?"} <button type="button" className="font-bold text-white hover:text-redline-red" onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}>{mode === "login" ? "Create account" : "Sign in"}</button></p>
      </div>
    </div>
  </div>;
}

function BikeWizard({ initialBike, onClose, onSave }) {
  const initial = initialBike || { brand: "", model: "", year: new Date().getFullYear(), cc: "", category: "Sport", color: "", hp: "", torque: "", weight: "", top: "", engine: "", transmission: "", purchaseDate: "", price: "", mileage: "", condition: "Excellent", ownership: "Owned", image: "", description: "", mods: "", services: [], favorite: false };
  const [bike, setBike] = useState(initial);
  const [step, setStep] = useState(0);
  const fileRef = useRef(null);
  const update = (key, value) => setBike(old => ({ ...old, [key]: value }));
  const steps = ["Bike info", "Specs", "Ownership", "Appearance", "Review"];
  const field = (key, label, type = "text", required = false) => <Input label={label} type={type} required={required} value={bike[key] ?? ""} onChange={e => update(key, e.target.value)} />;
  const upload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => update("image", reader.result);
    reader.readAsDataURL(file);
  };
  const next = e => {
    e.preventDefault();
    if (step === 0 && (!bike.brand.trim() || !bike.model.trim() || !bike.year || !bike.cc)) return;
    setStep(s => Math.min(4, s + 1));
  };
  const submit = e => { e.preventDefault(); onSave({ ...bike, year: Number(bike.year), cc: Number(bike.cc), hp: Number(bike.hp) || 0, torque: Number(bike.torque) || 0, weight: Number(bike.weight) || 0, top: Number(bike.top) || 0, price: Number(bike.price) || 0, mileage: Number(bike.mileage) || 0 }); };
  return <Modal title={initialBike ? "Edit motorcycle" : "Add to your garage"} onClose={onClose} wide>
    <div className="mb-6 flex items-center gap-1">{steps.map((label, index) => <div key={label} className="flex flex-1 items-center gap-2"><div className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold", index <= step ? "bg-redline-red text-white" : "bg-white/[.07] text-zinc-500")}>{index < step ? <Check size={14}/> : index + 1}</div><span className={cx("hidden text-[10px] font-semibold sm:block", index === step ? "text-white" : "text-zinc-600")}>{label}</span>{index < 4 && <div className={cx("h-px flex-1", index < step ? "bg-redline-red" : "bg-white/10")}/>}</div>)}</div>
    <form onSubmit={step === 4 ? submit : next} className="space-y-5">
      {step === 0 && <div className="grid gap-4 sm:grid-cols-2">{field("brand", "Brand", "text", true)}{field("model", "Model", "text", true)}{field("year", "Year", "number", true)}{field("cc", "Displacement (cc)", "number", true)}<Select label="Category" value={bike.category} onChange={e => update("category", e.target.value)}>{["Sport", "Superbike", "Naked", "Touring", "Adventure", "Cruiser", "Dirt", "Classic"].map(x => <option key={x}>{x}</option>)}</Select>{field("color", "Color")}</div>}
      {step === 1 && <div className="grid gap-4 sm:grid-cols-2">{field("hp", "Horsepower", "number")}{field("torque", "Torque (Nm)", "number")}{field("weight", "Wet weight (kg)", "number")}{field("top", "Top speed (km/h)", "number")}{field("engine", "Engine type")}{field("transmission", "Transmission")}</div>}
      {step === 2 && <div className="grid gap-4 sm:grid-cols-2">{field("purchaseDate", "Purchase date", "date")}{field("price", "Purchase price ($)", "number")}{field("mileage", "Current mileage", "number")}<Select label="Condition" value={bike.condition} onChange={e => update("condition", e.target.value)}>{["Excellent", "Good", "Fair", "Needs work"].map(x => <option key={x}>{x}</option>)}</Select><Select label="Ownership status" value={bike.ownership} onChange={e => update("ownership", e.target.value)}>{["Owned", "Financed", "Leased", "Previously owned"].map(x => <option key={x}>{x}</option>)}</Select></div>}
      {step === 3 && <div className="space-y-4"><div className="flex items-center gap-4"><div className="h-28 w-40 overflow-hidden rounded-xl border border-white/10">{bike.image ? <img src={bike.image} className="h-full w-full object-cover" alt="Motorcycle preview"/> : <div className="grid h-full place-items-center text-zinc-600"><ImagePlus/></div>}</div><div><Button type="button" variant="outline" onClick={() => fileRef.current?.click()}><ImagePlus size={16}/> Upload image</Button><p className="mt-2 text-xs text-zinc-600">JPG, PNG, or WebP. Kept in this browser.</p><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload}/></div></div><label className="block space-y-2"><span className="text-xs font-semibold text-zinc-400">Description</span><textarea rows="3" value={bike.description} onChange={e => update("description", e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] p-3 text-sm text-white outline-none focus:border-redline-red/60"/></label><label className="block space-y-2"><span className="text-xs font-semibold text-zinc-400">Modifications</span><textarea rows="2" value={bike.mods} onChange={e => update("mods", e.target.value)} placeholder="One per line or comma-separated" className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] p-3 text-sm text-white outline-none focus:border-redline-red/60"/></label></div>}
      {step === 4 && <div className="grid gap-5 sm:grid-cols-[.8fr_1.2fr]"><div className="h-48 overflow-hidden rounded-xl">{bike.image ? <img src={bike.image} className="h-full w-full object-cover" alt="Motorcycle"/> : <BikeImage src={bikePhotos.red} className="h-full"/>}</div><div><h3 className="text-xl font-black">{bike.year || "Year"} {bike.brand || "Brand"} {bike.model || "Model"}</h3><p className="mt-1 text-sm text-zinc-500">{bike.cc || "—"} cc · {bike.category} · {bike.color || "Color not set"}</p><div className="mt-5 grid grid-cols-2 gap-3 text-xs"><span className="text-zinc-500">Power <b className="block pt-1 text-white">{bike.hp || "—"} hp</b></span><span className="text-zinc-500">Mileage <b className="block pt-1 text-white">{Number(bike.mileage || 0).toLocaleString()} mi</b></span><span className="text-zinc-500">Condition <b className="block pt-1 text-white">{bike.condition}</b></span><span className="text-zinc-500">Value <b className="block pt-1 text-white">{money(bike.price)}</b></span></div></div></div>}
      <div className="flex items-center justify-between border-t border-white/[.07] pt-5">{step > 0 ? <Button type="button" variant="ghost" onClick={() => setStep(s => s - 1)}><ArrowLeft size={15}/> Back</Button> : <span className="text-xs text-zinc-600">* Required bike details</span>}{step < 4 ? <Button type="submit">Continue <ArrowRight size={15}/></Button> : <Button type="submit"><Check size={16}/>{initialBike ? "Save changes" : "Add motorcycle"}</Button>}</div>
    </form>
  </Modal>;
}

function App() {
  const [data, setData, setStorageEnabled] = usePersistentState(STORAGE_KEY, seeded);
  const [toast, setToast] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [toolkitExpanded, setToolkitExpanded] = useState(location.pathname.startsWith("/features"));
  const [expandedToolkitGroups, setExpandedToolkitGroups] = useState(["Ride & Maintenance"]);
  const notify = message => { setToast(message); window.setTimeout(() => setToast(""), 3200); };
  const update = useCallback(fn => setData(old => fn(structuredClone(old))), [setData]);
  const continueDemo = () => {
    setStorageEnabled(true);
    const localData = readPersistentValue(STORAGE_KEY, seeded);
    setData({ ...localData, authenticated: true });
    navigate("/");
  };
  const logout = () => {
    setData(current => ({ ...current, authenticated: false }));
    navigate("/login");
  };
  const path = location.pathname;
  const active = navItems.find(item => item.path === path || (item.path === "/features" && path.startsWith("/features/")) )?.label || "Overview";
  const unread = data.notifications.filter(n => !n.read).length;
  if (!data.authenticated || path === "/login" || path === "/register") return <AuthPage onContinueDemo={continueDemo}/>;
  const props = { data, update, notify, navigate, logout };
  return <div data-theme={data.user.theme} className={cx("min-h-screen text-zinc-100", data.user.theme === "light" ? "theme-light bg-zinc-100" : "bg-[#090909]")}>
    {sidebarOpen && <button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/70 lg:hidden"/>}
    <aside className={cx("app-sidebar fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[.06] bg-[#0d0d0d] transition-transform duration-300 lg:translate-x-0", sidebarOpen ? "translate-x-0" : "-translate-x-full")}>
      <div className="flex h-[76px] items-center justify-between border-b border-white/[.06] px-6"><Link to="/" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}><span className="grid h-9 w-9 place-items-center rounded-xl bg-redline-red shadow-glow"><Gauge size={21}/></span><span className="text-lg font-black tracking-[.18em]">REDLINE</span></Link><button className="text-zinc-500 lg:hidden" onClick={() => setSidebarOpen(false)}><X size={19}/></button></div>
      <div className="mx-4 mt-5 flex items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-red-500 to-red-900 text-xs font-black">{data.user.avatar || data.user.username.slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{data.user.username}</div><div className="text-[10px] text-zinc-500">Local demo · {data.user.xp} XP</div></div><Badge tone="red">Lv. {Math.floor((data.user.xp || 0) / 500) + 1}</Badge></div>
      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3 pb-4">{navItems.map(({ path: to, label, icon: Icon }) => to === "/features" ?
        <div key={to}>
          <div className={cx("flex items-center rounded-xl text-[13px] font-medium transition", active === label ? "bg-redline-red/10 text-redline-red" : "text-zinc-500 hover:bg-white/[.04] hover:text-zinc-100")}>
            <Link to={to} onClick={() => { setSidebarOpen(false); setToolkitExpanded(true); }} className="group flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5"><Icon size={17} strokeWidth={active === label ? 2.4 : 1.8}/><span className="truncate">{label}</span></Link>
            <button type="button" aria-label={`${toolkitExpanded ? "Collapse" : "Expand"} Riders Tool Kit sections`} aria-expanded={toolkitExpanded} onClick={() => setToolkitExpanded(expanded => !expanded)} className="rounded-lg p-2 text-zinc-500 hover:text-white"><ChevronDown size={15} className={cx("transition-transform", toolkitExpanded && "rotate-180")}/></button>
          </div>
          {toolkitExpanded && <div className="mt-1 space-y-1 border-l border-white/[.08] pl-2">{toolkitGroups.map(([group, links]) => {
            const expanded = expandedToolkitGroups.includes(group);
            return <div key={group}><button type="button" aria-expanded={expanded} onClick={() => setExpandedToolkitGroups(current => expanded ? current.filter(item => item !== group) : [...current, group])} className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-500 hover:bg-white/[.04] hover:text-zinc-200"><span>{group}</span><ChevronDown size={13} className={cx("transition-transform", expanded && "rotate-180")}/></button>{expanded && links.map(([id, title]) => <Link key={id} to={`${to}/${id}`} onClick={() => setSidebarOpen(false)} className={cx("block rounded-lg px-2.5 py-2 text-[11px] leading-4 transition", path === `${to}/${id}` ? "bg-redline-red/10 font-semibold text-redline-red" : "text-zinc-500 hover:bg-white/[.04] hover:text-zinc-100")}>{title}</Link>)}</div>;
          })}</div>}
        </div> :
        <Link key={to} to={to} onClick={() => setSidebarOpen(false)} className={cx("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition", active === label ? "bg-redline-red/10 text-redline-red" : "text-zinc-500 hover:bg-white/[.04] hover:text-zinc-100")}><Icon size={17} strokeWidth={active === label ? 2.4 : 1.8}/><span className="flex-1">{label}</span>{label === "Notifications" && unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-redline-red px-1 text-[10px] font-bold text-white">{unread}</span>}</Link>)}</nav>
      <div className="border-t border-white/[.06] p-4"><div className="rounded-xl bg-gradient-to-br from-redline-red/15 to-transparent p-4"><div className="flex items-center gap-2 text-xs font-bold"><Award size={15} className="text-redline-red"/> Weekend Wrench</div><div className="mt-2 text-[10px] text-zinc-500">Complete a guide to earn your next badge.</div><Progress value={62}/></div><button onClick={() => void logout()} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-500 transition hover:bg-white/[.04] hover:text-white"><LogOut size={15}/> Log out</button></div>
    </aside>
    <div className={cx("min-h-screen lg:pl-[260px]", data.user.theme === "light" ? "bg-zinc-100 text-zinc-900" : "bg-[#090909]")} style={{ backgroundColor: data.user.theme === "light" ? "#f4f4f5" : "#090909" }}>
      <header className="app-topbar sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/[.06] bg-[#090909]/90 px-4 backdrop-blur-xl sm:px-7">
        <div className="flex items-center gap-3"><button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-zinc-400 hover:bg-white/[.06] lg:hidden"><Menu size={19}/></button><span className="text-xs text-zinc-600">REDLINE <span className="px-1">/</span></span><span className="text-xs font-semibold text-zinc-300">{active}</span><Badge tone="amber">Local demo</Badge></div>
        <div className="flex items-center gap-2 sm:gap-4"><Link to="/notifications" className="relative rounded-xl p-2.5 text-zinc-500 hover:bg-white/[.05] hover:text-white"><Bell size={18}/>{unread > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-redline-red ring-2 ring-[#090909]"/>}</Link><Link to="/settings" className="flex items-center gap-2 rounded-full border border-white/[.08] bg-white/[.03] p-1 pr-3 hover:bg-white/[.07]"><span className="grid h-8 w-8 place-items-center rounded-full bg-redline-red/20 text-[10px] font-black text-red-300">{data.user.avatar || data.user.username.slice(0, 2).toUpperCase()}</span><span className="hidden max-w-28 truncate text-xs font-semibold sm:block">{data.user.username}</span><ChevronDown size={13} className="hidden text-zinc-500 sm:block"/></Link></div>
      </header>
      <main data-page={path === "/" ? "overview" : path.slice(1).split("/")[0]} className="mx-auto max-w-[1500px] px-4 pb-24 pt-7 sm:px-7 lg:px-9 lg:pb-10">
        <Routes>
          <Route path="/" element={<Dashboard {...props}/>}/>
          <Route path="/garage" element={<Garage {...props}/>}/>
          <Route path="/explore" element={<Explore {...props}/>}/>
          <Route path="/compare" element={<Compare {...props}/>}/>
          <Route path="/performance" element={<Performance {...props}/>}/>
          <Route path="/customizer" element={<Customizer {...props}/>}/>
          <Route path="/maintenance" element={<Maintenance {...props}/>}/>
          <Route path="/features" element={<React.Suspense fallback={<div className="p-6 text-sm text-zinc-500">Loading Rider Toolkit…</div>}><Features {...props}/></React.Suspense>}/>
          <Route path="/features/:featureId" element={<React.Suspense fallback={<div className="p-6 text-sm text-zinc-500">Loading Rider Toolkit…</div>}><Features {...props}/></React.Suspense>}/>
          <Route path="/marketplace" element={<Marketplace {...props}/>}/>
          <Route path="/community" element={<Community {...props}/>}/>
          <Route path="/wishlist" element={<Wishlist {...props}/>}/>
          <Route path="/leaderboard" element={<Leaderboard {...props}/>}/>
          <Route path="/notifications" element={<Notifications {...props}/>}/>
          <Route path="/settings" element={<SettingsPage {...props}/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-white/[.08] bg-[#0d0d0d]/95 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-xl lg:hidden">{navItems.slice(0, 5).map(({ path: to, label, icon: Icon }) => <Link key={to} to={to} className={cx("flex min-w-0 flex-col items-center gap-1 px-2 py-1.5 text-[9px] font-semibold", active === label ? "text-redline-red" : "text-zinc-600")}><Icon size={18}/><span>{label === "My Garage" ? "Garage" : label}</span></Link>)}</nav>
    </div>
    {toast && <div role="status" className="fixed bottom-20 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-white/10 bg-[#222] px-4 py-3 text-sm font-semibold shadow-2xl sm:bottom-6"><CheckCircle2 size={17} className="text-emerald-400"/>{toast}</div>}
  </div>;
}

function Dashboard({ data, update, notify, navigate }) {
  const total = data.garage.reduce((sum, bike) => sum + Number(bike.price || 0), 0);
  const featured = catalog[(new Date().getDate() - 1) % catalog.length];
  const serviceDue = data.garage.filter(b => b.mileage > 10000 || !b.services?.length).length;
  const quick = [{ label: "Add motorcycle", icon: Plus, path: "/garage" }, { label: "Find a guide", icon: Wrench, path: "/maintenance" }, { label: "Explore bikes", icon: Compass, path: "/explore" }, { label: "Community", icon: Users, path: "/community" }];
  return <div className="animate-rise-in space-y-7">
    <div className="dashboard-hero relative overflow-hidden rounded-3xl border border-white/[.08] bg-[#131313] p-5 sm:p-9">
      <div className="dashboard-hero-art absolute inset-0"><BikeImage src={bikePhotos.road} className="h-full opacity-60"/><div className="absolute inset-0"/></div>
      <div className="relative max-w-2xl"><Badge tone="red"><span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-redline-red"/> Your ride starts here</Badge><h1 className="mt-5 text-3xl font-black leading-tight tracking-tight sm:text-5xl">Good to see you,<br/><span className="text-redline-red">{data.user.username.split(" ")[0]}.</span></h1><p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">Your bikes, your people, your next adventure — all in one place.</p><div className="mt-6 flex flex-wrap gap-3"><Button onClick={() => navigate("/garage")}><Plus size={16}/> Add motorcycle</Button><Button variant="outline" onClick={() => navigate("/explore")}>Explore bikes <ArrowRight size={15}/></Button></div></div>
      <div className="relative mt-7 grid grid-cols-2 gap-3 md:max-w-[580px]"><StatCard label="In your garage" value={data.garage.length} icon={Bike}/><StatCard label="Garage value" value={money(total)} icon={Gauge}/><StatCard label="Saved bikes" value={data.wishlist.length} icon={Heart}/><StatCard label="Service reminders" value={serviceDue} icon={Wrench} accent/></div>
    </div>
    <div className="grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
      <div className="space-y-6"><div><div className="mb-4 flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.22em] text-redline-red">Your next move</p><h2 className="mt-1 text-xl font-black">Quick access</h2></div></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{quick.map(({ label, icon: Icon, path }) => <button key={label} onClick={() => navigate(path)} className="group rounded-2xl border border-white/[.07] bg-[#151515] p-4 text-left transition hover:-translate-y-0.5 hover:border-redline-red/30"><span className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-redline-red/10 text-redline-red transition group-hover:bg-redline-red group-hover:text-white"><Icon size={18}/></span><span className="text-xs font-bold">{label}</span><ArrowRight size={13} className="ml-auto mt-3 text-zinc-700 group-hover:text-redline-red"/></button>)}</div></div>
        <Card className="overflow-hidden"><div className="flex items-center justify-between px-5 pt-5"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-zinc-600">On the radar</p><h2 className="mt-1 text-lg font-black">Your garage</h2></div><button onClick={() => navigate("/garage")} className="text-xs font-semibold text-redline-red">View garage <ArrowRight className="ml-1 inline" size={13}/></button></div><div className="grid gap-3 p-4 sm:grid-cols-2">{data.garage.slice(0, 2).map(bike => <div key={bike.id} className="group flex gap-3 rounded-xl border border-white/[.06] bg-[#101010] p-2"><BikeImage src={bike.image || bikePhotos.red} className="h-20 w-24 shrink-0 rounded-lg"/><div className="min-w-0 self-center"><h3 className="truncate text-sm font-bold">{bike.brand} {bike.model}</h3><p className="mt-1 text-xs text-zinc-500">{bike.year} · {bike.cc} cc</p><p className="mt-2 text-[10px] text-zinc-600">{Number(bike.mileage).toLocaleString()} mi</p></div></div>)}</div></Card>
        <Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-zinc-600">Service reminder</p><h2 className="mt-1 text-lg font-black">Keep it road ready</h2></div><span className="rounded-xl bg-amber-400/10 p-2.5 text-amber-300"><Wrench size={18}/></span></div><p className="mt-3 text-sm leading-6 text-zinc-500">{serviceDue ? `${serviceDue} bike${serviceDue > 1 ? "s" : ""} may need a service check. Review your maintenance log and manufacturer's schedule.` : "You're on top of service. Keep logging maintenance as you go."}</p><Button variant="outline" className="mt-4" onClick={() => navigate("/maintenance")}>Open maintenance <ArrowRight size={14}/></Button></Card></div>
      <div className="space-y-6"><Card className="overflow-hidden"><div className="relative h-52"><BikeImage src={featured.image} className="h-full"/><div className="absolute left-4 top-4"><Badge tone="red">Motorcycle of the day</Badge></div><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-5"><p className="text-xs font-bold uppercase tracking-widest text-red-300">{featured.year} · {featured.category}</p><h2 className="mt-1 text-2xl font-black">{featured.brand} {featured.model}</h2></div></div><div className="grid grid-cols-3 divide-x divide-white/[.07] p-4 text-center"><div><p className="text-lg font-black">{featured.cc}</p><p className="text-[9px] uppercase tracking-wider text-zinc-600">CC</p></div><div><p className="text-lg font-black">{featured.hp}</p><p className="text-[9px] uppercase tracking-wider text-zinc-600">HP</p></div><div><p className="text-lg font-black">{featured.top}</p><p className="text-[9px] uppercase tracking-wider text-zinc-600">KM/H</p></div></div></Card>
        <Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-zinc-600">Your journey</p><h2 className="mt-1 text-lg font-black">Rider level</h2></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-redline-red/10 text-redline-red"><Award size={20}/></span></div><div className="mt-5 flex items-end justify-between"><span className="text-sm font-bold">{["Beginner", "Enthusiast", "Expert", "Legend", "REDLINE Elite"][Math.min(4, Math.floor((data.user.xp || 0) / 500))]}</span><span className="text-xs text-zinc-500">{data.user.xp % 500} / 500 XP</span></div><div className="mt-3"><Progress value={(data.user.xp % 500) / 5}/></div><p className="mt-4 text-xs leading-5 text-zinc-600">Earn XP by maintaining your bikes, sharing rides, and building your collection.</p></Card>
        <Card className="p-5"><div className="mb-4 flex items-center justify-between"><h3 className="font-bold">Community pulse</h3><button onClick={() => navigate("/community")} className="text-xs text-redline-red">See all</button></div>{data.posts.slice(0, 2).map(post => <div key={post.id} className="flex gap-3 border-t border-white/[.06] py-3 first:border-0"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[.08] text-[10px] font-bold">{post.avatar}</span><div className="min-w-0"><p className="text-xs font-bold">{post.user}<span className="ml-2 font-normal text-zinc-600">{post.time}</span></p><p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">{post.text}</p></div></div>)}</Card></div>
    </div>
  </div>;
}
function StatCard({ label, value, icon: Icon, accent }) {
  return <div className="rounded-xl border border-white/[.07] bg-[#0d0d0d]/70 p-3.5"><div className="flex items-center justify-between"><span className="text-[10px] font-semibold text-zinc-500">{label}</span><Icon size={15} className={accent ? "text-amber-300" : "text-zinc-600"}/></div><div className="mt-2 text-xl font-black tracking-tight">{value}</div></div>;
}

function Garage({ data, update, notify }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState("grid");
  const [modalBike, setModalBike] = useState(null);
  const [detail, setDetail] = useState(null);
  const [serviceBike, setServiceBike] = useState(null);
  const [service, setService] = useState({ name: "", date: new Date().toISOString().slice(0, 10), mileage: "" });
  const filtered = useMemo(() => data.garage.filter(b => `${b.brand} ${b.model} ${b.year} ${b.category}`.toLowerCase().includes(query.toLowerCase())), [data.garage, query]);
  const save = bike => {
    const isNew = !bike.id;
    update(d => {
      if (bike.id) d.garage = d.garage.map(b => b.id === bike.id ? bike : b);
      else { bike.id = `g-${Date.now()}`; d.garage.unshift(bike); d.user.xp += 100; }
      return d;
    });
    setModalBike(null); notify(isNew ? "Motorcycle added — +100 XP" : "Motorcycle saved to your garage.");
  };
  const remove = bike => { if (!window.confirm(`Remove ${bike.brand} ${bike.model} from your garage?`)) return; update(d => { d.garage = d.garage.filter(b => b.id !== bike.id); return d; }); notify("Motorcycle removed."); };
  const toggleFavorite = bike => update(d => { d.garage = d.garage.map(b => b.id === bike.id ? { ...b, favorite: !b.favorite } : b); return d; });
  const addService = e => { e.preventDefault(); if (!service.name.trim() || !service.mileage) return; update(d => { d.garage = d.garage.map(b => b.id === serviceBike.id ? { ...b, mileage: Number(service.mileage), services: [{ ...service, mileage: Number(service.mileage) }, ...(b.services || [])] } : b); d.user.xp += 35; return d; }); setServiceBike(null); setService({ name: "", date: new Date().toISOString().slice(0, 10), mileage: "" }); notify("Service record added — +35 XP"); };
  const totalValue = data.garage.reduce((sum, b) => sum + Number(b.price || 0), 0);
  const featuredBike = data.garage.find(bike => bike.favorite) || data.garage[0];
  return <div className="animate-rise-in"><SectionTitle eyebrow="Your collection" title="My Garage" description={`${data.garage.length} motorcycles · ${money(totalValue)} total purchase value`} action={<Button onClick={() => setModalBike({})}><Plus size={16}/> Add motorcycle</Button>}/>
    {featuredBike && <div className="garage-feature mb-6">
      <BikeImage src={featuredBike.image || bikePhotos.red} alt={`${featuredBike.brand} ${featuredBike.model}`} className="garage-feature-image"/>
      <div className="garage-feature-shade"/>
      <div className="garage-feature-copy">
        <p className="garage-feature-kicker">REDLINE COLLECTION / 01</p>
        <h2>{featuredBike.year} {featuredBike.brand}<br/><span>{featuredBike.model}</span></h2>
        <div className="garage-feature-specs">
          <span><b>{featuredBike.hp || "—"}</b> HP</span><span><b>{featuredBike.cc || "—"}</b> CC</span><span><b>{Number(featuredBike.mileage || 0).toLocaleString()}</b> MI</span>
        </div>
      </div>
      <button className="garage-feature-open" onClick={() => setDetail(featuredBike)}>View machine <ArrowRight size={14}/></button>
    </div>}
    <div className="mb-5 flex flex-wrap items-center gap-3"><div className="relative min-w-[220px] flex-1 sm:max-w-sm"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your garage..." className="w-full rounded-xl border border-white/[.08] bg-[#151515] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-redline-red/50"/></div><div className="flex rounded-xl border border-white/[.08] bg-[#151515] p-1"><button onClick={() => setView("grid")} className={cx("rounded-lg px-3 py-2 text-xs", view === "grid" ? "bg-white/10 text-white" : "text-zinc-600")}>Grid</button><button onClick={() => setView("list")} className={cx("rounded-lg px-3 py-2 text-xs", view === "list" ? "bg-white/10 text-white" : "text-zinc-600")}>List</button></div></div>
    {!filtered.length ? <EmptyState title={query ? "No bikes match" : "Your garage is waiting"} text={query ? "Try a different search." : "Add your motorcycle collection to keep specs, services, and value in one place."} action={!query && <Button onClick={() => setModalBike({})}><Plus size={15}/> Add your first bike</Button>}/> :
      <div className={view === "grid" ? "grid gap-5 md:grid-cols-2 xl:grid-cols-3" : "space-y-3"}>{filtered.map(bike => <Card key={bike.id} className={cx("group overflow-hidden transition hover:border-white/15", view === "list" && "flex")}><div className={cx("relative block w-full", view === "list" && "w-40 shrink-0")}><BikeImage src={bike.image || bikePhotos.red} className={view === "list" ? "h-full min-h-36" : "h-48"}/><div className="absolute left-3 top-3 flex gap-2"><Badge tone="red">{bike.category}</Badge>{bike.favorite && <Badge><Star size={10} className="mr-1 fill-amber-300 text-amber-300"/> Favorite</Badge>}</div><button onClick={() => toggleFavorite(bike)} className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white backdrop-blur hover:text-redline-red"><Heart size={15} className={bike.favorite ? "fill-redline-red text-redline-red" : ""}/></button></div><div className="min-w-0 flex-1 p-4"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">{bike.year} · {bike.cc} CC</p><h3 className="mt-1 text-lg font-black">{bike.brand} {bike.model}</h3></div><button className="rounded-lg p-1 text-zinc-600 hover:bg-white/[.06] hover:text-white" onClick={() => setModalBike(bike)} aria-label="Edit motorcycle"><MoreHorizontal size={18}/></button></div><p className="mt-3 line-clamp-1 text-xs text-zinc-500">{bike.color || "Color not set"} · {Number(bike.mileage).toLocaleString()} mi</p><div className="mt-4 grid grid-cols-3 border-y border-white/[.06] py-3 text-center"><div><b className="text-sm">{bike.hp || "—"}</b><p className="mt-1 text-[9px] uppercase text-zinc-600">HP</p></div><div><b className="text-sm">{bike.top || "—"}</b><p className="mt-1 text-[9px] uppercase text-zinc-600">KM/H</p></div><div><b className="text-sm">{money(bike.price)}</b><p className="mt-1 text-[9px] uppercase text-zinc-600">Paid</p></div></div><div className="mt-3 flex items-center justify-between gap-2"><Button variant="outline" className="!px-3 !py-2 text-xs" onClick={() => { setServiceBike(bike); setService({ name: "", date: new Date().toISOString().slice(0, 10), mileage: bike.mileage }); }}><Wrench size={13}/> Log service</Button><div className="flex gap-1"><button onClick={() => setDetail(bike)} title="View details" className="rounded-lg p-2 text-zinc-500 hover:bg-white/[.06] hover:text-white"><ChevronRight size={15}/></button><button onClick={() => remove(bike)} title="Delete bike" className="rounded-lg p-2 text-zinc-600 hover:bg-red-500/10 hover:text-red-400"><Trash2 size={14}/></button></div></div></div></Card>)}</div>}
    {modalBike && <BikeWizard initialBike={modalBike.id ? modalBike : undefined} onClose={() => setModalBike(null)} onSave={save}/>}
    {detail && <Modal title="Motorcycle details" onClose={() => setDetail(null)} wide><div className="grid gap-5 sm:grid-cols-[1fr_1fr]"><BikeImage src={detail.image || bikePhotos.red} className="h-52 rounded-xl"/><div><Badge tone="red">{detail.year} · {detail.category}</Badge><h2 className="mt-3 text-2xl font-black">{detail.brand} {detail.model}</h2><p className="mt-2 text-sm text-zinc-500">{detail.description || "No description added."}</p><div className="mt-5 grid grid-cols-2 gap-3 text-xs">{[["Displacement", `${detail.cc} cc`], ["Power", `${detail.hp || "—"} hp`], ["Torque", `${detail.torque || "—"} Nm`], ["Weight", `${detail.weight || "—"} kg`], ["Top speed", `${detail.top || "—"} km/h`], ["Engine", detail.engine || "—"], ["Transmission", detail.transmission || "—"], ["Mileage", `${Number(detail.mileage).toLocaleString()} mi`]].map(([k, v]) => <div key={k} className="rounded-lg bg-white/[.03] p-3"><p className="text-zinc-600">{k}</p><p className="mt-1 font-bold text-zinc-200">{v}</p></div>)}</div></div></div><div className="mt-6"><h3 className="mb-3 text-sm font-bold">Service history</h3>{detail.services?.length ? detail.services.map((s, i) => <div key={i} className="flex justify-between border-t border-white/[.06] py-3 text-xs"><span>{s.name}</span><span className="text-zinc-500">{s.date} · {Number(s.mileage).toLocaleString()} mi</span></div>) : <p className="text-xs text-zinc-600">No services logged yet.</p>}</div><div className="mt-5 flex justify-end"><Button variant="outline" onClick={() => { setModalBike(detail); setDetail(null); }}>Edit motorcycle</Button></div></Modal>}
    {serviceBike && <Modal title={`Log service · ${serviceBike.model}`} onClose={() => setServiceBike(null)}><form className="space-y-4" onSubmit={addService}><Input label="Service performed" placeholder="e.g. Oil & filter change" value={service.name} onChange={e => setService({ ...service, name: e.target.value })} required/><div className="grid grid-cols-2 gap-3"><Input label="Date" type="date" value={service.date} onChange={e => setService({ ...service, date: e.target.value })} required/><Input label="Odometer (mi)" type="number" min="0" value={service.mileage} onChange={e => setService({ ...service, mileage: e.target.value })} required/></div><Button className="w-full">Save service record</Button></form></Modal>}
  </div>;
}

function Explore({ data, update, notify }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const categories = ["All", ...new Set(catalog.map(b => b.category))];
  const brands = ["All", ...new Set(catalog.map(b => b.brand))];
  const bikes = useMemo(() => catalog.filter(b => `${b.brand} ${b.model}`.toLowerCase().includes(query.toLowerCase()) && (category === "All" || b.category === category) && (brand === "All" || b.brand === brand) && (!maxPrice || b.price <= Number(maxPrice))), [query, category, brand, maxPrice]);
  const add = bike => {
    if (data.garage.some(b => b.brand === bike.brand && b.model === bike.model)) { notify("This motorcycle is already in your garage."); return; }
    update(d => { d.garage.unshift({ ...bike, id: `g-${Date.now()}`, color: "", mileage: 0, condition: "Excellent", ownership: "Owned", purchaseDate: "", description: "Added from Motorcycle Explorer.", mods: "", favorite: false, services: [] }); d.user.xp += 100; return d; });
    notify(`${bike.brand} ${bike.model} added to your garage — +100 XP`);
  };
  const editorialBike = catalog[0];
  return <div className="animate-rise-in"><SectionTitle eyebrow="Find your next machine" title="Motorcycle Explorer" description="A curated catalog of standout motorcycles. Specs and prices are indicative manufacturer or market references."/>
    <div className="explorer-feature mb-6">
      <BikeImage src={editorialBike.image} alt={`${editorialBike.brand} ${editorialBike.model}`} className="explorer-feature-image"/>
      <div className="explorer-feature-overlay"/>
      <div className="explorer-feature-content">
        <p className="explorer-feature-kicker">REDLINE EDITION / 001 · SUPERBIKE</p>
        <h2>{editorialBike.brand}<br/><span>{editorialBike.model}</span></h2>
        <p>{editorialBike.year} · {editorialBike.cc.toLocaleString()} cc · {editorialBike.hp} hp</p>
        <Button className="mt-5" variant="outline" onClick={() => add(editorialBike)}><Plus size={15}/> Add to garage</Button>
      </div>
      <div className="explorer-feature-index">01<span> / 06</span></div>
    </div>
    <Card className="mb-6 p-4"><div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr]"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search makes and models" className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] py-3 pl-9 pr-3 text-sm outline-none focus:border-redline-red/50"/></div><Select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(x => <option key={x}>{x}</option>)}</Select><Select value={brand} onChange={e => setBrand(e.target.value)}>{brands.map(x => <option key={x}>{x}</option>)}</Select><Input type="number" placeholder="Max price ($)" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}/></div><div className="mt-3 flex items-center gap-2 text-[10px] text-zinc-600"><SlidersHorizontal size={13}/> Filters work locally against the included catalog.</div></Card>
    {!bikes.length ? <EmptyState icon={Search} title="No motorcycles found" text="Try clearing one or more filters."/> : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{bikes.map(bike => <Card key={bike.id} className="group overflow-hidden"><div className="relative h-48"><BikeImage src={bike.image} className="h-full"/><Badge tone="red" className="absolute left-3 top-3">{bike.category}</Badge></div><div className="p-5"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">{bike.year} · {bike.cc} cc</p><h3 className="mt-1 text-lg font-black">{bike.brand} {bike.model}</h3></div><span className="text-sm font-bold text-redline-red">{money(bike.price)}</span></div><div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#0d0d0d] p-3 text-center"><div><b className="text-sm">{bike.hp}</b><p className="text-[9px] uppercase text-zinc-600">HP</p></div><div><b className="text-sm">{bike.top}</b><p className="text-[9px] uppercase text-zinc-600">KM/H</p></div><div><b className="text-sm">{bike.weight}</b><p className="text-[9px] uppercase text-zinc-600">KG</p></div></div><p className="mt-3 text-[10px] text-zinc-600">{bike.engine} · {bike.acceleration} 0–100 km/h · {bike.fuel} tank</p><Button variant="outline" className="mt-4 w-full" onClick={() => add(bike)}><Plus size={15}/> Add to garage</Button></div></Card>)}</div>}
  </div>;
}

function Compare() {
  const [selected, setSelected] = useState(["pani-v4", "r1"]);
  const rows = [["Engine displacement", "cc", b => b.cc], ["Horsepower", "hp", b => b.hp], ["Torque", "Nm", b => b.torque], ["Wet weight", "kg", b => b.weight, true], ["Top speed", "km/h", b => b.top], ["0–100 km/h", "", b => b.acceleration, true], ["Fuel capacity", "", b => b.fuel], ["MSRP", "", b => money(b.price), true]];
  const chosen = selected.map(id => catalog.find(b => b.id === id)).filter(Boolean);
  const toggle = id => setSelected(old => old.includes(id) ? old.filter(x => x !== id) : old.length < 3 ? [...old, id] : old);
  return <div className="animate-rise-in"><SectionTitle eyebrow="Choose your machine" title="Motorcycle Comparison" description="Compare up to three models using specifications from the included reference catalog."/>
    <Card className="mb-6 p-4"><div className="flex flex-wrap gap-2">{catalog.map(bike => <button key={bike.id} onClick={() => toggle(bike.id)} className={cx("rounded-xl border px-3 py-2 text-xs font-semibold transition", selected.includes(bike.id) ? "border-redline-red/50 bg-redline-red/10 text-red-300" : "border-white/[.08] bg-[#0e0e0e] text-zinc-500 hover:text-white")}>{selected.includes(bike.id) && <Check size={12} className="mr-1 inline"/>}{bike.brand} {bike.model}</button>)}</div><p className="mt-3 text-[10px] text-zinc-600">Select up to three motorcycles. At least one must remain selected.</p></Card>
    {!chosen.length ? <EmptyState title="Choose motorcycles" text="Pick a model above to start comparing."/> : <div className="overflow-x-auto rounded-2xl border border-white/[.07] bg-[#151515]"><table className="w-full min-w-[640px] text-left"><thead><tr className="border-b border-white/[.07]"><th className="p-4 text-[10px] uppercase tracking-wider text-zinc-600">Specification</th>{chosen.map(b => <th key={b.id} className="p-4"><div className="text-[10px] font-bold uppercase tracking-wider text-redline-red">{b.year}</div><div className="mt-1 text-sm font-black">{b.brand} {b.model}</div></th>)}</tr></thead><tbody>{rows.map(([label, unit, get, lower]) => { const values = chosen.map(get); const numeric = values.every(v => typeof v === "number"); const best = numeric ? (lower ? Math.min(...values) : Math.max(...values)) : null; return <tr key={label} className="border-b border-white/[.05] last:border-0"><td className="p-4 text-xs font-semibold text-zinc-500">{label}</td>{chosen.map((b, i) => <td key={b.id} className={cx("p-4 text-sm font-bold", numeric && values[i] === best ? "text-emerald-300" : "text-zinc-200")}>{values[i]} {unit && <span className="text-[10px] font-normal text-zinc-600">{unit}</span>}{numeric && values[i] === best && <CheckCircle2 size={13} className="ml-1 inline text-emerald-400"/>}</td>)}</tr>; })}</tbody></table><div className="border-t border-white/[.07] p-4 text-[10px] text-zinc-600">Green highlights show the strongest numeric value (lower is better for weight and acceleration). Manufacturer specs may vary by market.</div></div>}
  </div>;
}

function Performance({ data }) {
  const bike = data.garage.find(b => b.favorite) || data.garage[0];
  const [active, setActive] = useState(bike?.id || "");
  const current = data.garage.find(b => b.id === active) || bike;
  const chart = current ? [{ name: "Engine", value: 68 }, { name: "Power", value: Math.min(100, current.hp / 2.4) }, { name: "Agility", value: Math.max(25, 100 - current.weight / 3) }, { name: "Speed", value: Math.min(100, current.top / 3.4) }, { name: "Range", value: 64 }] : [];
  return <div className="animate-rise-in"><SectionTitle eyebrow="Machine telemetry" title="Performance Center" description="Understand your bike's performance profile at a glance. Values are sourced from your garage entries unless marked as manufacturer references." action={data.garage.length > 1 && <Select value={current?.id} onChange={e => setActive(e.target.value)}>{data.garage.map(b => <option value={b.id} key={b.id}>{b.brand} {b.model}</option>)}</Select>}/>
    {!current ? <EmptyState icon={Gauge} title="Add a motorcycle to begin" text="Performance insights use motorcycle details from your garage."/> : <div className="space-y-6"><Card className="grid overflow-hidden lg:grid-cols-[1.1fr_.9fr]"><div className="relative min-h-60"><BikeImage src={current.image || bikePhotos.red} className="absolute inset-0 h-full"/><div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"/><div className="absolute bottom-6 left-6"><Badge tone="red">Garage data</Badge><h2 className="mt-3 text-3xl font-black">{current.brand} {current.model}</h2><p className="mt-1 text-sm text-zinc-300">{current.year} · {current.engine || "Engine type not entered"}</p></div></div><div className="grid grid-cols-2 gap-3 p-5 sm:p-7">{[["Horsepower", current.hp, "HP", Zap], ["Torque", current.torque, "NM", Activity], ["Power / weight", current.weight ? (current.hp / current.weight).toFixed(2) : "—", "HP/KG", Gauge], ["Top speed", current.top, "KM/H", ArrowRight]].map(([label, value, unit, Icon]) => <div key={label} className="rounded-xl border border-white/[.06] bg-[#101010] p-4"><Icon size={16} className="text-redline-red"/><p className="mt-4 text-2xl font-black">{value || "—"}<span className="ml-1 text-[10px] font-bold text-zinc-600">{unit}</span></p><p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-600">{label}</p></div>)}</div></Card>
    <div className="grid gap-5 lg:grid-cols-2"><Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Ride profile</p><h3 className="mt-1 text-lg font-black">Performance index</h3></div><Badge tone="green">Estimated</Badge></div><div className="mt-5 h-64"><React.Suspense fallback={<div className="grid h-full place-items-center text-xs text-zinc-500">Loading chart…</div>}><PerformanceChart data={chart}/></React.Suspense></div></Card><Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Technical data</p><h3 className="mt-1 text-lg font-black">Specification sheet</h3></div><Badge>Owner entered</Badge></div><div className="mt-4">{[["Displacement", `${current.cc} cc`], ["Wet weight", `${current.weight || "—"} kg`], ["Transmission", current.transmission || "Not recorded"], ["Mileage", `${Number(current.mileage).toLocaleString()} mi`], ["Condition", current.condition || "Not recorded"], ["Engine", current.engine || "Not recorded"]].map(([k, v]) => <div key={k} className="flex justify-between border-t border-white/[.06] py-3 text-xs"><span className="text-zinc-500">{k}</span><b>{v}</b></div>)}</div><p className="mt-4 flex gap-2 text-[10px] leading-5 text-zinc-600"><CircleHelp size={13} className="mt-0.5 shrink-0"/> All calculations are estimates based on user-entered values. Always confirm specifications against the manufacturer's documentation.</p></Card></div></div>}
  </div>;
}

function Customizer({ data, update, notify }) {
  const colors = [{ name: "Factory red", hex: "#c8192e" }, { name: "Stealth black", hex: "#171717" }, { name: "Track blue", hex: "#2358a5" }, { name: "Titanium", hex: "#7d8184" }, { name: "Acid lime", hex: "#8aa525" }];
  const [bikeId, setBikeId] = useState(data.garage[0]?.id || "");
  const bike = data.garage.find(b => b.id === bikeId);
  const configurations = data.customizations || {};
  const config = configurations[bikeId] || { paint: colors[0].name, wheels: "Forged black", exhaust: "Titanium performance", fairings: "OEM race", decals: "REDLINE number kit" };
  const change = (key, value) => update(d => { d.customizations = { ...(d.customizations || {}), [bikeId]: { ...config, [key]: value } }; return d; });
  const configOptions = { wheels: ["Forged black", "Bronze alloy", "Polished silver"], exhaust: ["Titanium performance", "Carbon shorty", "Factory standard"], fairings: ["OEM race", "Carbon fiber", "Track spec"], decals: ["REDLINE number kit", "Minimal stripe", "No decals"] };
  return <div className="animate-rise-in"><SectionTitle eyebrow="Make it yours" title="Bike Customizer" description="Preview a personal setup and save your configuration locally." action={data.garage.length > 0 && <Select value={bikeId} onChange={e => setBikeId(e.target.value)}>{data.garage.map(b => <option key={b.id} value={b.id}>{b.brand} {b.model}</option>)}</Select>}/>
    {!bike ? <EmptyState icon={Sparkles} title="No bike to customize" text="Add a motorcycle to your garage to create a custom build."/> : <div className="grid gap-6 xl:grid-cols-[1.35fr_.8fr]"><Card className="overflow-hidden"><div className="relative h-[360px] sm:h-[480px]"><BikeImage src={bike.image || bikePhotos.red} className="h-full"/><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"/><div className="absolute left-5 top-5"><Badge tone="red">Build preview</Badge></div><div className="absolute bottom-5 left-5"><p className="text-xs uppercase tracking-widest text-zinc-300">{bike.year} · {bike.cc} cc</p><h2 className="mt-1 text-3xl font-black">{bike.brand} {bike.model}</h2></div><div className="absolute bottom-6 right-6 h-12 w-12 rounded-full border-2 border-white/30 shadow-xl" style={{ backgroundColor: colors.find(c => c.name === config.paint)?.hex || "#c8192e" }}/></div><div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">{Object.entries(config).map(([key, value]) => <div key={key} className="rounded-xl bg-[#0e0e0e] p-3"><p className="text-[9px] uppercase tracking-wider text-zinc-600">{key}</p><p className="mt-1 truncate text-xs font-bold">{value}</p></div>)}</div></Card><Card className="p-5 sm:p-6"><div className="mb-5"><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Design studio</p><h3 className="mt-1 text-xl font-black">Build configuration</h3></div><div className="space-y-5"><div><div className="mb-3 text-xs font-bold text-zinc-400">Paint color</div><div className="flex flex-wrap gap-3">{colors.map(color => <button key={color.name} title={color.name} onClick={() => change("paint", color.name)} className={cx("h-9 w-9 rounded-full border-2 transition", config.paint === color.name ? "border-white ring-2 ring-redline-red/60 ring-offset-2 ring-offset-[#151515]" : "border-white/10")} style={{ backgroundColor: color.hex }}/>)}</div><p className="mt-2 text-[10px] text-zinc-600">{config.paint}</p></div>{Object.entries(configOptions).map(([key, options]) => <Select key={key} label={key[0].toUpperCase() + key.slice(1)} value={config[key]} onChange={e => change(key, e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</Select>)}<Button className="w-full" onClick={() => notify("Custom setup saved in your browser.")}><Check size={15}/> Save configuration</Button><p className="text-center text-[10px] text-zinc-600">Visual selections are a concept preview, not a fitment guarantee.</p></div></Card></div>}
  </div>;
}

function Maintenance({ data, update, notify }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [guide, setGuide] = useState(null);
  const [step, setStep] = useState(0);
  const [bikeId, setBikeId] = useState(data.garage[0]?.id || "");
  const groups = ["All", ...new Set(guides.map(g => g.group))];
  const filtered = guides.filter(g => (group === "All" || g.group === group) && `${g.title} ${g.group}`.toLowerCase().includes(query.toLowerCase()));
  const completed = data.completedGuides || [];
  const saved = data.savedGuides || [];
  const openGuide = g => { setGuide(g); setStep(0); };
  const toggleSaved = g => update(d => { d.savedGuides = d.savedGuides.includes(g.id) ? d.savedGuides.filter(x => x !== g.id) : [...d.savedGuides, g.id]; return d; });
  const toggleStep = (g, index) => update(d => { d.guideSteps = { ...(d.guideSteps || {}), [g.id]: { ...(d.guideSteps?.[g.id] || {}), [index]: !d.guideSteps?.[g.id]?.[index] } }; return d; });
  const markDone = g => {
    if (completed.includes(g.id)) { notify("This guide is already marked complete."); return; }
    update(d => { d.completedGuides = [...(d.completedGuides || []), g.id]; d.user.xp += 75; if (bikeId) d.garage = d.garage.map(b => b.id === bikeId ? { ...b, services: [{ name: g.title, date: new Date().toISOString().slice(0, 10), mileage: b.mileage, note: "Completed guide" }, ...(b.services || [])] } : b); return d; });
    notify("Guide completed — +75 XP and service added to your garage."); setGuide(null);
  };
  return <div className="animate-rise-in"><SectionTitle eyebrow="Care for the ride" title="Maintenance Center" description="Clear, safety-first walkthroughs for common motorcycle upkeep."/>
    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[.06] p-4"><ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-300"/><div><p className="text-xs font-bold text-amber-200">Safety comes first</p><p className="mt-1 text-xs leading-5 text-amber-100/60">These guides are general educational references. Always follow your motorcycle manufacturer's service manual. For brakes, tires, steering, fuel systems, or any safety-critical repair, use a qualified professional if you are uncertain.</p></div></div>
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a guide..." className="w-full rounded-xl border border-white/[.08] bg-[#151515] py-3 pl-9 pr-3 text-sm outline-none focus:border-redline-red/50"/></div><Select value={group} onChange={e => setGroup(e.target.value)}>{groups.map(g => <option key={g}>{g}</option>)}</Select></div>
    {filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(g => { const steps = data.guideSteps?.[g.id] || {}; const progress = Math.round(Object.values(steps).filter(Boolean).length / g.steps.length * 100); const done = completed.includes(g.id); return <Card key={g.id} className="p-4 transition hover:border-white/15"><div className="relative mb-4 h-36 overflow-hidden rounded-xl"><BikeImage src={guideImages[g.id]} className="h-full"/><Badge tone="red" className="absolute bottom-3 left-3">{g.group} guide</Badge><button aria-label={saved.includes(g.id) ? "Unsave guide" : "Save guide"} onClick={() => toggleSaved(g)} className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white hover:text-redline-red">{saved.includes(g.id) ? <BookmarkCheck size={16} className="text-redline-red"/> : <Bookmark size={16}/>}</button></div><div className="flex items-center gap-2"><Badge tone={g.level === "Beginner" ? "green" : "amber"}>{g.level}</Badge><span className="text-[10px] text-zinc-600">{g.steps.length} steps</span></div><h3 className="mt-3 text-lg font-black">{g.title}</h3><div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-600"><span className="flex items-center gap-1"><Clock3 size={12}/>{g.duration}</span></div><div className="mt-5"><div className="mb-2 flex justify-between text-[10px]"><span className="text-zinc-600">{done ? "Completed" : "Your progress"}</span><span className={done ? "text-emerald-400" : "text-zinc-400"}>{done ? "100%" : `${progress}%`}</span></div><Progress value={done ? 100 : progress} color={done ? "bg-emerald-500" : "bg-redline-red"}/></div><Button variant="outline" className="mt-5 w-full" onClick={() => openGuide(g)}>{done ? "Review guide" : "Open guide"} <ArrowRight size={14}/></Button></Card>; })}</div> : <EmptyState icon={Search} title="No guides found" text="Try a different search or category."/>}
    {guide && <Modal title={guide.title} onClose={() => setGuide(null)} wide><div className="mb-5 flex flex-wrap items-center gap-2"><Badge tone={guide.level === "Beginner" ? "green" : "amber"}>{guide.level}</Badge><Badge><Clock3 size={11} className="mr-1"/> {guide.duration}</Badge><Badge>{guide.group}</Badge></div><div className="mb-5 h-32 overflow-hidden rounded-xl"><BikeImage src={guideImages[guide.id]} className="h-full"/></div><div className="mb-5"><div className="mb-2 flex justify-between text-xs"><span className="text-zinc-500">Step {step + 1} of {guide.steps.length}</span><span className="font-bold text-redline-red">{Math.round((step + 1) / guide.steps.length * 100)}%</span></div><Progress value={(step + 1) / guide.steps.length * 100}/></div><div className="rounded-xl border border-amber-400/20 bg-amber-400/[.06] p-4"><div className="flex gap-2 text-xs font-bold text-amber-200"><ShieldAlert size={15}/> Safety warning</div><p className="mt-2 text-xs leading-5 text-amber-100/65">{guide.warning}</p></div><div className="my-5 rounded-2xl bg-[#0d0d0d] p-5"><div className="flex items-center justify-between"><Badge>Step {step + 1}</Badge><button onClick={() => toggleStep(guide, step)} className={cx("rounded-lg px-3 py-2 text-xs font-semibold", data.guideSteps?.[guide.id]?.[step] ? "bg-emerald-500/10 text-emerald-300" : "bg-white/[.05] text-zinc-400")}>{data.guideSteps?.[guide.id]?.[step] ? <><Check size={13} className="mr-1 inline"/> Completed</> : "Mark complete"}</button></div><p className="mt-5 text-base font-semibold leading-7 text-white">{guide.steps[step]}</p><div className="mt-6 flex items-center justify-between"><Button variant="ghost" disabled={step === 0} onClick={() => setStep(s => s - 1)}><ChevronLeft size={15}/> Previous</Button>{step < guide.steps.length - 1 ? <Button onClick={() => setStep(s => s + 1)}>Next step <ChevronRight size={15}/></Button> : <Badge tone="green">Final step</Badge>}</div></div><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-white/[.06] p-4"><h4 className="text-xs font-bold">Tools & parts</h4><p className="mt-2 text-[10px] leading-5 text-zinc-500"><b className="text-zinc-400">Tools:</b> {guide.tools.join(", ")}</p><p className="mt-1 text-[10px] leading-5 text-zinc-500"><b className="text-zinc-400">Parts:</b> {guide.parts.length ? guide.parts.join(", ") : "None specified"}</p></div><div className="rounded-xl border border-white/[.06] p-4"><h4 className="text-xs font-bold">Completion checklist</h4><p className="mt-2 text-[10px] leading-5 text-zinc-500">Confirm all fasteners are secure, tools are clear, and there are no leaks or warning lights before riding.</p></div></div><div className="mt-5 flex flex-col gap-3 border-t border-white/[.06] pt-5 sm:flex-row sm:items-end"><Select label="Log this service to" value={bikeId} onChange={e => setBikeId(e.target.value)}><option value="">Don't link a motorcycle</option>{data.garage.map(b => <option key={b.id} value={b.id}>{b.brand} {b.model}</option>)}</Select><Button onClick={() => markDone(guide)}><Check size={15}/> Mark guide done</Button></div><p className="mt-4 text-[10px] leading-5 text-zinc-600">Common mistakes: rushing the inspection, using non-motorcycle-specific products, or guessing torque specifications. Check the service manual for your exact model.</p></Modal>}
  </div>;
}

function Marketplace({ data, update, notify }) {
  const [marketTab, setMarketTab] = useState("Listings");
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("All");
  const [sort, setSort] = useState("newest");
  const [maxPrice, setMaxPrice] = useState("");
  const [minYear, setMinYear] = useState("");
  const [minCc, setMinCc] = useState("");
  const [modal, setModal] = useState("");
  const [contact, setContact] = useState(null);
  const [draft, setDraft] = useState({ brand: "", model: "", year: new Date().getFullYear(), cc: "", price: "", mileage: "", location: "", description: "" });
  const brands = ["All", ...new Set(data.listings.map(l => l.brand))];
  const listings = data.listings.filter(l => `${l.brand} ${l.model} ${l.location}`.toLowerCase().includes(query.toLowerCase()) && (brand === "All" || l.brand === brand) && (!maxPrice || l.price <= Number(maxPrice)) && (!minYear || l.year >= Number(minYear)) && (!minCc || l.cc >= Number(minCc))).sort((a, b) => sort === "price" ? a.price - b.price : b.year - a.year);
  const saveListing = e => {
    e.preventDefault();
    if (!draft.brand.trim() || !draft.model.trim() || Number(draft.price) <= 0 || Number(draft.year) < 1900) return;
    update(d => { d.listings.unshift({ ...draft, id: `l-${Date.now()}`, year: Number(draft.year), cc: Number(draft.cc) || 0, price: Number(draft.price), mileage: Number(draft.mileage) || 0, image: bikePhotos.road, seller: d.user.username, favorite: false, description: `${draft.description || "Owner listed motorcycle."} Demo listing.` }); return d; });
    setModal(""); setDraft({ brand: "", model: "", year: new Date().getFullYear(), cc: "", price: "", mileage: "", location: "", description: "" }); notify("Demo listing created.");
  };
  const toggle = listing => update(d => { d.listings = d.listings.map(l => l.id === listing.id ? { ...l, favorite: !l.favorite } : l); return d; });
  const sendMessage = e => { e.preventDefault(); update(d => { d.notifications.unshift({ id: `n-${Date.now()}`, text: `Your message to ${contact.seller} was sent (local demo).`, time: "Just now", read: false }); return d; }); setContact(null); notify("Message sent locally. No payment or external contact was made."); };
  if (marketTab === "Auctions") {
    return <div className="animate-rise-in"><SectionTitle eyebrow="Rider exchange" title="Marketplace" description="Browse demo listings or bid on motorcycles in simulated live auctions. No real transactions are processed." action={<Button variant="outline" onClick={() => setMarketTab("Listings")}>Browse listings <ArrowRight size={14}/></Button>}/><MarketplaceTabs active={marketTab} onSelect={setMarketTab}/><AuctionHouse data={data} update={update} notify={notify}/></div>;
  }
  return <div className="animate-rise-in"><SectionTitle eyebrow="Rider exchange" title="Marketplace" description="Browse demo listings or post a bike of your own. No payments are processed." action={<Button onClick={() => setModal("create")}><Plus size={16}/> Create listing</Button>}/>
    <MarketplaceTabs active={marketTab} onSelect={setMarketTab}/>
    <div className="marketplace-masthead mb-6">
      <BikeImage src={bikePhotos.detail} alt="Motorcycle in a dramatic workshop setting" className="marketplace-masthead-image"/>
      <div className="marketplace-masthead-shade"/>
      <div className="marketplace-masthead-copy">
        <p>THE REDLINE EXCHANGE / EST. 2024</p>
        <h2>Machines with<br/><span>a next chapter.</span></h2>
        <div className="marketplace-masthead-meta"><span>{data.listings.length} curated demo listings</span><span>Private sale experience</span></div>
        <Button variant="outline" className="mt-5" onClick={() => setMarketTab("Auctions")}>Explore auction lots <ArrowRight size={14}/></Button>
      </div>
      <div className="marketplace-masthead-stamp">R / X<br/><span>01</span></div>
    </div>
    <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search bikes/location" className="w-full rounded-xl border border-white/[.08] bg-[#151515] py-3 pl-9 pr-3 text-sm outline-none focus:border-redline-red/50"/></div><Select value={brand} onChange={e => setBrand(e.target.value)}>{brands.map(x => <option key={x}>{x}</option>)}</Select><Input type="number" min="0" placeholder="Max price ($)" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}/><Input type="number" min="1900" placeholder="Year from" value={minYear} onChange={e => setMinYear(e.target.value)}/><Input type="number" min="0" placeholder="Min CC" value={minCc} onChange={e => setMinCc(e.target.value)}/><Select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest year</option><option value="price">Price: low to high</option></Select></div>
    <div className="mb-4 flex items-center gap-2 text-[10px] text-amber-300"><Badge tone="amber">Demo listings</Badge><span>Seller details and messages are simulated. No real transactions.</span></div>
    {!listings.length ? <EmptyState icon={Search} title="No listings found" text="Try another search or add your own demo listing."/> : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{listings.map(listing => <Card key={listing.id} className="group overflow-hidden"><div className="relative h-48"><BikeImage src={listing.image} className="h-full"/><Badge tone="amber" className="absolute left-3 top-3">Demo listing</Badge><button onClick={() => toggle(listing)} className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white hover:text-redline-red"><Heart size={16} className={listing.favorite ? "fill-redline-red text-redline-red" : ""}/></button></div><div className="p-5"><div className="flex items-start justify-between gap-2"><h3 className="text-lg font-black">{listing.brand} {listing.model}</h3><span className="whitespace-nowrap text-sm font-bold text-redline-red">{money(listing.price)}</span></div><p className="mt-1 text-xs text-zinc-600">{listing.year} · {Number(listing.cc).toLocaleString()} cc · {Number(listing.mileage).toLocaleString()} mi</p><p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-zinc-500">{listing.description}</p><div className="mt-4 flex items-center justify-between border-t border-white/[.06] pt-3 text-[10px] text-zinc-600"><span>{listing.seller}</span><span>{listing.location}</span></div><Button variant="outline" className="mt-4 w-full" onClick={() => setContact(listing)}><MessageCircle size={14}/> Contact seller</Button></div></Card>)}</div>}
    {modal && <Modal title="Create a demo listing" onClose={() => setModal("")}><form className="space-y-4" onSubmit={saveListing}><div className="grid grid-cols-2 gap-3"><Input label="Brand" value={draft.brand} onChange={e => setDraft({ ...draft, brand: e.target.value })} required/><Input label="Model" value={draft.model} onChange={e => setDraft({ ...draft, model: e.target.value })} required/><Input label="Year" type="number" min="1900" max={new Date().getFullYear() + 1} value={draft.year} onChange={e => setDraft({ ...draft, year: e.target.value })} required/><Input label="Engine (cc)" type="number" min="0" value={draft.cc} onChange={e => setDraft({ ...draft, cc: e.target.value })}/><Input label="Asking price ($)" type="number" min="1" value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })} required/><Input label="Mileage" type="number" min="0" value={draft.mileage} onChange={e => setDraft({ ...draft, mileage: e.target.value })}/></div><Input label="Location" placeholder="City, State" value={draft.location} onChange={e => setDraft({ ...draft, location: e.target.value })}/><label className="block space-y-2"><span className="text-xs font-semibold text-zinc-400">Description</span><textarea rows="3" value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] p-3 text-sm outline-none focus:border-redline-red/60"/></label><Button className="w-full">Publish demo listing</Button></form></Modal>}
    {contact && <Modal title={`Contact ${contact.seller}`} onClose={() => setContact(null)}><form className="space-y-4" onSubmit={sendMessage}><div className="rounded-xl bg-white/[.03] p-3"><p className="text-xs font-bold">{contact.brand} {contact.model}</p><p className="mt-1 text-xs text-zinc-500">{money(contact.price)} · {contact.location}</p></div><label className="block space-y-2"><span className="text-xs font-semibold text-zinc-400">Message</span><textarea required rows="4" defaultValue={`Hi, I'm interested in your ${contact.brand} ${contact.model}. Is it still available?`} className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] p-3 text-sm outline-none focus:border-redline-red/60"/></label><Button className="w-full"><MessageCircle size={15}/> Send demo message</Button><p className="text-center text-[10px] text-zinc-600">This only creates an in-app demo notification.</p></form></Modal>}
  </div>;
}

function MarketplaceTabs({ active, onSelect }) {
  return <div className="mb-5 inline-flex gap-1 rounded-xl border border-white/[.07] bg-[#111] p-1">
    {["Listings", "Auctions"].map(tab => <button key={tab} onClick={() => onSelect(tab)} className={cx("rounded-lg px-4 py-2 text-xs font-bold transition", active === tab ? "bg-redline-red text-white" : "text-zinc-500 hover:text-white")}>{tab === "Auctions" && <Zap size={13} className="mr-1 inline"/>}{tab}</button>)}
  </div>;
}

function AuctionHouse({ data, update, notify }) {
  const [now, setNow] = useState(Date.now());
  const [bidTarget, setBidTarget] = useState(null);
  const [bidValue, setBidValue] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("ending");
  const auctions = data.auctions || auctionSeed;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      update(d => {
        const items = d.auctions || auctionSeed;
        const active = items.filter(item => Number(item.endsAt) > Date.now());
        if (!active.length) return d;
        const selected = active[Math.floor(Math.random() * active.length)];
        const increment = (Math.floor(Math.random() * 4) + 1) * 25;
        d.auctions = items.map(item => item.id === selected.id
          ? { ...item, currentBid: Number(item.currentBid) + increment, bidCount: item.bidCount + 1, highestBidder: "Another demo rider" }
          : item);
        return d;
      });
    }, 16000);
    return () => window.clearInterval(timer);
  }, [update]);

  const toggleWatch = auction => update(d => {
    d.auctions = (d.auctions || auctionSeed).map(item => item.id === auction.id ? { ...item, favorite: !item.favorite } : item);
    return d;
  });
  const placeBid = event => {
    event.preventDefault();
    const current = auctions.find(item => item.id === bidTarget?.id);
    const amount = Number(bidValue);
    if (!current || Number(current.endsAt) <= Date.now()) { notify("This auction has ended."); return; }
    if (!Number.isFinite(amount) || amount <= Number(current.currentBid)) { notify(`Your bid must be higher than ${money(current.currentBid)}.`); return; }
    update(d => {
      d.auctions = (d.auctions || auctionSeed).map(item => item.id === current.id
        ? { ...item, currentBid: amount, bidCount: item.bidCount + 1, highestBidder: d.user.username }
        : item);
      return d;
    });
    setBidTarget(null);
    setBidValue("");
    notify("Bid placed in the local demo auction.");
  };
  const formatTime = end => {
    const seconds = Math.max(0, Math.floor((Number(end) - now) / 1000));
    if (seconds === 0) return "Auction ended";
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds % 86400 / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    const remainder = seconds % 60;
    return `${days ? `${days}d ` : ""}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  };
  const visible = auctions
    .filter(item => `${item.brand} ${item.model} ${item.location}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "ending" ? a.endsAt - b.endsAt : a.currentBid - b.currentBid);

  return <div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-redline-red/15 bg-redline-red/[.04] p-4">
      <div className="flex items-center gap-3"><span className="relative grid h-10 w-10 place-items-center rounded-xl bg-redline-red/10 text-redline-red"><Zap size={18}/><span className="absolute right-2 top-2 h-1.5 w-1.5 animate-pulse rounded-full bg-redline-red"/></span><div><p className="text-sm font-bold">Live demo auctions</p><p className="mt-1 text-[10px] text-zinc-500">Bids and competing bidders are simulated locally. No payment is taken.</p></div></div>
      <Badge tone="red">Demo only</Badge>
    </div>
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search auction lots..." className="w-full rounded-xl border border-white/[.08] bg-[#151515] py-3 pl-9 pr-3 text-sm outline-none focus:border-redline-red/50"/></div><Select value={sort} onChange={e => setSort(e.target.value)}><option value="ending">Ending soon</option><option value="bid">Lowest bid</option></Select><Badge>{visible.filter(item => Number(item.endsAt) > now).length} open lots</Badge></div>
    {!visible.length ? <EmptyState icon={Search} title="No auction lots found" text="Try another search."/> : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{visible.map(auction => {
      const ended = Number(auction.endsAt) <= now;
      return <Card key={auction.id} className="group overflow-hidden"><div className="relative h-48"><BikeImage src={auction.image} className="h-full"/><Badge tone={ended ? "neutral" : "red"} className="absolute left-3 top-3">{ended ? "Closed" : "Auction lot"}</Badge><button aria-label={auction.favorite ? "Remove from watchlist" : "Add to watchlist"} onClick={() => toggleWatch(auction)} className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white hover:text-redline-red"><Heart size={16} className={auction.favorite ? "fill-redline-red text-redline-red" : ""}/></button><div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/70 px-3 py-2 backdrop-blur"><p className="text-[9px] uppercase tracking-wider text-zinc-400">Time remaining</p><p className="mt-0.5 font-mono text-sm font-bold text-white">{formatTime(auction.endsAt)}</p></div></div>
        <div className="p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">{auction.year} · {Number(auction.cc).toLocaleString()} cc · {Number(auction.mileage).toLocaleString()} mi</p><h3 className="mt-1 text-lg font-black">{auction.brand} {auction.model}</h3><div className="mt-4 flex items-end justify-between border-t border-white/[.06] pt-4"><div><p className="text-[10px] uppercase tracking-wider text-zinc-600">Current bid</p><p className="mt-1 text-2xl font-black text-redline-red">{money(auction.currentBid)}</p></div><div className="text-right"><p className="text-xs font-bold">{auction.bidCount} bids</p><p className="mt-1 max-w-28 truncate text-[10px] text-zinc-600">High: {auction.highestBidder}</p></div></div><div className="mt-3 flex items-center justify-between text-[10px] text-zinc-600"><span>{auction.seller}</span><span>{auction.location}</span></div><Button disabled={ended} className="mt-4 w-full" onClick={() => { setBidTarget(auction); setBidValue(String(Number(auction.currentBid) + 25)); }}>{ended ? "Auction closed" : <>Place a bid <ArrowRight size={14}/></>}</Button></div></Card>;
    })}</div>}
    {bidTarget && <Modal title={`Place a bid · ${bidTarget.brand} ${bidTarget.model}`} onClose={() => setBidTarget(null)}><form className="space-y-4" onSubmit={placeBid}><div className="rounded-xl border border-white/[.06] bg-[#0d0d0d] p-4"><p className="text-xs text-zinc-500">Current high bid</p><p className="mt-1 text-2xl font-black text-redline-red">{money(auctions.find(item => item.id === bidTarget.id)?.currentBid ?? bidTarget.currentBid)}</p><p className="mt-2 text-[10px] text-zinc-600">Bidding closes in {formatTime(bidTarget.endsAt)}</p></div><Input label="Your maximum bid ($)" type="number" min={(Number(auctions.find(item => item.id === bidTarget.id)?.currentBid ?? bidTarget.currentBid) + 1)} step="1" value={bidValue} onChange={e => setBidValue(e.target.value)} required/><p className="text-[10px] leading-5 text-zinc-600">Your bid must exceed the current high bid. This demo does not charge a payment method or create a real purchase.</p><Button className="w-full"><Zap size={15}/> Confirm demo bid</Button></form></Modal>}
  </div>;
}

function Community({ data, update, notify }) {
  const [draft, setDraft] = useState("");
  const [postImage, setPostImage] = useState("");
  const [commentPost, setCommentPost] = useState(null);
  const [comment, setComment] = useState("");
  const [filter, setFilter] = useState("For you");
  const imageRef = useRef(null);
  const submitPost = e => { e.preventDefault(); if (!draft.trim() && !postImage) return; update(d => { d.posts.unshift({ id: `p-${Date.now()}`, user: d.user.username, handle: `@${d.user.username.toLowerCase().replace(/\s/g, "")}`, avatar: d.user.avatar, time: "Just now", text: draft.trim(), image: postImage, likes: 0, comments: 0, replies: [], liked: false, saved: false, own: true }); d.user.xp += 50; return d; }); setDraft(""); setPostImage(""); notify("Post shared — +50 XP"); };
  const toggleLike = post => update(d => { d.posts = d.posts.map(p => p.id === post.id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p); return d; });
  const toggleSave = post => update(d => { d.posts = d.posts.map(p => p.id === post.id ? { ...p, saved: !p.saved } : p); return d; });
  const sendComment = e => { e.preventDefault(); if (!comment.trim()) return; update(d => { d.posts = d.posts.map(p => p.id === commentPost.id ? { ...p, comments: p.comments + 1, replies: [...(p.replies || []), { user: d.user.username, text: comment.trim(), time: "Just now" }] } : p); d.notifications.unshift({ id: `n-${Date.now()}`, text: `You commented on ${commentPost.user}'s post.`, time: "Just now", read: false }); return d; }); setComment(""); setCommentPost(null); notify("Comment added to the local activity feed."); };
  const following = data.following || [];
  const toggleFollow = name => update(d => { d.following = d.following.includes(name) ? d.following.filter(x => x !== name) : [...d.following, name]; return d; });
  const posts = filter === "Saved" ? data.posts.filter(p => p.saved) : data.posts;
  return <div className="animate-rise-in"><SectionTitle eyebrow="The riding community" title="REDLINE Community" description="Share a ride, swap advice, and meet the riders behind the machines."/>
    <div className="community-cover mb-6">
      <BikeImage src={bikePhotos.road} alt="Motorcycle on a forest road" className="community-cover-image"/>
      <div className="community-cover-shade"/>
      <div className="community-cover-copy"><p>THE RIDER NETWORK / 01</p><h2>Every ride<br/><span>has a story.</span></h2><span className="community-cover-count">{posts.length} stories in your feed · {following.length} riders in your network</span></div>
      <button onClick={() => setFilter(filter === "Saved" ? "For you" : "Saved")} className="community-cover-action">{filter === "Saved" ? "For you" : "Saved stories"} <ArrowRight size={14}/></button>
    </div>
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]"><div className="space-y-4"><Card className="p-4 sm:p-5"><form onSubmit={submitPost}><div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-redline-red/20 text-xs font-black text-red-200">{data.user.avatar}</span><textarea rows="3" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Share a ride, a build, or a thought..." className="min-w-0 flex-1 resize-none rounded-xl border border-white/[.06] bg-[#0d0d0d] p-3 text-sm outline-none placeholder:text-zinc-600 focus:border-redline-red/40"/></div>{postImage && <div className="relative ml-12 mt-3 h-28 w-40 overflow-hidden rounded-xl"><img src={postImage} className="h-full w-full object-cover" alt="Post preview"/><button type="button" onClick={() => setPostImage("")} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"><X size={13}/></button></div>}<input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 1024 * 1024) { notify("Choose an image smaller than 1 MB for local storage."); e.target.value = ""; return; } const reader = new FileReader(); reader.onload = () => setPostImage(String(reader.result)); reader.onerror = () => notify("Unable to read that image."); reader.readAsDataURL(file); }}/><div className="mt-3 flex items-center justify-between"><button type="button" onClick={() => imageRef.current?.click()} className="flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ImagePlus size={15}/> Add photo</button><div className="flex items-center gap-3"><span className="hidden text-[10px] text-zinc-600 sm:inline">Good vibes. Keep it rider-safe.</span><Button disabled={!draft.trim() && !postImage}><Plus size={14}/> Share post</Button></div></div></form></Card><div className="flex gap-2">{["For you", "Saved"].map(v => <button key={v} onClick={() => setFilter(v)} className={cx("rounded-full px-4 py-2 text-xs font-semibold", filter === v ? "bg-redline-red text-white" : "bg-white/[.05] text-zinc-500")}>{v}</button>)}</div>
      {posts.length ? posts.map((post, index) => <Card key={post.id} className={cx("community-post overflow-hidden p-5", index === 0 && "community-post-featured")}><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-zinc-600 to-zinc-900 text-xs font-bold">{post.avatar}</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{post.user}</p><p className="text-[10px] text-zinc-600">{post.handle} · {post.time}</p></div><button className="rounded-lg p-2 text-zinc-600 hover:bg-white/[.05]"><MoreHorizontal size={18}/></button></div><p className="mt-4 whitespace-pre-line text-sm leading-6 text-zinc-300">{post.text}</p>{post.image && <div className="community-post-image mt-4 h-64 overflow-hidden rounded-xl"><BikeImage src={post.image} className="h-full"/></div>}<div className="mt-4 flex items-center justify-between border-t border-white/[.06] pt-3"><div className="flex gap-5"><button onClick={() => toggleLike(post)} className={cx("flex items-center gap-2 text-xs", post.liked ? "text-redline-red" : "text-zinc-600 hover:text-white")}><Heart size={16} className={post.liked ? "fill-redline-red" : ""}/>{post.likes}</button><button onClick={() => setCommentPost(post)} className="flex items-center gap-2 text-xs text-zinc-600 hover:text-white"><MessageCircle size={16}/>{post.comments}</button></div><button onClick={() => toggleSave(post)} className={cx("rounded-lg p-2", post.saved ? "text-redline-red" : "text-zinc-600 hover:text-white")}>{post.saved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}</button></div></Card>) : <EmptyState icon={Bookmark} title="No saved posts yet" text="Save a post to find it here later."/>}</div>
      <div className="space-y-5"><Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Your network</p><h3 className="mt-1 text-lg font-black">Riders to follow</h3></div><Users size={18} className="text-redline-red"/></div>{["Mia Chen", "Jordan Lee", "Sam Rivera"].map((name, i) => <div key={name} className="mt-4 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/[.07] text-[10px] font-bold">{name.split(" ").map(p => p[0]).join("")}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{name}</p><p className="text-[10px] text-zinc-600">{[128, 86, 54][i]} rides shared</p></div><button onClick={() => toggleFollow(name)} className={cx("rounded-lg px-2.5 py-1.5 text-[10px] font-bold", following.includes(name) ? "bg-white/[.06] text-zinc-400" : "bg-redline-red text-white")}>{following.includes(name) ? "Following" : "Follow"}</button></div>)}</Card><Card className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Popular rides</p>{catalog.slice(0, 3).map((b, i) => <div key={b.id} className="mt-4 flex items-center gap-3"><span className="text-xs font-black text-redline-red">0{i + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{b.brand} {b.model}</p><p className="text-[10px] text-zinc-600">{b.category} · {b.hp} hp</p></div><ArrowUpRightIcon/></div>)}</Card></div></div>
    {commentPost && <Modal title={`Comments · ${commentPost.user}`} onClose={() => setCommentPost(null)}><div className="mb-4 rounded-xl bg-white/[.03] p-4 text-sm text-zinc-400">{commentPost.text}</div><div className="mb-4 max-h-52 space-y-3 overflow-y-auto">{(data.posts.find(p => p.id === commentPost.id)?.replies || []).map((reply, index) => <div key={index} className="rounded-xl border border-white/[.06] p-3"><div className="flex justify-between text-xs font-bold">{reply.user}<span className="font-normal text-zinc-600">{reply.time}</span></div><p className="mt-2 text-xs leading-5 text-zinc-400">{reply.text}</p></div>)}</div><form onSubmit={sendComment} className="space-y-4"><label className="block space-y-2"><span className="text-xs font-semibold text-zinc-400">Your comment</span><textarea value={comment} onChange={e => setComment(e.target.value)} rows="3" required className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] p-3 text-sm outline-none focus:border-redline-red/60"/></label><Button className="w-full"><MessageCircle size={15}/> Add comment</Button></form></Modal>}
  </div>;
}
function ArrowUpRightIcon() { return <ArrowRight size={14} className="-rotate-45 text-zinc-700"/>; }

function Wishlist({ data, update, notify }) {
  const [modal, setModal] = useState(false);
  const [draft, setDraft] = useState({ brand: "", model: "", year: new Date().getFullYear(), price: "", saved: 0, notes: "" });
  const save = e => { e.preventDefault(); if (!draft.brand.trim() || !draft.model.trim() || Number(draft.price) <= 0) return; update(d => { d.wishlist.unshift({ ...draft, id: `w-${Date.now()}`, year: Number(draft.year), price: Number(draft.price), saved: Number(draft.saved) || 0 }); return d; }); setModal(false); setDraft({ brand: "", model: "", year: new Date().getFullYear(), price: "", saved: 0, notes: "" }); notify("Dream bike added to your wishlist."); };
  const addSavings = item => { const amount = window.prompt("How much are you adding to your savings?"); if (amount === null) return; const value = Number(amount); if (!Number.isFinite(value) || value <= 0) { notify("Enter a savings amount greater than zero."); return; } update(d => { d.wishlist = d.wishlist.map(w => w.id === item.id ? { ...w, saved: Math.min(w.price, w.saved + value) } : w); return d; }); notify(`${money(value)} added to your goal.`); };
  const acquire = item => { update(d => { d.garage.unshift({ id: `g-${Date.now()}`, brand: item.brand, model: item.model, year: item.year, cc: 0, category: "Sport", color: "", hp: 0, torque: 0, weight: 0, top: 0, price: item.price, mileage: 0, condition: "Excellent", ownership: "Owned", image: bikePhotos.red, services: [], description: "Added from your dream-bike wishlist." }); d.wishlist = d.wishlist.filter(w => w.id !== item.id); d.user.xp += 100; return d; }); notify("Your dream bike moved to the garage — +100 XP"); };
  const totalGoal = data.wishlist.reduce((sum, w) => sum + w.price, 0), totalSaved = data.wishlist.reduce((sum, w) => sum + w.saved, 0);
  return <div className="animate-rise-in"><SectionTitle eyebrow="The long game" title="Dream Bike Wishlist" description="Set a goal, build your savings, and keep the next machine in view." action={<Button onClick={() => setModal(true)}><Plus size={16}/> Add dream bike</Button>}/>
    <div className="mb-6 grid gap-3 sm:grid-cols-3"><StatCard label="Dream bikes" value={data.wishlist.length} icon={Heart}/><StatCard label="Total goal" value={money(totalGoal)} icon={Gauge}/><StatCard label="Total saved" value={money(totalSaved)} icon={Award}/></div>
    {data.wishlist.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{data.wishlist.map(item => { const progress = item.price ? Math.round(item.saved / item.price * 100) : 0; return <Card key={item.id} className="overflow-hidden"><div className="relative h-44"><BikeImage src={item.image || (catalog.find(b => b.brand === item.brand)?.image || bikePhotos.red)} className="h-full"/><Badge tone="red" className="absolute left-3 top-3">Dream build</Badge></div><div className="p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">{item.year}</p><h3 className="mt-1 text-xl font-black">{item.brand} {item.model}</h3><p className="mt-1 text-sm font-bold text-redline-red">{money(item.price)} goal</p>{item.notes && <p className="mt-3 text-xs text-zinc-500">{item.notes}</p>}<div className="mt-5 flex justify-between text-xs"><span className="text-zinc-500">{money(item.saved)} saved</span><span className="font-bold">{progress}%</span></div><div className="mt-2"><Progress value={progress}/></div><div className="mt-4 flex gap-2"><Button variant="outline" className="flex-1 !px-2 text-xs" onClick={() => addSavings(item)}>Add savings</Button><button title="Mark acquired" onClick={() => acquire(item)} className="rounded-xl border border-white/10 px-3 text-zinc-400 hover:border-emerald-500/30 hover:text-emerald-400"><Check size={15}/></button><button title="Remove" onClick={() => update(d => { d.wishlist = d.wishlist.filter(w => w.id !== item.id); return d; })} className="rounded-xl border border-white/10 px-3 text-zinc-500 hover:text-red-400"><Trash2 size={14}/></button></div></div></Card>; })}</div> : <EmptyState icon={Heart} title="Start your dream list" text="Add a motorcycle and track your savings goal." action={<Button onClick={() => setModal(true)}><Plus size={15}/> Add dream bike</Button>}/>}
    {modal && <Modal title="Add a dream bike" onClose={() => setModal(false)}><form onSubmit={save} className="space-y-4"><div className="grid grid-cols-2 gap-3"><Input label="Brand" value={draft.brand} onChange={e => setDraft({ ...draft, brand: e.target.value })} required/><Input label="Model" value={draft.model} onChange={e => setDraft({ ...draft, model: e.target.value })} required/><Input label="Year" type="number" value={draft.year} onChange={e => setDraft({ ...draft, year: e.target.value })}/><Input label="Estimated price ($)" type="number" min="1" value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })} required/><Input label="Already saved ($)" type="number" min="0" value={draft.saved} onChange={e => setDraft({ ...draft, saved: e.target.value })}/></div><Input label="Notes" placeholder="Why this one?" value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })}/><Button className="w-full">Add to wishlist</Button></form></Modal>}
  </div>;
}

function Leaderboard({ data }) {
  const [period, setPeriod] = useState("Collectors");
  const board = [
    { name: "Mia Chen", avatar: "MC", bikes: 12, xp: 2840, badge: "Legend" },
    { name: "Jordan Lee", avatar: "JL", bikes: 9, xp: 2380, badge: "Expert" },
    { name: "Sam Rivera", avatar: "SR", bikes: 7, xp: 1920, badge: "Expert" },
    { name: "Taylor Brooks", avatar: "TB", bikes: 5, xp: 1510, badge: "Enthusiast" },
    { name: data.user.username, avatar: data.user.avatar, bikes: data.garage.length, xp: data.user.xp, badge: "You", own: true },
    { name: "Riley Park", avatar: "RP", bikes: 3, xp: 720, badge: "Enthusiast" },
  ].sort((a, b) => period === "Collectors" ? b.bikes - a.bikes : b.xp - a.xp);
  return <div className="animate-rise-in"><SectionTitle eyebrow="Earn your stripes" title="Leaderboard" description="A friendly demo ranking of REDLINE riders. Scores are stored locally on this device."/>
    <Card className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[.06] p-5"><div><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Season 01 · Local demo</p><h2 className="mt-1 text-lg font-black">Rider rankings</h2></div><div className="flex rounded-xl bg-[#0b0b0b] p-1">{["Collectors", "XP"].map(x => <button onClick={() => setPeriod(x)} key={x} className={cx("rounded-lg px-4 py-2 text-xs font-semibold", period === x ? "bg-redline-red text-white" : "text-zinc-500")}>{x}</button>)}</div></div><div className="divide-y divide-white/[.05]">{board.map((rider, index) => <div key={rider.name} className={cx("flex items-center gap-3 px-4 py-4 sm:px-6", rider.own && "bg-redline-red/[.07]")}><div className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-black", index === 0 ? "bg-amber-400/15 text-amber-300" : index === 1 ? "bg-zinc-300/10 text-zinc-300" : index === 2 ? "bg-orange-500/10 text-orange-300" : "bg-white/[.04] text-zinc-600")}>{index < 3 ? <Trophy size={15}/> : `0${index + 1}`}</div><span className="grid h-10 w-10 place-items-center rounded-full bg-white/[.07] text-xs font-bold">{rider.avatar}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{rider.name} {rider.own && <Badge tone="red">You</Badge>}</p><p className="mt-1 text-[10px] text-zinc-600">{rider.badge} · {rider.bikes} motorcycles</p></div><div className="w-24 text-right"><p className="text-sm font-black">{period === "XP" ? rider.xp.toLocaleString() : rider.bikes}</p><p className="text-[9px] uppercase tracking-wider text-zinc-600">{period === "XP" ? "XP" : "Bikes"}</p></div></div>)}</div><div className="border-t border-white/[.06] p-5"><div className="flex items-center justify-between text-xs"><span className="font-bold">Your progress</span><span className="text-zinc-500">{data.user.xp} XP</span></div><div className="mt-3"><Progress value={data.user.xp % 500 / 5}/></div><p className="mt-2 text-[10px] text-zinc-600">{500 - data.user.xp % 500} XP to your next level.</p></div></Card>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">{[{ title: "First Ride", text: "Add your first motorcycle", icon: Bike, done: data.garage.length > 0 }, { title: "Weekend Wrench", text: "Complete a maintenance guide", icon: Wrench, done: data.completedGuides?.length > 0 }, { title: "Rider Voice", text: "Share your first post", icon: Users, done: data.posts.some(p => p.own) }].map(item => <Card key={item.title} className="flex items-center gap-3 p-4"><span className={cx("grid h-10 w-10 place-items-center rounded-xl", item.done ? "bg-amber-400/10 text-amber-300" : "bg-white/[.04] text-zinc-600")}><item.icon size={18}/></span><div className="flex-1"><p className="text-xs font-bold">{item.title}</p><p className="mt-1 text-[10px] text-zinc-600">{item.text}</p></div>{item.done && <CheckCircle2 size={15} className="text-emerald-400"/>}</Card>)}</div>
  </div>;
}

function Notifications({ data, update }) {
  const notifications = data.notifications || [];
  const readAll = () => update(d => { d.notifications = d.notifications.map(n => ({ ...n, read: true })); return d; });
  return <div className="animate-rise-in"><SectionTitle eyebrow="Stay in the loop" title="Notifications" description="Maintenance reminders, community activity, and your REDLINE milestones." action={<Button variant="outline" onClick={readAll}><Check size={15}/> Mark all read</Button>}/>
    {notifications.length ? <Card className="divide-y divide-white/[.06]">{notifications.map(n => <div key={n.id} className={cx("flex items-start gap-4 p-5", !n.read && "bg-redline-red/[.025]")}><span className={cx("mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-xl", n.text.toLowerCase().includes("service") ? "bg-amber-400/10 text-amber-300" : "bg-redline-red/10 text-redline-red")}><Bell size={16}/></span><div className="flex-1"><p className="text-sm leading-6 text-zinc-200">{n.text}</p><p className="mt-1 text-[10px] text-zinc-600">{n.time}</p></div>{!n.read && <span className="mt-2 h-2 w-2 rounded-full bg-redline-red"/>}</div>)}</Card> : <EmptyState icon={Bell} title="You're all caught up" text="New activity will show up here."/>}
  </div>;
}

function SettingsPage({ data, update, notify, logout }) {
  const [username, setUsername] = useState(data.user.username);
  const [email, setEmail] = useState(data.user.email);
  const [avatar, setAvatar] = useState(data.user.avatar || "");
  const saveProfile = e => {
    e.preventDefault();
    if (username.trim().length < 2) { notify("Username must have at least 2 characters."); return; }
    update(d => {
      d.user.username = username.trim();
      d.user.email = email.trim().toLowerCase();
      d.user.avatar = avatar.trim() || username.slice(0, 2).toUpperCase();
      return d;
    });
    notify("Profile updated.");
  };
  const clearDemo = () => {
    if (!window.confirm("Reset all REDLINE demo data on this device? This cannot be undone.")) return;
    update(() => {
      const reset = structuredClone(seeded);
      reset.authenticated = true;
      reset.user = { ...seeded.user, id: data.user.id, username: data.user.username, email: data.user.email, avatar: data.user.avatar };
      return reset;
    });
    notify("Demo data reset.");
  };
  return <div className="animate-rise-in"><SectionTitle eyebrow="Your account" title="Settings" description="Manage your local profile and app preferences."/>
    <div className="grid gap-5 xl:grid-cols-[1fr_.8fr]"><div className="space-y-5">
      <Card className="p-5 sm:p-6"><div className="mb-5"><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Rider profile</p><h2 className="mt-1 text-lg font-black">Personal details</h2></div><form className="space-y-4" onSubmit={saveProfile}><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-redline-red/20 text-sm font-black text-red-200">{avatar || "RL"}</span><Input label="Avatar initials" value={avatar} maxLength={3} onChange={e => setAvatar(e.target.value.toUpperCase())}/></div><Input label="Display name" value={username} onChange={e => setUsername(e.target.value)} required/><Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required/><Input label="Bio" placeholder="A line about your riding" value={data.user.bio || ""} onChange={e => update(d => { d.user.bio = e.target.value; return d; })}/><Button>Save profile</Button></form></Card>
      <Card className="p-5 sm:p-6"><div className="mb-5"><p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Preferences</p><h2 className="mt-1 text-lg font-black">App experience</h2></div><div className="flex items-center justify-between border-t border-white/[.06] py-4"><div><p className="text-sm font-semibold">Appearance</p><p className="mt-1 text-xs text-zinc-600">Choose your preferred interface tone</p></div><button onClick={() => update(d => { d.user.theme = d.user.theme === "light" ? "dark" : "light"; return d; })} className="rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-xs font-bold">{data.user.theme === "light" ? "Light" : "Dark"} mode</button></div><div className="flex items-center justify-between border-t border-white/[.06] py-4"><div><p className="text-sm font-semibold">Notifications</p><p className="mt-1 text-xs text-zinc-600">Maintenance and community updates</p></div><button role="switch" aria-checked={data.user.notifications} onClick={() => update(d => { d.user.notifications = !d.user.notifications; return d; })} className={cx("relative h-6 w-11 rounded-full transition", data.user.notifications ? "bg-redline-red" : "bg-zinc-700")}><span className={cx("absolute top-1 h-4 w-4 rounded-full bg-white transition-all", data.user.notifications ? "left-6" : "left-1")}/></button></div><div className="flex items-center justify-between border-t border-white/[.06] py-4"><div><p className="text-sm font-semibold">Privacy</p><p className="mt-1 text-xs text-zinc-600">Your profile is stored in this browser only.</p></div><Badge tone="green">Private</Badge></div></Card>
    </div><div className="space-y-5"><Card className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-redline-red/10 p-3 text-redline-red"><ShieldAlert size={18}/></span><div><h3 className="font-bold">Local demo account</h3><p className="mt-1 text-xs leading-5 text-zinc-500">Demo data stays in this browser. No password is required or saved.</p></div></div><Button variant="outline" className="mt-5 w-full" onClick={() => void logout()}><LogOut size={15}/> Log out</Button></Card>
      <Card className="border-red-500/10 p-5 sm:p-6"><h3 className="font-bold">Demo data</h3><p className="mt-2 text-xs leading-5 text-zinc-500">Reset your garage, posts, wishlist, and interactions to the original sample content.</p><Button variant="danger" className="mt-4" onClick={clearDemo}><Trash2 size={15}/> Reset demo data</Button></Card>
      <div className="rounded-xl border border-white/[.06] p-4 text-[10px] leading-5 text-zinc-700">REDLINE 1.0 · Built for riders<br/>Motorcycle specifications and tools are provided for demonstration purposes.</div></div></div>
  </div>;
}

export default App;
