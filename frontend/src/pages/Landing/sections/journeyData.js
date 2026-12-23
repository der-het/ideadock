import {
  Search,
  FileCheck2,
  Users,
  Layers3,
  MessageSquare,
  ClipboardList,
} from "lucide-react";

export const JOURNEY_STAGES = [
  {
    id: "discover",
    number: "01",
    title: "Discover.",
    subtitle: "Every journey starts somewhere.",
    description:
      "Explore published opportunities and find roles that align with your interests and abilities.",
    icon: Search,
    color: "#2563eb",
    keywords: ["Opportunities", "Discovery", "Direction"],
  },
  {
    id: "apply",
    number: "02",
    title: "Take action.",
    subtitle: "Potential becomes possibility.",
    description:
      "Submit applications and participate in company recruitment workflows.",
    icon: FileCheck2,
    color: "#004ac6",
    keywords: ["Applications", "Recruitment", "Progress"],
  },
  {
    id: "connect",
    number: "03",
    title: "Connect.",
    subtitle: "Find a shared direction.",
    description:
      "Accepted applicants can become part of approved company workspaces.",
    icon: Users,
    color: "#1d4ed8",
    keywords: ["People", "Teams", "Membership"],
  },
  {
    id: "collaborate",
    number: "04",
    title: "Build together.",
    subtitle: "Individual skills. Collective progress.",
    description:
      "Communicate, organize responsibilities and contribute through shared workspace tools.",
    icon: Layers3,
    color: "#2563eb",
    keywords: ["Collaboration", "Communication", "Responsibilities"],
  },
];

export const JOURNEY_GALLERY = [
  {
    number: "01",
    title: "Discover direction.",
    description: "Explore opportunities through organized job discovery.",
    icon: Search,
    theme: "ice",
    words: ["EXPLORE", "DISCOVER"],
  },
  {
    number: "02",
    title: "Make connections.",
    description: "Bring applicants and companies together through recruitment.",
    icon: Users,
    theme: "blue",
    words: ["PEOPLE", "CONNECT"],
  },
  {
    number: "03",
    title: "Share a space.",
    description: "Organize collaboration inside approved workspaces.",
    icon: Layers3,
    theme: "glass",
    words: ["SHARED", "SPACE"],
  },
  {
    number: "04",
    title: "Stay connected.",
    description: "Keep team conversations close to the work.",
    icon: MessageSquare,
    theme: "ice",
    words: ["TALK", "TOGETHER"],
  },
  {
    number: "05",
    title: "Make progress.",
    description: "Coordinate tasks, responsibilities and review workflows.",
    icon: ClipboardList,
    theme: "blue",
    words: ["BUILD", "PROGRESS"],
  },
];
