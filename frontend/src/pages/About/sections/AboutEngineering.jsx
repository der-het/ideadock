import { useRef, useState } from "react";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";

import {
  Monitor,
  Server,
  ShieldCheck,
  Database,
  MessageSquare,
  Layers3,
  ArrowUpRight,
  Check,
  Cpu,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import { ENGINEERING_LAYERS } from "./engineeringData";

const LAYER_ICONS = {
  interface: Monitor,
  services: Server,
  authentication: ShieldCheck,
  data: Database,
  communication: MessageSquare,
  workspace: Layers3,
};

function ArchitectureConnections() {
  return (
    <svg
      className="id-architecture-connections"
      viewBox="0 0 600 600"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="id-architecture-line-gradient"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.2" />

          <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.9" />

          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {[180, 240, 300, 360, 420].map((x) => (
        <line
          key={x}
          x1={x}
          y1="55"
          x2={x}
          y2="545"
          stroke="url(#id-architecture-line-gradient)"
          strokeWidth="1.2"
          strokeDasharray="5 9"
        />
      ))}

      {[110, 185, 260, 335, 410, 485].map((y) => (
        <circle key={y} cx="300" cy={y} r="4" fill="#bfdbfe" />
      ))}
    </svg>
  );
}

function ArchitecturePlate({
  layer,
  index,
  active,
  selected,
  reducedMotion,
  onSelect,
  onHover,
  onLeave,
}) {
  const Icon = LAYER_ICONS[layer.icon] ?? Cpu;

  return (
    <motion.button
      type="button"
      className={["id-architecture-plate", active ? "is-active" : ""]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--plate-color": layer.color,
        "--plate-index": index,
      }}
      animate={{
        x: reducedMotion ? 0 : active ? 16 : 0,

        scale: reducedMotion ? 1 : active ? 1.035 : 1,
      }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 25,
      }}
      aria-label={`Explore ${layer.title}`}
      aria-pressed={selected}
      onClick={() => onSelect(layer.id)}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
    >
      <div className="id-architecture-plate-grid" aria-hidden="true" />

      <div className="id-architecture-plate-icon">
        <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
      </div>

      <div className="id-architecture-plate-label">
        <span>LAYER / {layer.number}</span>

        <strong>{layer.shortTitle}</strong>
      </div>

      <div className="id-architecture-plate-circuits" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <ArrowUpRight size={18} aria-hidden="true" />
    </motion.button>
  );
}

function ArchitectureArtwork({
  activeId,
  selectedId,
  onSelect,
  onHover,
  onLeave,
}) {
  const rootRef = useRef(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const rotateX = useSpring(rawX, {
    stiffness: 110,
    damping: 25,
  });

  const rotateY = useSpring(rawY, {
    stiffness: 110,
    damping: 25,
  });

  function handlePointerMove(event) {
    if (!allowPointerEffects || event.pointerType !== "mouse") {
      return;
    }

    const bounds = rootRef.current?.getBoundingClientRect();

    if (!bounds) {
      return;
    }

    const x = (event.clientX - bounds.left) / bounds.width - 0.5;

    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    rawX.set(-y * 12);
    rawY.set(x * 12);
  }

  function resetPointer() {
    rawX.set(0);
    rawY.set(0);
    onLeave();
  }

  return (
    <div
      ref={rootRef}
      className="id-architecture-artwork"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <div className="id-architecture-background-grid" aria-hidden="true" />

      <div className="id-architecture-topline">
        <span>IDEADOCK / SYSTEM OVERVIEW</span>

        <span>CONCEPTUAL MODEL</span>
      </div>

      <div className="id-architecture-halo" aria-hidden="true" />

      <motion.div
        className="id-architecture-spatial"
        style={{
          rotateX: reducedMotion ? 0 : rotateX,

          rotateY: reducedMotion ? 0 : rotateY,
        }}
      >
        <ArchitectureConnections />

        <div className="id-architecture-stack">
          {ENGINEERING_LAYERS.map((layer, index) => (
            <ArchitecturePlate
              key={layer.id}
              layer={layer}
              index={index}
              active={activeId === layer.id}
              selected={selectedId === layer.id}
              reducedMotion={reducedMotion}
              onSelect={onSelect}
              onHover={(event) => {
                if (allowPointerEffects && event.pointerType === "mouse") {
                  onHover(layer.id);
                }
              }}
              onLeave={onLeave}
            />
          ))}
        </div>
      </motion.div>

      <FloatingLayer
        className="id-architecture-floating-label"
        amplitude={6}
        horizontal={3}
        rotation={1}
        duration={6}
      >
        <LivingGlass
          dark
          radius={14}
          blur={16}
          className="id-architecture-floating-glass"
        >
          <Cpu size={23} strokeWidth={1.5} aria-hidden="true" />

          <div>
            <strong>Connected architecture</strong>

            <span>06 conceptual layers</span>
          </div>
        </LivingGlass>
      </FloatingLayer>

      <div className="id-architecture-bottomline">
        <span>INTERFACE TO INFRASTRUCTURE</span>

        <span>SELECT A LAYER TO EXPLORE</span>
      </div>
    </div>
  );
}

function ArchitectureDetails({ layer, reducedMotion }) {
  const Icon = LAYER_ICONS[layer.icon] ?? Cpu;

  return (
    <LivingGlass
      dark
      radius={24}
      blur={18}
      className="id-architecture-details-glass"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={layer.id}
          className="id-architecture-details"
          initial={{
            opacity: 0,
            y: reducedMotion ? 0 : 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: reducedMotion ? 0 : -10,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.25,
          }}
        >
          <div className="id-architecture-detail-topline">
            <span>SYSTEM LAYER / {layer.number}</span>

            <div>
              <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>

          <h3>{layer.title}</h3>

          <div className="id-architecture-technology-label">
            {layer.technology}
          </div>

          <p>{layer.description}</p>

          <div className="id-architecture-responsibilities">
            <span>RESPONSIBILITIES</span>

            {layer.responsibilities.map((responsibility) => (
              <div key={responsibility}>
                <Check size={17} aria-hidden="true" />

                <span>{responsibility}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </LivingGlass>
  );
}

export default function AboutEngineering() {
  const [selectedId, setSelectedId] = useState(ENGINEERING_LAYERS[0].id);

  const [hoveredId, setHoveredId] = useState(null);

  const { reducedMotion } = useMotionPreferences();

  const activeId = hoveredId ?? selectedId;

  const activeLayer =
    ENGINEERING_LAYERS.find((layer) => layer.id === activeId) ??
    ENGINEERING_LAYERS[0];

  function selectLayer(id) {
    setSelectedId(id);
    setHoveredId(null);
  }

  return (
    <section
      id="ideadock-about-engineering"
      className="id-engineering-section id-architecture-section"
      aria-labelledby="id-architecture-title"
    >
      <AmbientField dark density={18} color="#93c5fd" opacity={0.13} />

      <div className="id-engineering-container">
        <ScrollReveal effect="fade">
          <div className="id-engineering-topline">
            <span>IDEADOCK / ENGINEERING</span>

            <span>ABOUT US / 09</span>
          </div>
        </ScrollReveal>

        <header className="id-engineering-header">
          <div>
            <div className="id-engineering-eyebrow">
              <span />
              BENEATH THE INTERFACE
            </div>

            <div id="id-architecture-title">
              <KineticHeading
                as="h2"
                lines={[
                  "BUILT IN",
                  {
                    text: "LAYERS.",
                    outline: true,
                  },
                ]}
                split="chars"
              />
            </div>
          </div>

          <ScrollReveal effect="slide" distance={25}>
            <p>
              Different application systems work together to support a connected
              experience, from the interface to persistent application data.
            </p>
          </ScrollReveal>
        </header>

        <div className="id-architecture-layout">
          <ScrollReveal effect="mask" direction="up" duration={1.1}>
            <ArchitectureArtwork
              activeId={activeId}
              selectedId={selectedId}
              onSelect={selectLayer}
              onHover={setHoveredId}
              onLeave={() => {
                setHoveredId(null);
              }}
            />
          </ScrollReveal>

          <div className="id-architecture-information">
            <ArchitectureDetails
              layer={activeLayer}
              reducedMotion={reducedMotion}
            />

            <p className="id-architecture-disclaimer">
              This conceptual illustration groups application responsibilities.
              It does not represent a literal network topology or deployment
              diagram.
            </p>
          </div>
        </div>

        <div
          className="id-engineering-sr-only"
          aria-live="polite"
          aria-atomic="true"
        >
          Selected architecture layer:{" "}
          {ENGINEERING_LAYERS.find((layer) => layer.id === selectedId)?.title}
        </div>

        <ScrollReveal effect="fade">
          <div className="id-architecture-footer">
            <span>CONNECTED RESPONSIBILITIES</span>

            <span>ONE APPLICATION EXPERIENCE</span>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
