export const PHILOSOPHY_PRINCIPLES = [
  {
    id: "people",
    number: "01",
    title: "People first.",
    keyword: "PEOPLE",
    icon: "people",
    description:
      "Technology should help people find opportunities, establish connections and work together.",
    statement: "The platform begins with people, not complexity.",
    color: "#2563eb",
  },
  {
    id: "clarity",
    number: "02",
    title: "Clarity over complexity.",
    keyword: "CLARITY",
    icon: "clarity",
    description:
      "Important actions should be understandable, from discovering an opportunity to managing responsibilities.",
    statement: "Make the important things easier to understand.",
    color: "#004ac6",
  },
  {
    id: "trust",
    number: "03",
    title: "Trust through structure.",
    keyword: "TRUST",
    icon: "trust",
    description:
      "Company verification, defined permissions and structured workflows support accountable participation.",
    statement: "Build confidence through meaningful boundaries.",
    color: "#3b82f6",
  },
  {
    id: "connection",
    number: "04",
    title: "Connection creates progress.",
    keyword: "CONNECTION",
    icon: "connection",
    description:
      "Recruitment, communication, workspaces and responsibilities belong within a connected experience.",
    statement: "Individual contributions become collective progress.",
    color: "#60a5fa",
  },
];

export const ENGINEERING_LAYERS = [
  {
    id: "interface",
    number: "01",
    title: "Interface layer",
    shortTitle: "Interface",
    icon: "interface",
    technology: "React / JavaScript / CSS",
    description:
      "The user-facing application presents opportunities, applications, profiles, workspaces and administrative workflows.",
    responsibilities: [
      "Responsive application interfaces",
      "Client-side navigation",
      "Interactive user experiences",
    ],
    color: "#60a5fa",
  },
  {
    id: "services",
    number: "02",
    title: "Application services",
    shortTitle: "Services",
    icon: "services",
    technology: "Node.js / Express / REST",
    description:
      "Application services process requests and coordinate the platform's business rules.",
    responsibilities: [
      "API request handling",
      "Recruitment workflows",
      "Workspace operations",
    ],
    color: "#2563eb",
  },
  {
    id: "authentication",
    number: "03",
    title: "Authentication and access",
    shortTitle: "Access",
    icon: "authentication",
    technology: "JWT / bcrypt / Middleware",
    description:
      "Authentication and authorization help establish user identity and restrict actions according to application roles.",
    responsibilities: [
      "User authentication",
      "Role-based authorization",
      "Protected application operations",
    ],
    color: "#004ac6",
  },
  {
    id: "data",
    number: "04",
    title: "Data architecture",
    shortTitle: "Data",
    icon: "data",
    technology: "MongoDB / Mongoose",
    description:
      "Persistent application data connects users, companies, opportunities, applications and collaborative workspaces.",
    responsibilities: [
      "Application data persistence",
      "Document relationships",
      "Data validation",
    ],
    color: "#93c5fd",
  },
  {
    id: "communication",
    number: "05",
    title: "Real-time communication",
    shortTitle: "Communication",
    icon: "communication",
    technology: "Socket.IO",
    description:
      "Real-time communication supports conversations between authorized workspace participants.",
    responsibilities: [
      "Workspace conversations",
      "Real-time message delivery",
      "Authorized private communication",
    ],
    color: "#38bdf8",
  },
  {
    id: "workspace",
    number: "06",
    title: "Workspace system",
    shortTitle: "Workspace",
    icon: "workspace",
    technology: "Application services / Data models",
    description:
      "The workspace system brings approved teams, membership, responsibilities and task workflows together.",
    responsibilities: [
      "Workspace membership",
      "Team roles and permissions",
      "Task assignment and review",
    ],
    color: "#1d4ed8",
  },
];

export const TECHNOLOGY_GROUPS = [
  {
    id: "frontend",
    number: "01",
    title: "Frontend",
    icon: "interface",
    description: "The visible and interactive application experience.",
    technologies: ["React", "JavaScript", "HTML", "CSS", "Vite"],
  },
  {
    id: "backend",
    number: "02",
    title: "Backend",
    icon: "services",
    description:
      "Application logic, request processing and platform operations.",
    technologies: ["Node.js", "Express", "REST APIs", "Socket.IO"],
  },
  {
    id: "database",
    number: "03",
    title: "Data and access",
    icon: "data",
    description:
      "Persistent information, authentication and access management.",
    technologies: ["MongoDB", "Mongoose", "JWT", "bcrypt"],
  },
  {
    id: "experience",
    number: "04",
    title: "Experience engineering",
    icon: "experience",
    description:
      "Motion, spatial interfaces and interactive visual experiences.",
    technologies: [
      "Motion",
      "GSAP",
      "Three.js",
      "React Three Fiber",
      "Drei",
      "Rapier",
    ],
  },
  {
    id: "development",
    number: "05",
    title: "Development workflow",
    icon: "development",
    description:
      "Tools supporting implementation and collaborative development.",
    technologies: ["Git", "GitHub", "npm"],
  },
];
