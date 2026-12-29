import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

export default function PerformanceChart({ data }) {
  return <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data}>
      <defs>
        <linearGradient id="performanceFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E32636" stopOpacity={0.45}/>
          <stop offset="95%" stopColor="#E32636" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid vertical={false} stroke="#292a30" strokeDasharray="3 5"/>
      <XAxis dataKey="name" tick={{ fill: "#85858d", fontSize: 10, fontFamily: "ui-monospace, monospace" }} axisLine={false} tickLine={false} tickMargin={12}/>
      <YAxis domain={[0, 100]} width={30} tick={{ fill: "#707079", fontSize: 9, fontFamily: "ui-monospace, monospace" }} axisLine={false} tickLine={false} tickMargin={8}/>
      <Tooltip cursor={{ stroke: "rgba(255,255,255,.16)", strokeDasharray: "4 4" }} contentStyle={{ background: "rgba(16,17,21,.96)", border: "1px solid rgba(255,255,255,.12)", borderRadius: 12, boxShadow: "0 16px 38px rgba(0,0,0,.4)", fontSize: 11 }} labelStyle={{ color: "#b8b8c0", marginBottom: 4 }} itemStyle={{ color: "#ff6471", fontWeight: 700 }} formatter={value => [`${Math.round(value)} / 100`, "Index"]}/>
      <Area type="monotone" dataKey="value" stroke="#f22b3d" strokeWidth={2.5} activeDot={{ r: 5, fill: "#f22b3d", stroke: "#fff", strokeWidth: 2 }} fill="url(#performanceFill)"/>
    </AreaChart>
  </ResponsiveContainer>;
}
