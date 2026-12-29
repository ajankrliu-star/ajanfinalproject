import { useEffect, useState } from "react";
import {
  Activity, AlertTriangle, Battery, Bike, BookOpen, CalendarDays, CircleGauge,
  ClipboardCheck, Compass, DollarSign, FileText, Gauge, Shield, ShieldCheck,
  Sparkles, Timer, Trophy, Wrench,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toolkitLinks } from "./toolkitLinks.js";

const KEY = "redline-rider-toolkit-v1";
const inputClass = "w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white outline-none focus:border-red-500/60";
const labelClass = "mb-1.5 block text-[11px] font-semibold text-zinc-400";

const initial = {
  health: { "Front tire": 84, "Rear tire": 78, Brakes: 72, Chain: 88, Battery: 93, Clutch: 80, Suspension: 76 },
  rides: [], trips: [], gear: [], laps: [], repairs: [], ownership: { Fuel: 1200, Insurance: 650, Repairs: 900, Depreciation: 1500 },
  preRide: {}, usedInspection: {}, suspension: [], reputationActions: [],
};

function Panel({ id, title, icon: Icon, description, children }) {
  const { featureId } = useParams();
  if (featureId && featureId !== id) return null;

  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-white/[.07] bg-[#151515] p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-redline-red/10 text-redline-red"><Icon size={17} /></span>
        <div><h2 className="text-sm font-bold text-white">{title}</h2>{description && <p className="mt-1 text-[11px] leading-5 text-zinc-500">{description}</p>}</div>
      </div>
      {children}
    </section>
  );
}

const Field = ({ label, className = "", ...props }) => (
  <label className={className}><span className={labelClass}>{label}</span><input className={inputClass} {...props} /></label>
);

const Button = ({ children, className = "", ...props }) => (
  <button className={`inline-flex items-center justify-center gap-2 rounded-xl bg-redline-red px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-red-500 disabled:opacity-40 ${className}`} {...props}>{children}</button>
);

const money = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(value) || 0);

export function Features({ data, notify }) {
  const { featureId } = useParams();
  const navigate = useNavigate();
  const activeTool = toolkitLinks.find(([id]) => id === featureId);
  const [tools, setTools] = useState(() => {
    try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
    catch { return initial; }
  });
  const [fault, setFault] = useState("Hard starting");
  const [throttle, setThrottle] = useState(25);
  const [selectedPart, setSelectedPart] = useState("Engine");
  const [ride, setRide] = useState({ date: new Date().toISOString().slice(0, 10), miles: "", destination: "" });
  const [trip, setTrip] = useState({ title: "", days: "1", miles: "", stops: "" });
  const [gear, setGear] = useState({ item: "", type: "Helmet", expires: "" });
  const [lap, setLap] = useState({ track: "", time: "" });
  const [repair, setRepair] = useState({ name: "", parts: "", hours: "1" });
  const [recall, setRecall] = useState({ make: "", model: "", year: "" });
  const [recallResults, setRecallResults] = useState(null);
  const [vin, setVin] = useState("");
  const [vinResults, setVinResults] = useState(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [fuel, setFuel] = useState({ distance: "", fuel: "", tank: "", price: "" });
  const [ratio, setRatio] = useState({ front: 15, rear: 45, speed: 100 });
  const [tire, setTire] = useState({ width: 120, aspect: 70, rim: 17 });
  const [suspensionDraft, setSuspensionDraft] = useState({ bike: "", preload: "", rebound: "", compression: "" });
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState("");

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(tools)); }, [tools]);
  const change = (key, value) => setTools(current => ({ ...current, [key]: value }));
  const add = (key, value) => setTools(current => ({ ...current, [key]: [{ id: `tool-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ...value }, ...(current[key] || [])] }));
  const toggle = (key, item) => setTools(current => ({ ...current, [key]: { ...(current[key] || {}), [item]: !(current[key] || {})[item] } }));

  const faults = {
    "Hard starting": "Check battery voltage, fuel delivery, and spark condition.",
    "Warning light": "Record the exact light and use a compatible diagnostic reader.",
    "Brake noise": "Inspect pad wear, contamination, and rotor condition.",
    "Overheating": "Stop safely and let the engine cool; inspect coolant only when cold.",
    "Electrical issue": "Check battery terminals, fuses, and charging voltage.",
  };
  const rpm = Math.round(1100 + throttle * 105);
  const torque = Math.max(0, 125 * (1 - (rpm / 14500) ** 2));
  const horsepower = Math.round(torque * rpm / 7127);
  const rideMiles = tools.rides.reduce((sum, item) => sum + Number(item.miles || 0), 0);
  const repairTotal = tools.repairs.reduce((sum, item) => sum + Number(item.parts || 0) + Number(item.hours || 0) * 95, 0);
  const ownershipTotal = Object.values(tools.ownership).reduce((sum, value) => sum + Number(value || 0), 0);
  const mpgEquivalent = Number(fuel.distance) && Number(fuel.fuel) ? Number(fuel.distance) / Number(fuel.fuel) : 0;
  const rangeMiles = mpgEquivalent && Number(fuel.tank) ? mpgEquivalent * Number(fuel.tank) : 0;
  const fuelCost = mpgEquivalent && Number(fuel.price) ? Number(fuel.price) / mpgEquivalent : 0;
  const diameter = (Number(tire.width) * Number(tire.aspect) / 1270) + Number(tire.rim);

  const lookupRecall = async event => {
    event.preventDefault(); setLookupBusy(true); setLookupError(""); setRecallResults(null);
    try {
      const params = new URLSearchParams({ make: recall.make, model: recall.model, modelYear: recall.year });
      const response = await fetch(`https://api.nhtsa.gov/recalls/recallsByVehicle?${params}`);
      if (!response.ok) throw new Error("Recall service unavailable");
      const result = await response.json();
      setRecallResults(result.results || []);
    } catch { setLookupError("The public recall service could not be reached. Try again later."); }
    finally { setLookupBusy(false); }
  };
  const lookupVin = async event => {
    event.preventDefault(); setLookupBusy(true); setLookupError(""); setVinResults(null);
    try {
      const clean = vin.trim().toUpperCase();
      if (clean.length !== 17) throw new Error("VIN length");
      const response = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/${encodeURIComponent(clean)}?format=json`);
      if (!response.ok) throw new Error("VIN service unavailable");
      const result = await response.json();
      setVinResults(result.Results || []);
    } catch (error) { setLookupError(error.message === "VIN length" ? "A VIN must contain exactly 17 characters." : "The public VIN service could not be reached."); }
    finally { setLookupBusy(false); }
  };

  const quiz = [
    ["Which unit is commonly used for torque?", ["Nm", "km/h", "L"], "Nm"],
    ["What does ABS help prevent?", ["Wheel lock", "Fuel loss", "Engine heat"], "Wheel lock"],
    ["What identifies a specific vehicle?", ["VIN", "License plate", "Tire size"], "VIN"],
  ];
  const submitQuiz = () => {
    if (!quizAnswer) return;
    if (quizAnswer === quiz[quizIndex][2]) setQuizScore(score => score + 1);
    setQuizAnswer("");
    setQuizIndex(index => (index + 1) % quiz.length);
  };

  const preRideItems = ["Tires and wheels", "Front and rear brakes", "Lights and signals", "Chain or belt", "Oil and coolant", "Controls and horn"];
  const usedItems = ["VIN and ownership documents", "Cold start and engine noises", "Leaks or fluid condition", "Frame and fork damage", "Tire age and wear", "Brake operation", "Electrical system"];
  const firstGarageBike = data.garage[0];
  const garageValue = data.garage.reduce((sum, bike) => sum + Number(bike.price || 0), 0);

  return (
    <div className="animate-rise-in space-y-7">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[.08] bg-[#151515] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-redline-red">Rider Toolkit</p>
          <h1 className="mt-1 truncate text-xl font-black tracking-tight text-white">{activeTool ? activeTool[1] : "Choose a tool"}</h1>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          {featureId && <button type="button" onClick={() => navigate("/features")} className="shrink-0 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/[.06]">All tools</button>}
          <label className="min-w-0 flex-1 sm:w-64">
            <span className="sr-only">Choose a Rider Toolkit feature</span>
            <select className={inputClass} value={featureId || ""} onChange={event => navigate(event.target.value ? `/features/${event.target.value}` : "/features")}>
              <option value="">Browse all tools</option>
              {toolkitLinks.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className={`grid gap-4 ${featureId ? "max-w-3xl" : "xl:grid-cols-2"}`}>
        <Panel id="diagnostics" title="REDLINE Diagnostics" icon={Activity} description="Symptom guidance only; it does not inspect or communicate with your motorcycle.">
          <label className={labelClass}>Symptom</label><select className={inputClass} value={fault} onChange={event => setFault(event.target.value)}>{Object.keys(faults).map(item => <option key={item}>{item}</option>)}</select>
          <div className="mt-3 rounded-xl border border-amber-400/10 bg-amber-400/[.04] p-3"><p className="text-xs font-bold text-amber-300">{fault}</p><p className="mt-2 text-xs leading-5 text-zinc-400">{faults[fault]}</p></div>
        </Panel>

        <Panel id="engine" title="Engine Simulator" icon={CircleGauge} description="Illustrative throttle model, not real-time or manufacturer telemetry.">
          <label className={labelClass}>Throttle · {throttle}%</label><input aria-label="Throttle" className="w-full accent-red-500" type="range" min="0" max="100" value={throttle} onChange={event => setThrottle(Number(event.target.value))} />
          <div className="mt-4 grid grid-cols-3 gap-3">{[["RPM", rpm.toLocaleString()], ["Torque", `${Math.round(torque)} Nm`], ["Power", `${horsepower} hp`]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#101010] p-3"><p className="text-[9px] uppercase text-zinc-600">{label}</p><p className="mt-1 text-lg font-black text-white">{value}</p></div>)}</div>
        </Panel>

        <Panel id="health" title="Component Health Monitor" icon={Battery} description="Personal condition estimates; follow the owner’s manual for service limits.">
          <div className="space-y-3">{Object.entries(tools.health).map(([name, value]) => <label key={name} className="grid grid-cols-[92px_1fr_42px] items-center gap-3 text-[11px]"><span className="text-zinc-400">{name}</span><input aria-label={`${name} condition`} type="range" min="0" max="100" value={value} onChange={event => change("health", { ...tools.health, [name]: Number(event.target.value) })} className="accent-red-500"/><span className="text-right font-bold">{value}%</span></label>)}</div>
        </Panel>

        <Panel id="parts" title="Interactive Parts Explorer" icon={Bike} description="Select a common assembly to review its purpose and inspection checks.">
          <div className="grid grid-cols-3 gap-2">{["Engine", "Brakes", "Chassis", "Drivetrain", "Electrical", "Suspension"].map(part => <button key={part} onClick={() => setSelectedPart(part)} className={`rounded-xl border px-3 py-3 text-xs font-bold ${selectedPart === part ? "border-red-500/40 bg-red-500/10 text-red-400" : "border-white/[.06] text-zinc-400"}`}>{part}</button>)}</div>
          <div className="mt-3 rounded-xl bg-[#101010] p-4 text-xs leading-6 text-zinc-400"><b className="text-white">{selectedPart}</b><br />Review for damage, wear, leaks, looseness, and manufacturer service intervals. Confirm exact procedures in a model-specific manual.</div>
        </Panel>

        <Panel id="repairs" title="Repair Cost Estimator" icon={DollarSign} description="Uses entered parts plus 1 labor hour at $95 as the editable assumption.">
          <form className="grid gap-2 sm:grid-cols-3" onSubmit={event => { event.preventDefault(); if (!repair.name) return; add("repairs", { ...repair, parts: Number(repair.parts), hours: Number(repair.hours) }); setRepair({ name: "", parts: "", hours: "1" }); }}>
            <Field label="Repair" value={repair.name} onChange={event => setRepair({ ...repair, name: event.target.value })} required/>
            <Field label="Parts ($)" type="number" min="0" value={repair.parts} onChange={event => setRepair({ ...repair, parts: event.target.value })} required/>
            <Field label="Labor hours" type="number" min="0" step="0.5" value={repair.hours} onChange={event => setRepair({ ...repair, hours: event.target.value })}/>
            <Button className="sm:col-span-3">Add estimate</Button>
          </form>
          <div className="mt-3 flex items-end justify-between"><span className="text-xs text-zinc-500">{tools.repairs.length} estimates</span><b className="text-lg text-redline-red">{money(repairTotal)}</b></div>
        </Panel>

        <Panel id="journal" title="Ride Journal" icon={BookOpen} description="Record memorable rides and build a local mileage history.">
          <form className="grid gap-2 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); if (!ride.destination || !ride.miles) return; add("rides", { ...ride, miles: Number(ride.miles) }); setRide({ date: new Date().toISOString().slice(0, 10), miles: "", destination: "" }); notify("Ride logged."); }}>
            <Field label="Date" type="date" value={ride.date} onChange={event => setRide({ ...ride, date: event.target.value })}/>
            <Field label="Miles" type="number" min="0" value={ride.miles} onChange={event => setRide({ ...ride, miles: event.target.value })} required/>
            <Field label="Destination" className="sm:col-span-2" value={ride.destination} onChange={event => setRide({ ...ride, destination: event.target.value })} required/>
            <Button className="sm:col-span-2">Log ride</Button>
          </form>
          <p className="mt-3 text-xs text-zinc-500">{rideMiles.toLocaleString()} miles logged across {tools.rides.length} rides</p>
        </Panel>

        <Panel id="adventures" title="Adventure Planner" icon={Compass} description="Draft a ride itinerary and calculate a simple fuel budget.">
          <form className="grid gap-2 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); if (!trip.title) return; add("trips", { ...trip, days: Number(trip.days), miles: Number(trip.miles) }); setTrip({ title: "", days: "1", miles: "", stops: "" }); }}>
            <Field label="Trip title" value={trip.title} onChange={event => setTrip({ ...trip, title: event.target.value })} required/>
            <Field label="Days" type="number" min="1" value={trip.days} onChange={event => setTrip({ ...trip, days: event.target.value })}/>
            <Field label="Miles" type="number" min="0" value={trip.miles} onChange={event => setTrip({ ...trip, miles: event.target.value })}/>
            <Field label="Planned stops" value={trip.stops} onChange={event => setTrip({ ...trip, stops: event.target.value })}/>
            <Button className="sm:col-span-2">Save adventure</Button>
          </form>
        </Panel>

        <Panel id="gear" title="Rider Gear Manager" icon={Shield} description="Track replacement and inspection dates for essential equipment.">
          <form className="grid gap-2 sm:grid-cols-3" onSubmit={event => { event.preventDefault(); if (!gear.item) return; add("gear", gear); setGear({ item: "", type: "Helmet", expires: "" }); }}>
            <Field label="Item" value={gear.item} onChange={event => setGear({ ...gear, item: event.target.value })} required/>
            <label><span className={labelClass}>Type</span><select className={inputClass} value={gear.type} onChange={event => setGear({ ...gear, type: event.target.value })}>{["Helmet","Jacket","Gloves","Boots","Airbag","Other"].map(item => <option key={item}>{item}</option>)}</select></label>
            <Field label="Replacement date" type="date" value={gear.expires} onChange={event => setGear({ ...gear, expires: event.target.value })}/>
            <Button className="sm:col-span-3">Add gear</Button>
          </form>
        </Panel>

        <Panel id="track" title="Track Day Manager" icon={Timer} description="Save track sessions and manually record lap times.">
          <form className="grid gap-2 sm:grid-cols-3" onSubmit={event => { event.preventDefault(); if (!lap.track || !lap.time) return; add("laps", lap); setLap({ track: "", time: "" }); }}>
            <Field label="Track" value={lap.track} onChange={event => setLap({ ...lap, track: event.target.value })} required/>
            <Field label="Lap time" placeholder="1:52.430" value={lap.time} onChange={event => setLap({ ...lap, time: event.target.value })} required/>
            <Button className="mt-[22px]">Save lap</Button>
          </form>
          <p className="mt-3 text-xs text-zinc-500">{tools.laps.length} recorded laps</p>
        </Panel>

        <Panel id="pre-ride" title="Pre-Ride Inspection" icon={ClipboardCheck} description="A reminder checklist, not a substitute for the owner’s manual or professional inspection.">
          <div className="space-y-2">{preRideItems.map(item => <label key={item} className="flex items-center gap-2 rounded-xl border border-white/[.06] bg-[#101010] px-3 py-2.5 text-xs text-zinc-300"><input type="checkbox" checked={Boolean(tools.preRide[item])} onChange={() => toggle("preRide", item)} className="accent-red-500"/>{item}</label>)}</div>
          <p className="mt-3 text-xs text-zinc-500">{Object.values(tools.preRide).filter(Boolean).length} of {preRideItems.length} checks complete</p>
        </Panel>

        <Panel id="ownership" title="Ownership Cost Intelligence" icon={DollarSign} description="Edit annual planning estimates and review the combined total.">
          <div className="grid grid-cols-2 gap-2">{Object.entries(tools.ownership).map(([label, value]) => <Field key={label} label={`${label} ($)`} type="number" min="0" value={value} onChange={event => change("ownership", { ...tools.ownership, [label]: Number(event.target.value) })}/>)}</div>
          <p className="mt-4 text-right text-lg font-black text-redline-red">{money(ownershipTotal)} / year</p>
        </Panel>

        <Panel id="used-inspector" title="Used Motorcycle Inspector" icon={ShieldCheck} description="Buyer reminder list. Arrange an independent mechanical inspection and verify title and VIN.">
          <div className="space-y-2">{usedItems.map(item => <label key={item} className="flex items-center gap-2 rounded-xl border border-white/[.06] bg-[#101010] px-3 py-2.5 text-xs text-zinc-300"><input type="checkbox" checked={Boolean(tools.usedInspection?.[item])} onChange={() => toggle("usedInspection", item)} className="accent-red-500"/>{item}</label>)}</div>
        </Panel>

        <Panel id="intelligence" title="REDLINE Intelligence" icon={Gauge} description="A local summary of your garage, rides, and maintenance toolkit data.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Garage", data.garage.length], ["Garage value", money(garageValue)], ["Ride miles", rideMiles], ["Est. repairs", money(repairTotal)]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#101010] p-3"><p className="text-[9px] uppercase text-zinc-600">{label}</p><p className="mt-1 text-lg font-black">{value}</p></div>)}</div>
        </Panel>

        <Panel id="garage-3d" title="REDLINE 3D Garage" icon={Bike} description="A perspective preview, not a model-specific 3D scan.">
          {firstGarageBike ? <div className="overflow-hidden rounded-xl"><img src={firstGarageBike.image} alt={firstGarageBike.model} className="h-52 w-full object-cover transition duration-700 hover:scale-105"/><p className="mt-3 text-sm font-bold">{firstGarageBike.brand} {firstGarageBike.model}</p></div> : <p className="text-xs text-zinc-500">Add a motorcycle to your garage to preview it here.</p>}
        </Panel>

        <Panel id="recalls" title="Motorcycle Recall Center" icon={AlertTriangle} description="Public NHTSA search. Confirm recall status with the manufacturer and vehicle VIN.">
          <form className="grid gap-2 sm:grid-cols-3" onSubmit={lookupRecall}>
            <Field label="Make" value={recall.make} onChange={event => setRecall({ ...recall, make: event.target.value })} required/>
            <Field label="Model" value={recall.model} onChange={event => setRecall({ ...recall, model: event.target.value })} required/>
            <Field label="Year" type="number" value={recall.year} onChange={event => setRecall({ ...recall, year: event.target.value })} required/>
            <Button className="sm:col-span-3" disabled={lookupBusy}>{lookupBusy ? "Searching…" : "Search recalls"}</Button>
          </form>
          {lookupError && <p className="mt-3 text-xs text-amber-300">{lookupError}</p>}
          {recallResults && <p className="mt-3 text-xs text-zinc-400">{recallResults.length ? `${recallResults.length} public record(s) found.` : "No public records returned."}</p>}
        </Panel>

        <Panel id="vin-decoder" title="VIN Decoder" icon={FileText} description="Decodes a VIN through NHTSA’s public vehicle-information service.">
          <form onSubmit={lookupVin}><Field label="17-character VIN" value={vin} maxLength={17} onChange={event => setVin(event.target.value.toUpperCase())} required/><Button className="mt-3" disabled={lookupBusy}>{lookupBusy ? "Decoding…" : "Decode VIN"}</Button></form>
          {lookupError && <p className="mt-3 text-xs text-amber-300">{lookupError}</p>}
          {vinResults && <div className="mt-3 grid grid-cols-2 gap-2">{["Make","Model","ModelYear","Trim","EngineCylinders","DisplacementCC"].map(key => { const found = vinResults.find(item => item.Variable === key); return found?.Value ? <div key={key} className="rounded-lg bg-[#101010] p-2 text-xs"><p className="text-zinc-600">{key}</p><p className="mt-1 font-bold">{found.Value}</p></div> : null; })}</div>}
        </Panel>

        <Panel id="reputation" title="Rider Reputation" icon={Trophy} description="A transparent local contribution score, not identity verification or a public ranking.">
          <div className="flex items-center justify-between rounded-xl bg-[#101010] p-4"><div><p className="text-[10px] uppercase text-zinc-600">Local reputation</p><p className="mt-1 text-2xl font-black text-redline-red">{Math.min(100, tools.rides.length * 5 + tools.laps.length * 3 + tools.gear.length * 2 + data.posts.filter(post => post.own).length * 10)}</p></div><AwardIcon /></div>
        </Panel>

        <Panel id="timeline" title="Motorcycle Timeline" icon={CalendarDays} description="Combines your garage purchase and service history in chronological order.">
          <div className="space-y-2">{data.garage.flatMap(bike => [{ date: bike.purchaseDate, text: `Purchased ${bike.brand} ${bike.model}` }, ...(bike.services || []).map(service => ({ date: service.date, text: `${service.name} — ${bike.brand} ${bike.model}` }))]).filter(item => item.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((item, index) => <div key={`${item.date}-${index}`} className="flex gap-3 rounded-xl bg-[#101010] p-3 text-xs"><CalendarDays size={14} className="mt-0.5 text-redline-red"/><div><p className="font-bold">{item.text}</p><p className="mt-1 text-zinc-500">{item.date}</p></div></div>)}</div>
        </Panel>

        <Panel id="fuel-calculator" title="Smart Fuel Calculator" icon={Activity} description="Estimate economy, range, and fuel cost from your own measurements.">
          <div className="grid grid-cols-2 gap-2">{[["distance","Distance (mi)"],["fuel","Fuel used (gal)"],["tank","Tank size (gal)"],["price","Fuel price ($/gal)"]].map(([key,label]) => <Field key={key} label={label} type="number" min="0" step="0.1" value={fuel[key]} onChange={event => setFuel({ ...fuel, [key]: event.target.value })}/>)}</div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">{[["Economy", `${mpgEquivalent.toFixed(1)} mpg`],["Range", `${rangeMiles.toFixed(0)} mi`],["Per mile", money(fuelCost)]].map(([label,value]) => <div key={label} className="rounded-lg bg-[#101010] p-2"><p className="text-[9px] text-zinc-600">{label}</p><p className="mt-1 text-sm font-bold">{value}</p></div>)}</div>
        </Panel>

        <Panel id="gear-ratio" title="Gear Ratio Calculator" icon={Gauge} description="Theoretical speed relationship; real speed depends on gearing and tire growth.">
          <div className="grid grid-cols-3 gap-2"><Field label="Front teeth" type="number" value={ratio.front} onChange={event => setRatio({ ...ratio, front: event.target.value })}/><Field label="Rear teeth" type="number" value={ratio.rear} onChange={event => setRatio({ ...ratio, rear: event.target.value })}/><Field label="At RPM (mph)" type="number" value={ratio.speed} onChange={event => setRatio({ ...ratio, speed: event.target.value })}/></div>
          <p className="mt-3 text-sm text-zinc-400">Ratio: <b className="text-white">{(Number(ratio.rear) / Number(ratio.front)).toFixed(2)}:1</b></p>
        </Panel>

        <Panel id="tire-selector" title="Tire Selector" icon={Bike} description="Compare approximate nominal diameter. Always verify rim, load, speed, and clearance limits.">
          <div className="grid grid-cols-3 gap-2"><Field label="Width (mm)" type="number" value={tire.width} onChange={event => setTire({ ...tire, width: event.target.value })}/><Field label="Aspect (%)" type="number" value={tire.aspect} onChange={event => setTire({ ...tire, aspect: event.target.value })}/><Field label="Rim (in)" type="number" value={tire.rim} onChange={event => setTire({ ...tire, rim: event.target.value })}/></div>
          <p className="mt-3 text-sm text-zinc-400">Approximate diameter: <b className="text-white">{diameter.toFixed(1)} in</b></p>
        </Panel>

        <Panel id="suspension-setup" title="Suspension Setup" icon={Wrench} description="Save a rider-created baseline only; use the manufacturer setup procedure for adjustments.">
          <div className="grid grid-cols-2 gap-2"><Field label="Motorcycle" value={suspensionDraft.bike} onChange={event => setSuspensionDraft({ ...suspensionDraft, bike: event.target.value })}/><Field label="Preload" value={suspensionDraft.preload} onChange={event => setSuspensionDraft({ ...suspensionDraft, preload: event.target.value })}/><Field label="Rebound" value={suspensionDraft.rebound} onChange={event => setSuspensionDraft({ ...suspensionDraft, rebound: event.target.value })}/><Field label="Compression" value={suspensionDraft.compression} onChange={event => setSuspensionDraft({ ...suspensionDraft, compression: event.target.value })}/></div>
          <Button className="mt-3" onClick={() => { if (!suspensionDraft.bike) return; add("suspension", suspensionDraft); setSuspensionDraft({ bike: "", preload: "", rebound: "", compression: "" }); notify("Suspension setup saved."); }}>Save setup</Button>
        </Panel>

        <Panel id="quiz-arena" title="Motorcycle Quiz Arena" icon={Sparkles} description="A short local knowledge quiz with a browser-persisted session score.">
          <p className="text-xs font-bold text-white">{quiz[quizIndex][0]}</p>
          <div className="mt-3 grid gap-2">{quiz[quizIndex][1].map(answer => <button key={answer} onClick={() => setQuizAnswer(answer)} className={`rounded-xl border px-3 py-2.5 text-left text-xs ${quizAnswer === answer ? "border-red-500/40 bg-red-500/10 text-red-300" : "border-white/[.06] text-zinc-400"}`}>{answer}</button>)}</div>
          <div className="mt-3 flex items-center justify-between"><Button onClick={submitQuiz}>Submit answer</Button><span className="text-xs text-zinc-500">Score: {quizScore}</span></div>
        </Panel>
      </div>
    </div>
  );
}

function AwardIcon() {
  return <Trophy size={32} className="text-redline-red" />;
}
