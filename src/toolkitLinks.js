export const toolkitLinks = [
  ["diagnostics", "Diagnostics"],
  ["engine", "Engine simulator"],
  ["health", "Component health"],
  ["parts", "Parts explorer"],
  ["repairs", "Repair estimator"],
  ["journal", "Ride journal"],
  ["adventures", "Adventure planner"],
  ["gear", "Gear manager"],
  ["track", "Track days"],
  ["pre-ride", "Pre-ride check"],
  ["ownership", "Ownership costs"],
  ["used-inspector", "Used bike inspector"],
  ["intelligence", "REDLINE Intelligence"],
  ["garage-3d", "3D garage"],
  ["recalls", "Recall center"],
  ["vin-decoder", "VIN decoder"],
  ["reputation", "Rider reputation"],
  ["timeline", "Motorcycle timeline"],
  ["fuel-calculator", "Fuel calculator"],
  ["gear-ratio", "Gear ratio calculator"],
  ["tire-selector", "Tire selector"],
  ["suspension-setup", "Suspension setup"],
  ["quiz-arena", "Quiz arena"],
];

const categories = [
  ["Ride & Maintenance", ["diagnostics", "engine", "health", "parts", "repairs", "journal", "adventures", "gear", "track", "pre-ride", "ownership", "used-inspector", "recalls", "vin-decoder", "fuel-calculator", "gear-ratio", "tire-selector", "suspension-setup"]],
  ["Garage & Analytics", ["intelligence", "garage-3d", "reputation", "timeline", "quiz-arena"]],
];

const linksById = new Map(toolkitLinks.map(link => [link[0], link]));
export const toolkitGroups = categories.map(([title, ids]) => [title, ids.map(id => linksById.get(id))]);
