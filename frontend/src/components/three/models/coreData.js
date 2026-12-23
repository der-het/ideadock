export const CORE_MODULES = [
  {
    id: "interface",
    number: "01",
    title: "Interface shell",
    feature: "User experience",
    description:
      "A unified interface connecting opportunities, recruitment and collaboration.",
    position: [0, 1.38, 0],
    explodedPosition: [0, 3.45, 0],
    color: "#93c5fd",
  },

  {
    id: "discovery",
    number: "02",
    title: "Discovery lens",
    feature: "Job discovery",
    description:
      "Discover available opportunities and explore companies and roles.",
    position: [0, 1.02, 0],
    explodedPosition: [0, 2.6, 0],
    color: "#60a5fa",
  },

  {
    id: "recruitment",
    number: "03",
    title: "Recruitment processor",
    feature: "Applications",
    description:
      "Connect individual applicants with company recruitment workflows.",
    position: [0, 0.65, 0],
    explodedPosition: [0, 1.75, 0],
    color: "#2563eb",
  },

  {
    id: "verification",
    number: "04",
    title: "Verification shield",
    feature: "Verified companies",
    description:
      "Company verification and administrative approval support trusted participation.",
    position: [0, 0.32, 0],
    explodedPosition: [0, 0.9, 0],
    color: "#bfdbfe",
  },

  {
    id: "network",
    number: "05",
    title: "Connection network",
    feature: "People and teams",
    description:
      "Bring accepted applicants and company owners together in structured teams.",
    position: [0, 0, 0],
    explodedPosition: [0, 0, 0],
    color: "#60a5fa",
  },

  {
    id: "energy",
    number: "06",
    title: "Energy core",
    feature: "Collaboration",
    description:
      "The central connection between people, shared goals and collective progress.",
    position: [0, -0.35, 0],
    explodedPosition: [0, -0.9, 0],
    color: "#93c5fd",
  },

  {
    id: "communication",
    number: "07",
    title: "Communication circuitry",
    feature: "Real-time messaging",
    description:
      "Workspace team conversations and permitted private communication.",
    position: [0, -0.72, 0],
    explodedPosition: [0, -1.75, 0],
    color: "#2563eb",
  },

  {
    id: "tasks",
    number: "08",
    title: "Modular task engine",
    feature: "Task management",
    description:
      "Assign responsibilities, manage deadlines and review task progress.",
    position: [0, -1.08, 0],
    explodedPosition: [0, -2.6, 0],
    color: "#004ac6",
  },

  {
    id: "workspace",
    number: "09",
    title: "Structural chassis",
    feature: "Workspaces",
    description:
      "A shared environment supporting team membership, tasks and communication.",
    position: [0, -1.45, 0],
    explodedPosition: [0, -3.45, 0],
    color: "#94a3b8",
  },
];

export const CORE_COLORS = {
  silver: "#b8c5d6",
  white: "#f4f7fc",
  blue: "#2563eb",
  deepBlue: "#004ac6",
  ice: "#93c5fd",
  midnight: "#101d35",
};

export function getCoreModule(id) {
  return CORE_MODULES.find((module) => module.id === id) || null;
}
