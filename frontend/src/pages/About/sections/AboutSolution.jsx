import { useState } from "react";

import { Link } from "react-router-dom";

import { AnimatePresence, motion } from "motion/react";

import {
  Search,
  ShieldCheck,
  Users,
  Layers3,
  MessagesSquare,
  ListChecks,
  ArrowUpRight,
  ArrowRight,
  Network,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import ScrollTransform from "../../../components/animations/scroll/ScrollTransform";

import CurtainReveal from "../../../components/animations/transitions/CurtainReveal";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const SYSTEMS = [
  {
    id: "discovery",
    number: "01",
    icon: Search,
    title: "Discovery",
    subtitle: "Find opportunities",
    description:
      "Explore available job opportunities and identify roles that match your interests and skills.",
    position: {
      x: 19,
      y: 23,
    },
  },
  {
    id: "verification",
    number: "02",
    icon: ShieldCheck,
    title: "Verification",
    subtitle: "Structured participation",
    description:
      "Company registration and administrative review provide a structured process before companies participate in recruitment.",
    position: {
      x: 81,
      y: 23,
    },
  },
  {
    id: "recruitment",
    number: "03",
    icon: Users,
    title: "Recruitment",
    subtitle: "Connect with people",
    description:
      "Companies manage applications and identify individuals who can contribute to their teams.",
    position: {
      x: 13,
      y: 50,
    },
  },
  {
    id: "workspace",
    number: "04",
    icon: Layers3,
    title: "Workspaces",
    subtitle: "Build together",
    description:
      "Approved workspaces bring eligible team members together in a shared collaboration environment.",
    position: {
      x: 87,
      y: 50,
    },
  },
  {
    id: "communication",
    number: "05",
    icon: MessagesSquare,
    title: "Communication",
    subtitle: "Stay connected",
    description:
      "Workspace discussions help team members coordinate their work and maintain shared understanding.",
    position: {
      x: 19,
      y: 77,
    },
  },
  {
    id: "tasks",
    number: "06",
    icon: ListChecks,
    title: "Task management",
    subtitle: "Organize progress",
    description:
      "Task assignments, deadlines, priorities and progress statuses help teams coordinate responsibilities.",
    position: {
      x: 81,
      y: 77,
    },
  },
];

function ConnectionArtwork({ activeId, reducedMotion }) {
  return (
    <div className="id-about-solution-artwork" aria-hidden="true">
      <div className="id-about-network-grid" />

      <div className="id-about-network-orbit id-about-network-orbit-one" />

      <div className="id-about-network-orbit id-about-network-orbit-two" />

      <div className="id-about-network-orbit id-about-network-orbit-three" />

      <svg
        className="id-about-network-lines"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {SYSTEMS.map((item) => {
          const active = item.id === activeId;

          const path = `M 50 50 Q ${item.position.x} 50 ${item.position.x} ${
            item.position.y
          }`;

          return (
            <g key={item.id}>
              <path
                d={path}
                fill="none"
                stroke="#bfdbfe"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />

              <motion.path
                d={path}
                fill="none"
                stroke={active ? "#004ac6" : "#60a5fa"}
                strokeWidth={active ? 2.5 : 1.5}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                initial={reducedMotion ? false : { pathLength: 0 }}
                whileInView={{
                  pathLength: 1,
                }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                animate={{
                  opacity: active ? 1 : 0.35,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 1.3,
                }}
              />
            </g>
          );
        })}
      </svg>

      <div className="id-about-network-center">
        <FloatingLayer amplitude={7} horizontal={0} rotation={2} duration={7}>
          <LivingGlass className="id-about-network-core" blur={20} radius={30}>
            <Network size={48} strokeWidth={1.4} />

            <strong>IDEADOCK</strong>

            <span>CONNECTED SYSTEM</span>
          </LivingGlass>
        </FloatingLayer>
      </div>

      {SYSTEMS.map((item, index) => {
        const Icon = item.icon;

        const active = item.id === activeId;

        return (
          <div
            key={item.id}
            className="id-about-network-node-position"
            style={{
              left: `${item.position.x}%`,
              top: `${item.position.y}%`,
            }}
          >
            <FloatingLayer
              amplitude={4}
              horizontal={2}
              rotation={2}
              duration={5 + index * 0.5}
              delay={index * 0.35}
            >
              <motion.div
                className={["id-about-network-node", active ? "is-active" : ""]
                  .filter(Boolean)
                  .join(" ")}
                animate={{
                  scale: reducedMotion ? 1 : active ? 1.12 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 24,
                }}
              >
                <Icon size={27} strokeWidth={1.5} />

                <span>{item.title}</span>
              </motion.div>
            </FloatingLayer>
          </div>
        );
      })}

      <div className="id-about-network-label">
        <span>FIG. 05 / CONNECTED ARCHITECTURE</span>

        <span>CONCEPTUAL SYSTEM MAP</span>
      </div>
    </div>
  );
}

function SystemOption({
  item,
  selected,
  active,
  onSelect,
  onHover,
  allowPointerEffects,
}) {
  const Icon = item.icon;

  return (
    <SpotlightCard
      className={["id-about-system-option", active ? "is-active" : ""]
        .filter(Boolean)
        .join(" ")}
      radius={220}
      color="rgba(37, 99, 235, 0.14)"
    >
      <button
        type="button"
        className="id-about-system-button"
        aria-pressed={selected}
        aria-controls="id-about-system-detail"
        onClick={() => onSelect(item.id)}
        onPointerEnter={(event) => {
          if (allowPointerEffects && event.pointerType === "mouse") {
            onHover(item.id);
          }
        }}
        onPointerLeave={() => {
          onHover(null);
        }}
      >
        <span className="id-about-system-icon" aria-hidden="true">
          <Icon size={25} strokeWidth={1.5} />
        </span>

        <span className="id-about-system-text">
          <small>{item.subtitle}</small>

          <strong>{item.title}</strong>
        </span>

        <ArrowUpRight
          size={17}
          className="id-about-system-arrow"
          aria-hidden="true"
        />
      </button>
    </SpotlightCard>
  );
}

export default function AboutSolution({ jobsHref = "/jobs" }) {
  const [selected, setSelected] = useState(SYSTEMS[0].id);

  const [hovered, setHovered] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeId = hovered ?? selected;

  const selectedSystem =
    SYSTEMS.find((item) => item.id === selected) ?? SYSTEMS[0];

  const SelectedIcon = selectedSystem.icon;

  function selectSystem(id) {
    setSelected(id);
    setHovered(null);
  }

  return (
    <section
      id="ideadock-about-solution"
      className="id-about-solution"
      aria-labelledby="id-about-solution-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setHovered(null);
        }
      }}
    >
      <AmbientField density={18} opacity={0.16} color="#93c5fd" />

      <div className="id-about-narrative-content">
        <div className="id-about-narrative-topline">
          <span>IDEADOCK / OUR APPROACH</span>

          <span>ABOUT US / 05</span>
        </div>

        <header className="id-about-solution-heading">
          <span className="id-about-narrative-eyebrow">
            A MORE CONNECTED APPROACH
          </span>

          <div id="id-about-solution-title">
            <KineticHeading
              as="h2"
              lines={[
                "EVERYTHING",
                {
                  text: "CONNECTED.",
                  outline: true,
                },
              ]}
              split="chars"
              lineDelay={0.14}
            />
          </div>

          <ScrollReveal effect="slide" distance={30}>
            <p>
              One platform connecting the discovery of opportunities with
              recruitment, team formation and organized collaboration.
            </p>
          </ScrollReveal>
        </header>

        <CurtainReveal direction="split" color="#2563eb" duration={1.3}>
          <ScrollTransform
            from={{
              scale: 0.97,
              opacity: 0.7,
            }}
            to={{
              scale: 1,
              opacity: 1,
            }}
            offset={["start end", "start center"]}
          >
            <ConnectionArtwork
              activeId={activeId}
              reducedMotion={reducedMotion}
            />
          </ScrollTransform>
        </CurtainReveal>

        <div className="id-about-solution-layout">
          <div
            className="id-about-system-list"
            role="group"
            aria-label="Explore connected features"
          >
            {SYSTEMS.map((item, index) => (
              <ScrollReveal
                key={item.id}
                effect="slide"
                distance={25}
                delay={index * 0.055}
              >
                <SystemOption
                  item={item}
                  selected={selected === item.id}
                  active={activeId === item.id}
                  onSelect={selectSystem}
                  onHover={setHovered}
                  allowPointerEffects={allowPointerEffects}
                />
              </ScrollReveal>
            ))}
          </div>

          <div
            id="id-about-system-detail"
            className="id-about-system-detail"
            aria-live="polite"
            aria-atomic="true"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedSystem.id}
                className="id-about-system-detail-content"
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 15,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.24,
                }}
              >
                <div className="id-about-system-detail-top">
                  <span>CONNECTED FEATURE</span>

                  <span>{selectedSystem.number} / 06</span>
                </div>

                <div className="id-about-system-detail-icon" aria-hidden="true">
                  <SelectedIcon size={46} strokeWidth={1.4} />
                </div>

                <h3>{selectedSystem.title}.</h3>

                <p>{selectedSystem.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ScrollReveal effect="mask" direction="up">
          <div className="id-about-solution-statement">
            <div>
              <span>FROM DISCOVERY TO CONTRIBUTION</span>

              <h3>Built for the journey, not just the introduction.</h3>
            </div>

            <Magnetic strength={0.22} maxDistance={16}>
              <Link to={jobsHref} className="id-about-solution-link">
                Explore opportunities
                <ArrowRight size={20} />
              </Link>
            </Magnetic>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
