const portraitAssets = import.meta.glob(
  [
    "../../../assets/team/*.png",
    "../../../assets/team/*.jpg",
    "../../../assets/team/*.jpeg",
    "../../../assets/team/*.webp",
  ],
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);

function resolvePortrait(name) {
  const supportedExtensions = ["png", "jpg", "jpeg", "webp"];

  for (const extension of supportedExtensions) {
    const filename = `${name}.${extension}`.toLowerCase();

    const match = Object.entries(portraitAssets).find(([path]) => {
      return path.split("/").pop().toLowerCase() === filename;
    });

    if (match) {
      return match[1];
    }
  }

  return null;
}

export const TEAM_MEMBERS = [
  {
    id: "swet",
    number: "01",

    name: "Gabani Swet",

    initials: "GS",

    role: "Full-stack Development",

    shortRole: "Full-stack",

    portrait: resolvePortrait("swet"),

    accent: "#2563eb",

    position: "50% 35%",

    headline: "Connecting the pieces.",

    description:
      "Working across the application interface and underlying services to bring the different parts of IDEADOCK together.",

    focus: [
      "Application architecture",
      "Frontend and backend integration",
      "Data and application workflows",
    ],

    icon: "code",
  },

  {
    id: "rushank",
    number: "02",

    name: "Bhadani Rushank",

    initials: "BR",

    role: "Frontend Development",

    shortRole: "Frontend",

    portrait: resolvePortrait("rushank"),

    accent: "#004ac6",

    position: "50% 35%",

    headline: "Making ideas accessible.",

    description:
      "Focusing on the user-facing experience, interface implementation and the presentation of application functionality.",

    focus: ["User interfaces", "Responsive layouts", "Frontend interactions"],

    icon: "interface",
  },

  {
    id: "krishna",
    number: "03",

    name: "Gadhiya Krishna",

    initials: "GK",

    role: "Quality Assurance",

    shortRole: "Quality assurance",

    portrait: resolvePortrait("krishna"),

    accent: "#60a5fa",

    position: "50% 35%",

    headline: "Making every detail count.",

    description:
      "Focusing on application quality through testing, identifying issues and evaluating the behavior of important user workflows.",

    focus: [
      "Application testing",
      "Workflow verification",
      "Issue identification",
    ],

    icon: "quality",
  },
];

export function getTeamMember(id) {
  return TEAM_MEMBERS.find((member) => member.id === id) ?? null;
}

