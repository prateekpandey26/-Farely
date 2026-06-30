import { useState, useRef, useEffect } from "react";
import {
  Navigation, Search, ArrowLeft, Star, Clock, Heart,
  MessageCircle, Bell, ChevronRight, Train, User, Phone,
  Mail, LogOut, CreditCard, LayoutGrid, MapPin, X,
  Tag, Share2, CheckCircle, Plus, Pencil, Trash2, RefreshCw,
} from "lucide-react";

// ─── Global Styles ────────────────────────────────────────────────────────────

const CSS = `
  body { font-family: 'Plus Jakarta Sans', sans-serif; }

  @keyframes floatBob {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-10px); }
  }
  .float-bob { animation: floatBob 4s ease-in-out infinite; }

  @keyframes orbitSpin    { to { transform: rotate(360deg);  } }
  @keyframes counterSpin  { to { transform: rotate(-360deg); } }
  .orbit-carrier {
    animation: orbitSpin 22s linear infinite;
    position: absolute; inset: 0;
    transform-origin: center;
  }
  .orbit-counter { animation: counterSpin 22s linear infinite; }

  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position: 600px 0; }
  }
  .shimmer {
    background: linear-gradient(90deg, #1a1f3a 25%, #252b4a 50%, #1a1f3a 75%);
    background-size: 600px 100%;
    animation: shimmer 1.5s infinite linear;
    border-radius: 10px;
  }

  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .fade-up { animation: fadeSlideUp 0.35s ease-out forwards; }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .slide-down { animation: slideDown 0.25s ease-out; }

  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.96); }
    to   { opacity: 1; transform: scale(1); }
  }
  .scale-in { animation: scaleIn 0.2s ease-out; }

  ::-webkit-scrollbar { display: none; }
  * { scrollbar-width: none; }
  select option { background: #1a1f3a; color: white; }
`;

// ─── Types ────────────────────────────────────────────────────────────────────

type Screen      = "splash" | "login" | "otp" | "app";
type Tab         = "compare" | "apps" | "metro" | "profile";
type LoginMethod = "mobile" | "email";
type CStep       = "home" | "location" | "vehicle" | "loading" | "results";
type MStep       = "city" | "stations" | "fare" | "payment";
type Vehicle     = "bike" | "auto" | "cab" | "ev";
type ProfileView = "main" | "edit" | "history" | "places";

// ─── Data ─────────────────────────────────────────────────────────────────────

const APPS = [
  { id: "uber",     name: "Uber",        short: "U",  bg: "#1a1a1a", fg: "#fff",    desc: "Premium cabs & autos"  },
  { id: "ola",      name: "Ola",         short: "OL", bg: "#3DB54A", fg: "#fff",    desc: "Bikes, autos & cabs"   },
  { id: "rapido",   name: "Rapido",      short: "R",  bg: "#FFD600", fg: "#1a1a1a", desc: "Fastest bike rides"     },
  { id: "namma",    name: "Namma Yatri", short: "NY", bg: "#1565C0", fg: "#fff",    desc: "Open network rides"     },
  { id: "blusmart", name: "BluSmart",    short: "BS", bg: "#0288D1", fg: "#fff",    desc: "100% electric cabs"     },
];

type PM = Record<Vehicle, [number, number] | null>;
const PRICES: Record<string, PM> = {
  uber:     { bike: null,      auto: [185, 225], cab: [320, 420], ev: [380, 480] },
  ola:      { bike: [80, 110], auto: [145, 185], cab: [280, 365], ev: [325, 405] },
  rapido:   { bike: [60, 90],  auto: [125, 165], cab: null,       ev: null       },
  namma:    { bike: null,      auto: [115, 155], cab: [265, 345], ev: null       },
  blusmart: { bike: null,      auto: null,       cab: [350, 450], ev: [295, 375] },
};
const ETAS:    Record<string, string>  = { uber: "4–6 min", ola: "5–8 min", rapido: "2–4 min", namma: "7–10 min", blusmart: "8–12 min" };
const RATINGS: Record<string, number> = { uber: 4.7, ola: 4.5, rapido: 4.6, namma: 4.8, blusmart: 4.9 };

const CITIES = ["Delhi", "Mumbai", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Kochi", "Pune", "Jaipur", "Lucknow"];

const STATIONS: Record<string, string[]> = {
  Delhi:     ["Rajiv Chowk", "Kashmere Gate", "New Delhi", "Hauz Khas", "Dwarka Sec 21", "Noida City Centre", "Vaishali", "Botanical Garden"],
  Mumbai:    ["Andheri", "Versova", "DN Nagar", "Ghatkopar", "Wadala", "Aarey Colony", "Thane", "CST"],
  Bangalore: ["Majestic", "MG Road", "Indiranagar", "Whitefield", "Electronic City", "Yelahanka", "Silk Board", "Hebbal"],
  Hyderabad: ["Ameerpet", "Hitec City", "LB Nagar", "Miyapur", "Raidurgam", "Paradise", "MGBS", "Nagole"],
  Chennai:   ["Central", "Koyambedu", "St Thomas Mount", "Airport", "Wimco Nagar", "Anna Nagar", "Porur", "Sholinganallur"],
  Kolkata:   ["Dum Dum", "Park Street", "Maidan", "Howrah", "Sealdah", "Esplanade", "Salt Lake Sec V", "New Garia"],
  Kochi:     ["Aluva", "Kalamassery", "MG Road", "Ernakulam South", "Thripunithura", "JLN Stadium", "Maharajas", "Edapally"],
  Pune:      ["PCMC", "Sant Tukaram", "Phugewadi", "Aundh", "Shivajinagar", "Civil Court", "Range Hills", "Kasarwadi"],
  Jaipur:    ["Mansarovar", "New Aatish Market", "Vivek Vihar", "Civil Lines", "SMS Hospital", "Chandpole", "Badi Chaupar", "Sindhi Camp"],
  Lucknow:   ["Munshipulia", "IT Chauraha", "Hazratganj", "Husainganj", "Sachivalaya", "CCS Airport", "Alambagh", "Krishna Nagar"],
};

const NOTIFS = [
  { id: 1, icon: "🎉", title: "Ola Happy Hours!",        body: "Flat 30% off on all Ola rides until midnight.",           time: "2 min ago",  unread: true  },
  { id: 2, icon: "🏍️", title: "Rapido is cheapest now",  body: "Bike rides near you are ₹20 cheaper than usual.",         time: "1 hr ago",   unread: true  },
  { id: 3, icon: "⭐", title: "Rate your last compare",  body: "How was your Uber cab from Koramangala to Airport?",       time: "Yesterday",  unread: false },
  { id: 4, icon: "💳", title: "RuPay now supported",     body: "RuPay cards are now accepted for metro ticket booking.",   time: "2 days ago", unread: false },
  { id: 5, icon: "🚇", title: "Delhi Metro alert",       body: "Blue Line services resume from 6 PM after maintenance.",  time: "3 days ago", unread: false },
];

const COUPONS: Record<string, number> = { "COMPARE50": 50, "FIRST20": 20, "SAVE30": 30 };

type HistoryEntry = { id: number; date: string; from: string; to: string; appId: string; vehicle: Vehicle; price: number; saved: number };
const HISTORY: HistoryEntry[] = [
  { id: 1, date: "Today, 9:30 AM",     from: "Koramangala",  to: "Kempegowda Airport", appId: "ola",      vehicle: "cab",  price: 345, saved: 65 },
  { id: 2, date: "Yesterday, 6:15 PM", from: "Whitefield",   to: "MG Road",            appId: "rapido",   vehicle: "bike", price: 72,  saved: 18 },
  { id: 3, date: "12 Jun, 2:00 PM",   from: "Home",         to: "Koramangala",         appId: "namma",    vehicle: "auto", price: 128, saved: 42 },
  { id: 4, date: "10 Jun, 8:00 AM",   from: "Indiranagar",  to: "Electronic City",    appId: "uber",     vehicle: "cab",  price: 390, saved: 30 },
  { id: 5, date: "8 Jun, 7:30 PM",    from: "Airport",      to: "Hebbal",              appId: "blusmart", vehicle: "ev",   price: 320, saved: 80 },
];

const POPULAR_DEST = ["Kempegowda Airport", "MG Road", "Koramangala", "Whitefield", "Electronic City", "Indiranagar"];

const V_EMOJI: Record<Vehicle, string> = { bike: "🏍️", auto: "🛺", cab: "🚗", ev: "⚡" };

// ─── Helpers ──────────────────────────────────────────────────────────────────

const rnd = (r: [number, number]) => Math.floor(Math.random() * (r[1] - r[0])) + r[0];
const wa  = () => `https://wa.me/919120024976?text=${encodeURIComponent("Hi! I need help with the Compare app.")}`;

const GLASS: React.CSSProperties = {
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.11)",
  backdropFilter: "blur(16px)",
};
const GLASS_VIOLET: React.CSSProperties = {
  background: "rgba(124,58,237,0.15)",
  border: "1px solid rgba(124,58,237,0.35)",
};
const BTN_PRIMARY: React.CSSProperties = {
  background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)",
};
const BG_DARK = "#080C1E";

// ─── HeroOrbit (animated) ─────────────────────────────────────────────────────

function HeroOrbit() {
  const RADIUS = 100;
  const icons = APPS.map((app, i) => {
    const angle = (i / APPS.length) * 2 * Math.PI - Math.PI / 2;
    return { ...app, x: Math.cos(angle) * RADIUS, y: Math.sin(angle) * RADIUS };
  });
  return (
    <div className="relative w-64 h-64 flex items-center justify-center mx-auto select-none">
      <div className="absolute rounded-full border border-dashed border-white/10" style={{ inset: 22 }} />

      {/* Rotating carrier — icons orbit as rigid body */}
      <div className="orbit-carrier">
        {icons.map(app => (
          <div
            key={app.id}
            className="absolute orbit-counter"
            style={{ top: `calc(50% + ${app.y}px - 22px)`, left: `calc(50% + ${app.x}px - 22px)` }}
          >
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-xs font-bold shadow-xl"
              style={{ background: app.bg, color: app.fg, border: "1.5px solid rgba(255,255,255,0.12)" }}
            >
              {app.short}
            </div>
          </div>
        ))}
      </div>

      {/* Center logo */}
      <div className="relative z-10 float-bob">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #7C3AED, #4338CA)", boxShadow: "0 20px 60px rgba(124,58,237,0.55)" }}
        >
          <span className="text-white font-extrabold text-4xl tracking-tighter">C</span>
        </div>
      </div>
    </div>
  );
}

// ─── SplashScreen ─────────────────────────────────────────────────────────────

function SplashScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #0D0A2E 0%, #1A0845 50%, #0A1535 100%)" }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle, #7C3AED, transparent)" }} />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full opacity-15" style={{ background: "radial-gradient(circle, #06B6D4, transparent)" }} />
      </div>
      <div className="float-bob relative z-10 flex flex-col items-center">
        <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-5"
          style={{ background: "linear-gradient(135deg, #7C3AED, #4338CA)", boxShadow: "0 30px 80px rgba(124,58,237,0.55)" }}>
          <span className="text-white font-extrabold text-5xl">C</span>
        </div>
        <h1 className="text-white font-extrabold text-4xl tracking-tight">Compare</h1>
        <p className="text-white/40 text-sm mt-2 tracking-wide">Ride smarter. Save more.</p>
      </div>
      <div className="absolute bottom-12 flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-1.5 h-1.5 rounded-full"
            style={{ background: i === 0 ? "#7C3AED" : "rgba(255,255,255,0.2)" }} />
        ))}
      </div>
    </div>
  );
}

// ─── LoginScreen ──────────────────────────────────────────────────────────────

function LoginScreen({ onSend }: { onSend: () => void }) {
  const [method, setMethod] = useState<LoginMethod>("mobile");
  const [value,  setValue]  = useState("");
  return (
    <div className="h-full flex flex-col relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #0D0A2E 0%, #1A0845 50%, #0A1535 100%)" }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full opacity-25" style={{ background: "radial-gradient(circle, #7C3AED, transparent)" }} />
        <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full opacity-15" style={{ background: "radial-gradient(circle, #06B6D4, transparent)" }} />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-4 relative z-10">
        <HeroOrbit />
        <div className="mt-6 text-center">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Compare</h1>
          <p className="text-white/50 text-sm mt-1.5">India&apos;s smartest ride price comparison</p>
        </div>
      </div>
      <div className="px-5 pb-10 relative z-10">
        <div className="rounded-3xl p-5" style={GLASS}>
          <div className="flex rounded-2xl overflow-hidden mb-5 p-1" style={{ background: "rgba(0,0,0,0.3)" }}>
            {(["mobile", "email"] as LoginMethod[]).map(m => (
              <button key={m} onClick={() => { setMethod(m); setValue(""); }}
                className="flex-1 py-2.5 text-sm font-semibold transition-all flex items-center justify-center gap-2 rounded-xl"
                style={method === m ? BTN_PRIMARY : { color: "rgba(255,255,255,0.4)" }}>
                {m === "mobile" ? <Phone size={13} /> : <Mail size={13} />}
                {m === "mobile" ? "Mobile" : "Email"}
              </button>
            ))}
          </div>
          <div className="mb-4">
            <label className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-2 block">
              {method === "mobile" ? "Mobile Number" : "Email Address"}
            </label>
            <div className="flex items-center gap-3 rounded-2xl px-4 py-3.5"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
              {method === "mobile" && <span className="text-white/50 text-sm font-semibold border-r border-white/15 pr-3">+91</span>}
              <input type={method === "mobile" ? "tel" : "email"} value={value} onChange={e => setValue(e.target.value)}
                placeholder={method === "mobile" ? "Enter mobile number" : "Enter email address"}
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none text-sm" />
            </div>
          </div>
          <button onClick={onSend} className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all active:scale-95" style={BTN_PRIMARY}>
            Send OTP →
          </button>
          <p className="text-white/25 text-xs text-center mt-4 leading-relaxed">
            By continuing, you agree to our Terms of Service &amp; Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── OTPScreen ────────────────────────────────────────────────────────────────

function OTPScreen({ onVerify, onBack }: { onVerify: () => void; onBack: () => void }) {
  const [otp,   setOtp]  = useState(["", "", "", "", "", ""]);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const next = [...otp]; next[i] = v; setOtp(next);
    if (v && i < 5) refs.current[i + 1]?.focus();
    if (v && i === 5 && next.every(d => d)) setTimeout(onVerify, 400);
  };
  const handleKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  return (
    <div className="h-full flex flex-col" style={{ background: "linear-gradient(160deg, #0D0A2E, #1A0845, #0A1535)" }}>
      <div className="flex-1 flex flex-col px-6 pt-12">
        <button onClick={onBack} className="w-10 h-10 rounded-2xl flex items-center justify-center mb-8 self-start" style={GLASS}>
          <ArrowLeft size={18} className="text-white" />
        </button>
        <div className="mb-8 fade-up">
          <p className="text-violet-400 text-sm font-semibold mb-1">Step 2 of 2</p>
          <h2 className="text-3xl font-extrabold text-white mb-2">Verify OTP</h2>
          <p className="text-white/45 text-sm leading-relaxed">Enter the 6-digit code sent to your number via SMS.</p>
        </div>
        <div className="flex gap-2.5 justify-between mb-8 fade-up">
          {otp.map((d, i) => (
            <input key={i} ref={el => { refs.current[i] = el; }} type="tel" inputMode="numeric" maxLength={1}
              value={d} onChange={e => handleChange(i, e.target.value)} onKeyDown={e => handleKey(i, e)}
              className="w-12 h-14 rounded-2xl text-center text-xl font-bold text-white outline-none transition-all"
              style={{ background: d ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.07)", border: d ? "1.5px solid rgba(124,58,237,0.6)" : "1px solid rgba(255,255,255,0.1)" }} />
          ))}
        </div>
        <button onClick={onVerify} className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all active:scale-95 fade-up" style={BTN_PRIMARY}>
          Verify &amp; Continue
        </button>
        <div className="mt-6 text-center fade-up">
          <span className="text-white/35 text-sm">Didn&apos;t receive the OTP? </span>
          <button className="text-violet-400 text-sm font-bold">Resend</button>
        </div>
        <p className="text-white/15 text-xs text-center mt-5">Demo: type any 6 digits to continue</p>
      </div>
    </div>
  );
}

// ─── NotificationsDrawer ──────────────────────────────────────────────────────

function NotificationsDrawer({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState(NOTIFS);

  const markAllRead = () => setItems(prev => prev.map(n => ({ ...n, unread: false })));

  return (
    <div className="absolute inset-0 z-50 flex flex-col" style={{ background: BG_DARK }}>
      <div className="flex items-center justify-between px-5 pt-5 pb-4 flex-shrink-0">
        <div>
          <h2 className="text-white font-extrabold text-xl">Notifications</h2>
          <p className="text-white/35 text-xs">{items.filter(n => n.unread).length} unread</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={markAllRead} className="text-violet-400 text-xs font-semibold">Mark all read</button>
          <button onClick={onClose} className="w-9 h-9 rounded-2xl flex items-center justify-center ml-1" style={GLASS}>
            <X size={16} className="text-white" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-2 pb-6">
        {items.map(n => (
          <div key={n.id} className="rounded-2xl p-4 flex items-start gap-3 slide-down"
            style={{ background: n.unread ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.04)", border: n.unread ? "1px solid rgba(124,58,237,0.25)" : "1px solid rgba(255,255,255,0.06)" }}>
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 text-lg"
              style={{ background: "rgba(255,255,255,0.07)" }}>
              {n.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-white font-semibold text-sm leading-snug">{n.title}</p>
                {n.unread && <div className="w-2 h-2 rounded-full bg-violet-400 flex-shrink-0 mt-1" />}
              </div>
              <p className="text-white/40 text-xs mt-0.5 leading-relaxed">{n.body}</p>
              <p className="text-white/25 text-xs mt-1.5">{n.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── QuickApps ────────────────────────────────────────────────────────────────

function QuickApps() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-1">
      {APPS.map(app => (
        <a key={app.id}
          href={`https://play.google.com/store/apps/search?q=${encodeURIComponent(app.name)}`}
          target="_blank" rel="noopener noreferrer"
          className="flex-shrink-0 flex flex-col items-center gap-1.5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xs font-bold shadow-lg"
            style={{ background: app.bg, color: app.fg, border: "1.5px solid rgba(255,255,255,0.1)" }}>
            {app.short}
          </div>
          <span className="text-white/40 text-xs whitespace-nowrap">{app.name}</span>
        </a>
      ))}
    </div>
  );
}

// ─── CompareTab ───────────────────────────────────────────────────────────────

type RecentSearch = { from: string; to: string; vehicle: Vehicle };

function CompareTab() {
  const [step,          setStep]          = useState<CStep>("home");
  const [from,          setFrom]          = useState("");
  const [to,            setTo]            = useState("");
  const [vehicle,       setVehicle]       = useState<Vehicle | null>(null);
  const [prices,        setPrices]        = useState<Record<string, number>>({});
  const [favs,          setFavs]          = useState<Set<string>>(new Set());
  const [coupon,        setCoupon]        = useState("");
  const [couponInput,   setCouponInput]   = useState("");
  const [couponDiscount,setCouponDiscount]= useState(0);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([
    { from: "Koramangala", to: "Kempegowda Airport", vehicle: "cab"  },
    { from: "Whitefield",  to: "MG Road",            vehicle: "bike" },
  ]);

  const VEHICLES: { id: Vehicle; emoji: string; label: string; desc: string }[] = [
    { id: "bike", emoji: "🏍️", label: "Bike",   desc: "Fastest & cheapest" },
    { id: "auto", emoji: "🛺", label: "Auto",   desc: "Popular in cities"  },
    { id: "cab",  emoji: "🚗", label: "Cab",    desc: "Comfortable ride"   },
    { id: "ev",   emoji: "⚡", label: "EV Cab", desc: "Green & clean"      },
  ];

  const doCompare = (v: Vehicle) => {
    setVehicle(v);
    setStep("loading");
    const computed: Record<string, number> = {};
    APPS.forEach(app => {
      const range = PRICES[app.id][v];
      if (range) computed[app.id] = rnd(range);
    });
    // Add to recent searches
    setRecentSearches(prev => {
      const entry: RecentSearch = { from, to, vehicle: v };
      const filtered = prev.filter(r => !(r.from === from && r.to === to));
      return [entry, ...filtered].slice(0, 3);
    });
    setTimeout(() => { setPrices(computed); setStep("results"); }, 1800);
  };

  const applyCoupon = () => {
    const discount = COUPONS[couponInput.trim().toUpperCase()];
    if (discount) { setCoupon(couponInput.trim().toUpperCase()); setCouponDiscount(discount); }
    else { setCoupon(""); setCouponDiscount(0); }
  };

  const toggleFav = (id: string) => setFavs(prev => {
    const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s;
  });

  const available = APPS.filter(app => vehicle && PRICES[app.id][vehicle] !== null);
  const sorted    = [...available].sort((a, b) => (prices[a.id] || 0) - (prices[b.id] || 0));

  // ── Home ──────────────────────────────────────────────────────────────────
  if (step === "home") return (
    <div className="h-full overflow-y-auto" style={{ background: "linear-gradient(180deg, #0D0A2E 0%, #080C1E 55%, #080C1E 100%)" }}>
      <div className="px-5 pt-4 pb-1 text-center">
        <p className="text-white/30 text-xs uppercase tracking-widest font-semibold">India&apos;s #1</p>
        <h2 className="text-2xl font-extrabold text-white">Ride Price Compare</h2>
      </div>

      <HeroOrbit />

      <div className="px-5 pb-2 -mt-2">
        <button onClick={() => setStep("location")} className="w-full flex items-center gap-3 rounded-2xl px-5 py-4"
          style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}>
          <Search size={17} className="text-violet-400 flex-shrink-0" />
          <span className="text-white/35 text-sm">Where do you want to go?</span>
        </button>
      </div>

      {/* Recent searches */}
      {recentSearches.length > 0 && (
        <div className="px-5 mt-4">
          <p className="text-white/30 text-xs uppercase tracking-widest font-semibold mb-2">🕒 Recent</p>
          <div className="space-y-2">
            {recentSearches.map((r, i) => (
              <button key={i} onClick={() => { setFrom(r.from); setTo(r.to); setStep("vehicle"); }}
                className="w-full flex items-center gap-3 py-2.5 px-4 rounded-2xl"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <span className="text-base flex-shrink-0">{V_EMOJI[r.vehicle]}</span>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-white text-xs font-semibold truncate">{r.from} → {r.to}</p>
                  <p className="text-white/30 text-xs capitalize">{r.vehicle}</p>
                </div>
                <ChevronRight size={13} className="text-white/20 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="px-5 mt-4">
        <p className="text-white/30 text-xs uppercase tracking-widest font-semibold mb-3">Quick Access</p>
        <QuickApps />
      </div>

      {/* How it works */}
      <div className="px-5 mt-5">
        <p className="text-white/30 text-xs uppercase tracking-widest font-semibold mb-3">How it works</p>
        <div className="flex gap-3">
          {[
            { step: "1", icon: "📍", text: "Enter route" },
            { step: "2", icon: "🚗", text: "Pick vehicle" },
            { step: "3", icon: "💰", text: "Compare & book" },
          ].map(s => (
            <div key={s.step} className="flex-1 rounded-2xl p-3 text-center" style={{ background: "rgba(255,255,255,0.05)" }}>
              <span className="text-2xl">{s.icon}</span>
              <p className="text-white/50 text-xs mt-1.5 leading-tight">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 mt-5 pb-6">
        <div className="rounded-2xl p-4" style={GLASS_VIOLET}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎉</span>
            <div>
              <p className="text-white font-bold text-sm">Save ₹50 on your first compare!</p>
              <p className="text-white/45 text-xs mt-0.5">Use code <span className="text-violet-300 font-bold">COMPARE50</span> at booking</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ── Location Entry ────────────────────────────────────────────────────────
  if (step === "location") return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-5 flex-shrink-0">
        <button onClick={() => setStep("home")} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <h2 className="text-white font-bold text-lg">Enter Route</h2>
      </div>

      <div className="px-5 flex-1 overflow-y-auto">
        <div className="rounded-3xl p-5 mb-5" style={GLASS}>
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center gap-1 mt-1.5 flex-shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-400" />
              <div className="w-px h-8 bg-white/15" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            </div>
            <div className="flex-1">
              <label className="text-white/35 text-xs font-semibold uppercase tracking-widest mb-1 block">From</label>
              <input type="text" value={from} onChange={e => setFrom(e.target.value)}
                placeholder="Current location or address"
                className="w-full bg-transparent text-white placeholder-white/25 outline-none text-sm pb-3 border-b border-white/8" />
              <label className="text-white/35 text-xs font-semibold uppercase tracking-widest mt-3 mb-1 block">To</label>
              <input type="text" value={to} onChange={e => setTo(e.target.value)}
                placeholder="Enter destination"
                className="w-full bg-transparent text-white placeholder-white/25 outline-none text-sm" />
            </div>
            <button className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
              onClick={() => setFrom("Current Location")} style={{ background: "rgba(124,58,237,0.2)" }}>
              <Navigation size={14} className="text-violet-400" />
            </button>
          </div>
        </div>

        {/* Saved places */}
        <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-2">Saved Places</p>
        {[
          { emoji: "🏠", label: "Home", addr: "Koramangala, Bangalore"  },
          { emoji: "💼", label: "Work", addr: "Whitefield, Bangalore"   },
          { emoji: "❤️", label: "Partner", addr: "Indiranagar, Bangalore" },
        ].map(p => (
          <button key={p.label} onClick={() => setTo(p.addr)}
            className="w-full flex items-center gap-3 py-3.5 border-b border-white/5">
            <span className="text-xl w-8 text-center flex-shrink-0">{p.emoji}</span>
            <div className="text-left">
              <p className="text-white text-sm font-semibold">{p.label}</p>
              <p className="text-white/35 text-xs">{p.addr}</p>
            </div>
            <ChevronRight size={14} className="text-white/20 ml-auto" />
          </button>
        ))}

        {/* Popular destinations */}
        <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mt-4 mb-2">🔥 Popular Now</p>
        <div className="flex flex-wrap gap-2 pb-4">
          {POPULAR_DEST.map(d => (
            <button key={d} onClick={() => setTo(d)}
              className="px-3 py-1.5 rounded-xl text-white/60 text-xs font-medium"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-8 pt-4 flex-shrink-0">
        <button onClick={() => { if (from && to) setStep("vehicle"); }} disabled={!from || !to}
          className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all active:scale-95 disabled:opacity-35" style={BTN_PRIMARY}>
          Find Best Prices →
        </button>
      </div>
    </div>
  );

  // ── Vehicle Selection ─────────────────────────────────────────────────────
  if (step === "vehicle") return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-2 flex-shrink-0">
        <button onClick={() => setStep("location")} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <div>
          <h2 className="text-white font-bold text-lg">Choose Vehicle</h2>
          <p className="text-white/35 text-xs truncate">{from} → {to}</p>
        </div>
      </div>
      <div className="px-5 pt-3 grid grid-cols-2 gap-3 flex-1 content-start">
        {VEHICLES.map(v => (
          <button key={v.id} onClick={() => doCompare(v.id)}
            className="rounded-3xl p-5 flex flex-col items-center gap-3 text-center transition-all active:scale-95" style={GLASS}>
            <span className="text-4xl">{v.emoji}</span>
            <div>
              <p className="text-white font-bold text-base">{v.label}</p>
              <p className="text-white/35 text-xs mt-0.5">{v.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // ── Loading / Skeleton ────────────────────────────────────────────────────
  if (step === "loading") return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 pb-4 flex-shrink-0">
        <h2 className="text-white font-bold text-lg">Finding Best Prices</h2>
        <p className="text-white/35 text-xs">{from} → {to}</p>
        <p className="text-white/20 text-xs mt-0.5">Checking 5 apps…</p>
      </div>
      <div className="px-5 space-y-3">
        {APPS.map(app => (
          <div key={app.id} className="rounded-2xl p-4 flex items-center gap-4" style={{ background: "rgba(255,255,255,0.04)" }}>
            <div className="w-12 h-12 shimmer flex-shrink-0" />
            <div className="flex-1 space-y-2.5">
              <div className="h-3 shimmer w-20" />
              <div className="h-2.5 shimmer w-14" />
            </div>
            <div className="h-9 w-16 shimmer rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );

  // ── Results ───────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-3 flex-shrink-0">
        <button onClick={() => setStep("vehicle")} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-white font-bold text-lg">Compare Results</h2>
          <p className="text-white/35 text-xs truncate">{from} → {to} · {V_EMOJI[vehicle!]} {vehicle}</p>
        </div>
        <button className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <Share2 size={15} className="text-white/60" />
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
          <span className="text-5xl mb-4">😔</span>
          <p className="text-white font-bold text-lg">No rides available</p>
          <p className="text-white/35 text-sm mt-2">No apps support {vehicle} rides. Try another vehicle.</p>
          <button onClick={() => setStep("vehicle")} className="mt-6 px-6 py-3 rounded-2xl text-white text-sm font-bold" style={{ background: "rgba(124,58,237,0.3)" }}>
            Try Another Vehicle
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-5 space-y-3 pb-4 fade-up">
          {/* Coupon row */}
          <div className="rounded-2xl p-3 flex items-center gap-2"
            style={coupon ? { background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)" } : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <Tag size={14} className={coupon ? "text-green-400" : "text-white/40"} />
            {coupon ? (
              <div className="flex-1 flex items-center gap-2">
                <span className="text-green-400 text-xs font-bold">{coupon}</span>
                <span className="text-green-300 text-xs">— ₹{couponDiscount} off applied!</span>
              </div>
            ) : (
              <input value={couponInput} onChange={e => setCouponInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && applyCoupon()}
                placeholder="Enter coupon code (try COMPARE50)"
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none text-xs" />
            )}
            {coupon ? (
              <button onClick={() => { setCoupon(""); setCouponInput(""); setCouponDiscount(0); }}
                className="text-white/30 text-xs">×</button>
            ) : (
              <button onClick={applyCoupon} className="text-violet-400 text-xs font-bold px-2">Apply</button>
            )}
          </div>

          {sorted.map((app, i) => {
            const finalPrice = Math.max(0, (prices[app.id] || 0) - (i === 0 ? couponDiscount : 0));
            return (
              <div key={app.id} className="rounded-3xl p-4"
                style={i === 0 ? { ...GLASS_VIOLET, boxShadow: "0 4px 24px rgba(124,58,237,0.18)" } : GLASS}>
                {i === 0 && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <span className="text-xs">🏆</span>
                    <span className="text-violet-300 text-xs font-bold uppercase tracking-widest">Best Price</span>
                    {coupon && <span className="ml-auto text-green-400 text-xs font-semibold">Coupon applied</span>}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-lg"
                    style={{ background: app.bg, color: app.fg }}>
                    {app.short}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-bold text-sm">{app.name}</p>
                      <div className="flex items-center gap-0.5">
                        <Star size={9} className="text-amber-400 fill-amber-400" />
                        <span className="text-white/50 text-xs">{RATINGS[app.id]}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock size={9} className="text-white/35" />
                      <span className="text-white/35 text-xs">{ETAS[app.id]}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <div className="text-right">
                      {i === 0 && coupon && prices[app.id] !== finalPrice && (
                        <p className="text-white/30 text-xs line-through">₹{prices[app.id]}</p>
                      )}
                      <p className="text-white font-extrabold text-xl">₹{i === 0 && coupon ? finalPrice : prices[app.id]}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleFav(app.id)} className="p-1">
                        <Heart size={14} className={favs.has(app.id) ? "text-red-400 fill-red-400" : "text-white/25"} />
                      </button>
                      <a href={`https://play.google.com/store/apps/search?q=${encodeURIComponent(app.name)}`}
                        target="_blank" rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl text-white text-xs font-bold"
                        style={i === 0 ? { background: "rgba(124,58,237,0.8)" } : { background: "rgba(255,255,255,0.1)" }}>
                        Book
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <p className="text-white/18 text-xs text-center pt-1">
            Prices are estimates. Actual fares may vary based on time and surge.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── AppsTab ──────────────────────────────────────────────────────────────────

function AppRow({ app, isFav, onToggleFav }: { app: typeof APPS[0]; isFav: boolean; onToggleFav: (id: string) => void }) {
  return (
    <div className="rounded-2xl p-4 flex items-center gap-3" style={GLASS}>
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: app.bg, color: app.fg }}>
        {app.short}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm">{app.name}</p>
        <p className="text-white/35 text-xs">{app.desc}</p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => onToggleFav(app.id)} className="p-1">
          <Heart size={15} className={isFav ? "text-red-400 fill-red-400" : "text-white/25"} />
        </button>
        <a href={`https://play.google.com/store/apps/search?q=${encodeURIComponent(app.name)}`}
          target="_blank" rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-xl text-white text-xs font-bold"
          style={{ background: "rgba(124,58,237,0.3)" }}>
          Open
        </a>
      </div>
    </div>
  );
}

function AppsTab() {
  const [search, setSearch] = useState("");
  const [favs,   setFavs]   = useState<Set<string>>(new Set(["uber", "ola"]));
  const [recent]            = useState(["rapido", "namma"]);

  const filtered   = APPS.filter(a => a.name.toLowerCase().includes(search.toLowerCase()));
  const favApps    = filtered.filter(a => favs.has(a.id));
  const recentApps = filtered.filter(a => recent.includes(a.id) && !favs.has(a.id));
  const otherApps  = filtered.filter(a => !favs.has(a.id) && !recent.includes(a.id));
  const toggle     = (id: string) => setFavs(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  return (
    <div className="h-full overflow-y-auto" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 pb-4">
        <h2 className="text-white font-extrabold text-xl mb-4">Ride Apps</h2>
        <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={GLASS}>
          <Search size={15} className="text-white/35 flex-shrink-0" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search apps..."
            className="flex-1 bg-transparent text-white placeholder-white/25 outline-none text-sm" />
          {search && <button onClick={() => setSearch("")}><X size={14} className="text-white/35" /></button>}
        </div>
      </div>

      {favApps.length > 0 && (
        <div className="px-5 mb-5">
          <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-3">⭐ Favorites</p>
          <div className="space-y-2">{favApps.map(app => <AppRow key={app.id} app={app} isFav onToggleFav={toggle} />)}</div>
        </div>
      )}
      {recentApps.length > 0 && (
        <div className="px-5 mb-5">
          <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-3">🕒 Recently Used</p>
          <div className="space-y-2">{recentApps.map(app => <AppRow key={app.id} app={app} isFav={false} onToggleFav={toggle} />)}</div>
        </div>
      )}
      {otherApps.length > 0 && (
        <div className="px-5 pb-6">
          <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-3">All Apps</p>
          <div className="space-y-2">{otherApps.map(app => <AppRow key={app.id} app={app} isFav={false} onToggleFav={toggle} />)}</div>
        </div>
      )}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center px-8">
          <span className="text-4xl mb-3">🔍</span>
          <p className="text-white/50 text-sm">No apps found for &quot;{search}&quot;</p>
        </div>
      )}
    </div>
  );
}

// ─── MetroTab ─────────────────────────────────────────────────────────────────

function MetroTab() {
  const [step, setStep] = useState<MStep>("city");
  const [city, setCity] = useState("");
  const [from, setFrom] = useState("");
  const [to,   setTo]   = useState("");

  const fare = (() => {
    if (!from || !to || from === to) return null;
    const list = STATIONS[city] || [];
    const fi   = list.indexOf(from);
    const ti   = list.indexOf(to);
    const dist = Math.abs(fi - ti);
    return { amount: 10 + dist * 8, zone: dist <= 2 ? 1 : dist <= 5 ? 2 : 3, stops: dist };
  })();

  // Route dots visualization for fare screen
  const RouteViz = () => {
    if (!from || !to) return null;
    const list  = STATIONS[city] || [];
    const fi    = list.indexOf(from);
    const ti    = list.indexOf(to);
    if (fi < 0 || ti < 0) return null;
    const lo    = Math.min(fi, ti);
    const hi    = Math.max(fi, ti);
    const shown = list.slice(lo, hi + 1);
    return (
      <div className="flex items-center gap-0 overflow-x-auto py-2">
        {shown.map((s, i) => (
          <div key={s} className="flex items-center flex-shrink-0">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-3 h-3 rounded-full border-2 ${i === 0 || i === shown.length - 1 ? "border-violet-400 bg-violet-400" : "border-white/30 bg-transparent"}`} />
              <p className="text-white/40 text-[9px] whitespace-nowrap max-w-[60px] text-center leading-tight">{s}</p>
            </div>
            {i < shown.length - 1 && <div className="w-6 h-0.5 bg-white/15 flex-shrink-0 -mt-3.5" />}
          </div>
        ))}
      </div>
    );
  };

  if (step === "city") return (
    <div className="h-full overflow-y-auto" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-center gap-3 mb-1">
          <Train size={22} className="text-violet-400" />
          <h2 className="text-white font-extrabold text-xl">Metro Tickets</h2>
        </div>
        <p className="text-white/35 text-sm ml-9">Select your city to get started</p>
      </div>
      <div className="px-5 grid grid-cols-2 gap-3 pb-6">
        {CITIES.map(c => (
          <button key={c} onClick={() => { setCity(c); setFrom(""); setTo(""); setStep("stations"); }}
            className="rounded-2xl p-4 text-left transition-all active:scale-95" style={GLASS}>
            <span className="text-2xl">🚇</span>
            <p className="text-white font-bold text-sm mt-2">{c}</p>
            <p className="text-white/30 text-xs">{(STATIONS[c] || []).length} stations</p>
          </button>
        ))}
      </div>
    </div>
  );

  if (step === "stations") return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-5 flex-shrink-0">
        <button onClick={() => setStep("city")} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <div>
          <h2 className="text-white font-bold text-lg">{city} Metro</h2>
          <p className="text-white/35 text-xs">Select your stations</p>
        </div>
      </div>
      <div className="px-5 flex-1 space-y-4">
        <div>
          <label className="text-white/35 text-xs font-semibold uppercase tracking-widest mb-2 block">
            <MapPin size={10} className="inline mr-1 text-violet-400" />From Station
          </label>
          <select value={from} onChange={e => setFrom(e.target.value)}
            className="w-full rounded-2xl px-4 py-3.5 text-sm outline-none appearance-none cursor-pointer"
            style={{ ...GLASS, color: from ? "#fff" : "rgba(255,255,255,0.3)" }}>
            <option value="">-- Select departure station --</option>
            {(STATIONS[city] || []).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/35 text-xs font-semibold uppercase tracking-widest mb-2 block">
            <MapPin size={10} className="inline mr-1 text-amber-400" />To Station
          </label>
          <select value={to} onChange={e => setTo(e.target.value)}
            className="w-full rounded-2xl px-4 py-3.5 text-sm outline-none appearance-none cursor-pointer"
            style={{ ...GLASS, color: to ? "#fff" : "rgba(255,255,255,0.3)" }}>
            <option value="">-- Select arrival station --</option>
            {(STATIONS[city] || []).filter(s => s !== from).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="px-5 pb-8 pt-4 flex-shrink-0">
        <button onClick={() => { if (from && to) setStep("fare"); }} disabled={!from || !to}
          className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all active:scale-95 disabled:opacity-35" style={BTN_PRIMARY}>
          Check Fare
        </button>
      </div>
    </div>
  );

  if (step === "fare") return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-5 flex-shrink-0">
        <button onClick={() => setStep("stations")} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <h2 className="text-white font-bold text-lg">Fare Details</h2>
      </div>
      <div className="px-5 space-y-4 flex-1">
        <div className="rounded-3xl p-5 fade-up" style={GLASS}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/35 text-xs font-semibold uppercase tracking-widest">From</p>
              <p className="text-white font-bold text-sm mt-0.5">{from}</p>
            </div>
            <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: "rgba(124,58,237,0.2)" }}>
              <Train size={15} className="text-violet-400" />
            </div>
            <div className="text-right">
              <p className="text-white/35 text-xs font-semibold uppercase tracking-widest">To</p>
              <p className="text-white font-bold text-sm mt-0.5">{to}</p>
            </div>
          </div>

          {/* Route visualization */}
          <div className="border-t border-white/8 pt-3 mb-3 overflow-x-auto">
            <RouteViz />
          </div>

          <div className="border-t border-white/8 pt-4 flex items-center justify-between">
            <div>
              <p className="text-white/35 text-xs">Estimated Fare</p>
              <p className="text-4xl font-extrabold text-white mt-0.5">₹{fare?.amount ?? "—"}</p>
            </div>
            <div className="text-right space-y-1.5">
              <div className="px-3 py-1 rounded-xl inline-block" style={{ background: "rgba(124,58,237,0.2)" }}>
                <span className="text-violet-300 text-xs font-bold">Zone {fare?.zone}</span>
              </div>
              <p className="text-white/35 text-xs">{fare?.stops} {fare?.stops === 1 ? "stop" : "stops"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-4" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
          <p className="text-amber-300/80 text-xs leading-relaxed">
            ⚠️ Estimated fare only. Actual fare depends on zone, time of day, and applicable passes.
          </p>
        </div>
      </div>
      <div className="px-5 pb-8 pt-4 flex-shrink-0">
        <button onClick={() => setStep("payment")} className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all active:scale-95" style={BTN_PRIMARY}>
          Proceed to Payment →
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col items-center justify-center px-8 text-center relative" style={{ background: BG_DARK }}>
      <button onClick={() => setStep("fare")} className="absolute top-8 left-5 w-10 h-10 rounded-2xl flex items-center justify-center" style={GLASS}>
        <ArrowLeft size={17} className="text-white" />
      </button>
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6" style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.25)" }}>
        <CreditCard size={34} className="text-violet-400" />
      </div>
      <h2 className="text-white font-extrabold text-2xl mb-2">Payment</h2>
      <p className="text-white/40 text-sm leading-relaxed mb-1">Razorpay &amp; Cashfree integration is architecture-ready.</p>
      <p className="text-white/20 text-xs">Full payment gateway coming in the next release.</p>
      <div className="flex gap-3 mt-8">
        {["Razorpay", "Cashfree", "UPI"].map(p => (
          <div key={p} className="px-3 py-1.5 rounded-xl" style={{ background: "rgba(255,255,255,0.06)" }}>
            <span className="text-white/40 text-xs">{p}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Profile Sub-views ────────────────────────────────────────────────────────

function ToggleSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
      style={{ background: on ? "#7C3AED" : "rgba(255,255,255,0.15)" }}>
      <div className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
        style={{ left: on ? "calc(100% - 20px)" : 4 }} />
    </button>
  );
}

function EditProfile({ onBack }: { onBack: () => void }) {
  const [name,     setName]     = useState("Arjun Sharma");
  const [email,    setEmail]    = useState("arjun.sharma@gmail.com");
  const [gender,   setGender]   = useState("male");
  const [dob,      setDob]      = useState("1995-08-15");
  const [vehicle,  setVehicle]  = useState<Vehicle>("cab");
  const [lang,     setLang]     = useState("English");
  const [saved,    setSaved]    = useState(false);

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="mb-4">
      <label className="text-white/35 text-xs font-semibold uppercase tracking-widest mb-1.5 block">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-5 flex-shrink-0">
        <button onClick={onBack} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <h2 className="text-white font-bold text-lg">Edit Profile</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-extrabold text-white"
              style={{ background: "linear-gradient(135deg, #7C3AED, #4338CA)" }}>A</div>
            <button className="absolute -bottom-2 -right-2 w-7 h-7 rounded-xl flex items-center justify-center"
              style={{ background: "#7C3AED" }}>
              <Pencil size={12} className="text-white" />
            </button>
          </div>
          <p className="text-white/35 text-xs mt-3">Tap to change photo</p>
        </div>

        <Field label="Full Name">
          <input value={name} onChange={e => setName(e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-sm text-white outline-none" style={GLASS} />
        </Field>

        <Field label="Mobile Number">
          <div className="rounded-2xl px-4 py-3 text-sm text-white/40" style={{ ...GLASS, cursor: "not-allowed" }}>
            +91 98765 43210 &nbsp;<span className="text-xs">(cannot change)</span>
          </div>
        </Field>

        <Field label="Email">
          <input value={email} onChange={e => setEmail(e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-sm text-white outline-none" style={GLASS} />
        </Field>

        <Field label="Gender">
          <div className="flex gap-2">
            {["male", "female", "other"].map(g => (
              <button key={g} onClick={() => setGender(g)}
                className="flex-1 py-2.5 rounded-xl text-xs font-semibold capitalize transition-all"
                style={gender === g ? BTN_PRIMARY : GLASS}>
                <span className={gender === g ? "text-white" : "text-white/40"}>{g}</span>
              </button>
            ))}
          </div>
        </Field>

        <Field label="Date of Birth">
          <input type="date" value={dob} onChange={e => setDob(e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-sm text-white outline-none"
            style={{ ...GLASS, colorScheme: "dark" }} />
        </Field>

        <Field label="Preferred Vehicle">
          <div className="grid grid-cols-4 gap-2">
            {(["bike", "auto", "cab", "ev"] as Vehicle[]).map(v => (
              <button key={v} onClick={() => setVehicle(v)}
                className="py-2.5 rounded-xl flex flex-col items-center gap-1 transition-all"
                style={vehicle === v ? { ...BTN_PRIMARY } : GLASS}>
                <span className="text-lg">{V_EMOJI[v]}</span>
                <span className={`text-xs font-semibold capitalize ${vehicle === v ? "text-white" : "text-white/40"}`}>{v}</span>
              </button>
            ))}
          </div>
        </Field>

        <Field label="Language">
          <div className="flex gap-2">
            {["English", "हिन्दी", "தமிழ்"].map(l => (
              <button key={l} onClick={() => setLang(l)}
                className="flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all"
                style={lang === l ? BTN_PRIMARY : GLASS}>
                <span className={lang === l ? "text-white" : "text-white/40"}>{l}</span>
              </button>
            ))}
          </div>
        </Field>
      </div>

      <div className="px-5 pb-8 pt-3 flex-shrink-0">
        {saved && (
          <div className="flex items-center justify-center gap-2 mb-3">
            <CheckCircle size={14} className="text-green-400" />
            <span className="text-green-400 text-xs font-semibold">Profile saved successfully!</span>
          </div>
        )}
        <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}
          className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all active:scale-95" style={BTN_PRIMARY}>
          Save Changes
        </button>
      </div>
    </div>
  );
}

function RideHistory({ onBack }: { onBack: () => void }) {
  const appMap = Object.fromEntries(APPS.map(a => [a.id, a]));

  return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-5 flex-shrink-0">
        <button onClick={onBack} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <div>
          <h2 className="text-white font-bold text-lg">Ride History</h2>
          <p className="text-white/35 text-xs">{HISTORY.length} comparisons</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {/* Total savings banner */}
        <div className="rounded-2xl p-4 mb-5 flex items-center gap-3" style={GLASS_VIOLET}>
          <span className="text-2xl">💰</span>
          <div>
            <p className="text-white font-bold text-sm">Total Saved with Compare</p>
            <p className="text-violet-300 font-extrabold text-xl">₹{HISTORY.reduce((s, h) => s + h.saved, 0)}</p>
          </div>
        </div>

        <div className="space-y-3">
          {HISTORY.map(h => {
            const app = appMap[h.appId];
            return (
              <div key={h.id} className="rounded-2xl p-4" style={GLASS}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: app?.bg, color: app?.fg }}>
                    {app?.short}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/35 text-xs">{h.date}</p>
                    <p className="text-white font-semibold text-sm mt-0.5 truncate">{h.from} → {h.to}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm">{V_EMOJI[h.vehicle]}</span>
                      <span className="text-white/40 text-xs capitalize">{h.vehicle}</span>
                      <span className="text-green-400 text-xs font-semibold ml-auto">Saved ₹{h.saved}</span>
                    </div>
                  </div>
                  <p className="text-white font-extrabold text-base flex-shrink-0">₹{h.price}</p>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                  <p className="text-white/25 text-xs">{app?.name}</p>
                  <button className="flex items-center gap-1.5 text-violet-400 text-xs font-semibold">
                    <RefreshCw size={11} />Compare Again
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SavedPlaces({ onBack }: { onBack: () => void }) {
  const [places, setPlaces] = useState([
    { emoji: "🏠", label: "Home",    addr: "Koramangala, Bangalore",   editable: true  },
    { emoji: "💼", label: "Work",    addr: "Whitefield, Bangalore",    editable: true  },
    { emoji: "❤️", label: "Partner", addr: "Indiranagar, Bangalore",   editable: true  },
    { emoji: "✈️", label: "Airport", addr: "Kempegowda International", editable: false },
  ]);

  return (
    <div className="h-full flex flex-col" style={{ background: BG_DARK }}>
      <div className="px-5 pt-4 flex items-center gap-3 mb-5 flex-shrink-0">
        <button onClick={onBack} className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={GLASS}>
          <ArrowLeft size={17} className="text-white" />
        </button>
        <h2 className="text-white font-bold text-lg">Saved Places</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <div className="rounded-3xl overflow-hidden mb-4" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
          {places.map((p, i) => (
            <div key={p.label} className="flex items-center gap-3 px-5 py-4"
              style={{ background: "rgba(255,255,255,0.04)", borderBottom: i < places.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
              <span className="text-xl flex-shrink-0 w-7 text-center">{p.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{p.label}</p>
                <p className="text-white/35 text-xs truncate">{p.addr}</p>
              </div>
              {p.editable && (
                <div className="flex items-center gap-2">
                  <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.07)" }}>
                    <Pencil size={11} className="text-white/50" />
                  </button>
                  <button onClick={() => setPlaces(prev => prev.filter(x => x.label !== p.label))}
                    className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)" }}>
                    <Trash2 size={11} className="text-red-400" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <button className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 text-violet-400 font-semibold text-sm"
          style={{ border: "1.5px dashed rgba(124,58,237,0.4)" }}>
          <Plus size={16} />Add New Place
        </button>
      </div>
    </div>
  );
}

// ─── ProfileTab ───────────────────────────────────────────────────────────────

function ProfileTab() {
  const [view,   setView]   = useState<ProfileView>("main");
  const [notifs, setNotifs] = useState(true);
  const [dark,   setDark]   = useState(false);

  if (view === "edit")    return <EditProfile onBack={() => setView("main")} />;
  if (view === "history") return <RideHistory onBack={() => setView("main")} />;
  if (view === "places")  return <SavedPlaces onBack={() => setView("main")} />;

  type Row = { emoji: string; label: string; desc: string; action?: () => void; toggle?: boolean; val?: boolean; set?: (v: boolean) => void; destructive?: boolean };
  const rows: Row[] = [
    { emoji: "🏠", label: "Saved Places",       desc: "Home, Work & more",     action: () => setView("places")  },
    { emoji: "🚗", label: "Ride History",        desc: "47 past comparisons",   action: () => setView("history") },
    { emoji: "❤️", label: "Favourite Apps",      desc: "Uber, Ola"              },
    { emoji: "🔔", label: "Notifications",       desc: "Push & email alerts",   toggle: true, val: notifs, set: setNotifs },
    { emoji: "🌙", label: "Dark Mode",           desc: "Theme preference",       toggle: true, val: dark,   set: setDark   },
    { emoji: "🌐", label: "Language",            desc: "English"                },
    { emoji: "💳", label: "Payment Methods",     desc: "UPI, Debit card"        },
    { emoji: "🔒", label: "Privacy Settings",    desc: "Data & permissions"     },
    { emoji: "⭐", label: "Rate the App",        desc: "Share your feedback"    },
    { emoji: "📄", label: "Privacy Policy",      desc: ""                        },
    { emoji: "📋", label: "Terms of Service",    desc: ""                        },
    { emoji: "🗑️", label: "Delete Account",      desc: "", destructive: true     },
  ];

  return (
    <div className="h-full overflow-y-auto" style={{ background: BG_DARK }}>
      {/* Profile card */}
      <div className="px-5 pt-5 mb-5">
        <div className="rounded-3xl p-5" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.1))", border: "1px solid rgba(124,58,237,0.3)" }}>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-extrabold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #7C3AED, #4338CA)" }}>A</div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-extrabold text-lg">Arjun Sharma</p>
              <p className="text-white/45 text-xs">+91 98765 43210</p>
              <p className="text-white/45 text-xs">arjun.sharma@gmail.com</p>
            </div>
            <button onClick={() => setView("edit")} className="w-9 h-9 rounded-xl flex items-center justify-center" style={GLASS}>
              <Pencil size={14} className="text-white/60" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/8">
            {[["Member Since", "Jan '24"], ["Comparisons", "47 trips"], ["Total Saved", "₹2,840"]].map(([k, v]) => (
              <div key={k} className="text-center">
                <p className="text-white font-bold text-sm">{v}</p>
                <p className="text-white/30 text-xs mt-0.5">{k}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* WhatsApp support */}
      <div className="px-5 mb-5">
        <a href={wa()} target="_blank" rel="noopener noreferrer"
          className="w-full flex items-center gap-3 py-4 px-5 rounded-2xl transition-all active:scale-95"
          style={{ background: "rgba(37,211,102,0.1)", border: "1px solid rgba(37,211,102,0.2)" }}>
          <MessageCircle size={20} className="text-green-400 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-white font-semibold text-sm">WhatsApp Support</p>
            <p className="text-white/35 text-xs">AI-assisted help · Human fallback available</p>
          </div>
          <ChevronRight size={15} className="text-white/25" />
        </a>
      </div>

      {/* Settings rows */}
      <div className="px-5 mb-5">
        <div className="rounded-3xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
          {rows.map((item, i) => (
            <button key={item.label} onClick={item.action ?? undefined}
              className="w-full flex items-center gap-3 px-5 py-4 text-left"
              style={{ background: "rgba(255,255,255,0.04)", borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
              <span className="text-base w-7 text-center flex-shrink-0">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${item.destructive ? "text-red-400" : "text-white"}`}>{item.label}</p>
                {item.desc && <p className="text-white/28 text-xs mt-0.5">{item.desc}</p>}
              </div>
              {item.toggle ? (
                <ToggleSwitch on={item.val!} onToggle={() => item.set!(!item.val)} />
              ) : (
                <ChevronRight size={13} className="text-white/18 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-8">
        <button className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm text-red-400 transition-all active:scale-95"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)" }}>
          <LogOut size={16} />Log Out
        </button>
      </div>
    </div>
  );
}

// ─── MainApp ──────────────────────────────────────────────────────────────────

function MainApp() {
  const [tab,       setTab]       = useState<Tab>("compare");
  const [showNotif, setShowNotif] = useState(false);
  const unreadCount = NOTIFS.filter(n => n.unread).length;

  const TABS: { id: Tab; label: string; Icon: React.FC<{ size: number; className?: string }> }[] = [
    { id: "compare", label: "Compare", Icon: Search      },
    { id: "apps",    label: "Apps",    Icon: LayoutGrid   },
    { id: "metro",   label: "Metro",   Icon: Train        },
    { id: "profile", label: "Profile", Icon: User         },
  ];

  return (
    <div className="h-full flex flex-col relative" style={{ background: BG_DARK }}>
      {/* Notifications overlay */}
      {showNotif && <NotificationsDrawer onClose={() => setShowNotif(false)} />}

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #7C3AED, #4338CA)" }}>
            <span className="text-white font-extrabold text-sm">C</span>
          </div>
          <span className="text-white font-extrabold text-xl tracking-tight">Compare</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowNotif(true)} className="relative w-9 h-9 rounded-2xl flex items-center justify-center" style={GLASS}>
            <Bell size={15} className="text-white/60" />
            {unreadCount > 0 && (
              <div className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
                style={{ background: "#7C3AED", fontSize: 9, color: "#fff", fontWeight: 700 }}>
                {unreadCount}
              </div>
            )}
          </button>
          <a href={wa()} target="_blank" rel="noopener noreferrer"
            className="w-9 h-9 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(37,211,102,0.13)", border: "1px solid rgba(37,211,102,0.22)" }}>
            <MessageCircle size={15} className="text-green-400" />
          </a>
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        {tab === "compare" && <CompareTab />}
        {tab === "apps"    && <AppsTab />}
        {tab === "metro"   && <MetroTab />}
        {tab === "profile" && <ProfileTab />}
      </div>

      {/* Bottom nav */}
      <div className="flex-shrink-0 px-4 pb-5 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex rounded-3xl p-1.5" style={{ background: "rgba(255,255,255,0.05)" }}>
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button key={id} onClick={() => setTab(id)}
                className="flex-1 flex flex-col items-center gap-1 py-2.5 rounded-2xl transition-all"
                style={active ? { background: "rgba(124,58,237,0.3)" } : {}}>
                <Icon size={18} className={active ? "text-violet-300" : "text-white/28"} />
                <span className={`text-xs font-semibold ${active ? "text-violet-300" : "text-white/28"}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");

  useEffect(() => {
    if (screen === "splash") {
      const t = setTimeout(() => setScreen("login"), 1800);
      return () => clearTimeout(t);
    }
  }, [screen]);

  const renderScreen = () => {
    switch (screen) {
      case "splash":  return <SplashScreen />;
      case "login":   return <LoginScreen onSend={() => setScreen("otp")} />;
      case "otp":     return <OTPScreen onVerify={() => setScreen("app")} onBack={() => setScreen("login")} />;
      default:        return <MainApp />;
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="min-h-screen flex items-start sm:items-center justify-center bg-background">
        <div className="relative w-full sm:w-[390px] h-screen sm:h-[844px] sm:rounded-[44px] overflow-hidden sm:my-4"
          style={{ boxShadow: "0 40px 120px rgba(124,58,237,0.25), 0 0 0 1px rgba(255,255,255,0.07)" }}>
          {renderScreen()}
        </div>
      </div>
    </>
  );
}
