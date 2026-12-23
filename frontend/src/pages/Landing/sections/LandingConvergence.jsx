import { useRef, useState } from "react";

import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
} from "motion/react";

import {
  BriefcaseBusiness,
  FileCheck2,
  ShieldCheck,
  Users,
  Layers3,
  MessageSquare,
  ClipboardList,
  Network,
} from "lucide-react";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const SYSTEM_NODES = [
  {
    id: "opportunities",
    title: "Opportunities",
    icon: BriefcaseBusiness,
    description:
      "Discover published jobs and explore new professional directions.",
  },
  {
    id: "applications",
    title: "Applications",
    icon: FileCheck2,
    description:
      "Connect individuals and companies through organized recruitment.",
  },
  {
    id: "verification",
    title: "Verification",
    icon: ShieldCheck,
    description:
      "Company approval supports controlled access to recruitment features.",
  },
  {
    id: "people",
    title: "People",
    icon: Users,
    description:
      "Bring accepted applicants together through shared participation.",
  },
  {
    id: "workspaces",
    title: "Workspaces",
    icon: Layers3,
    description:
      "Create approved environments for organized team collaboration.",
  },
  {
    id: "communication",
    title: "Communication",
    icon: MessageSquare,
    description: "Keep team conversations connected to shared work.",
  },
  {
    id: "responsibilities",
    title: "Responsibilities",
    icon: ClipboardList,
    description: "Coordinate tasks, assignments, reviews and progress.",
  },
];

function getNodePosition(index) {
  const angle = (index / SYSTEM_NODES.length) * Math.PI * 2 - Math.PI / 2;

  return {
    x: Math.cos(angle),
    y: Math.sin(angle),
  };
}

function ConvergenceNode({
  node,
  index,
  progress,
  active,
  reducedMotion,
  allowPointerEffects,
  onSelect,
  onHover,
}) {
  const Icon = node.icon;

  const position = getNodePosition(index);

  const left = useTransform(
    progress,
    [0, 1],
    [`${50 + position.x * 44}%`, `${50 + position.x * 34}%`],
  );

  const top = useTransform(
    progress,
    [0, 1],
    [`${50 + position.y * 44}%`, `${50 + position.y * 34}%`],
  );

  return (
    <motion.div
      className="id-convergence-node-position"
      style={{
        left: reducedMotion ? `${50 + position.x * 34}%` : left,
        top: reducedMotion ? `${50 + position.y * 34}%` : top,
      }}
    >
      <motion.button
        type="button"
        className={["id-convergence-node", active ? "is-active" : ""]
          .filter(Boolean)
          .join(" ")}
        aria-label={node.title}
        aria-pressed={active}
        whileHover={allowPointerEffects ? { scale: 1.08 } : undefined}
        whileTap={reducedMotion ? undefined : { scale: 0.96 }}
        onPointerEnter={(event) => {
          if (allowPointerEffects && event.pointerType === "mouse") {
            onHover(node.id);
          }
        }}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(node.id)}
        onBlur={() => onHover(null)}
        onClick={() => onSelect(node.id)}
      >
        <Icon size={27} strokeWidth={1.6} />

        <span>{node.title}</span>
      </motion.button>
    </motion.div>
  );
}

function ConvergenceLine({ node, index, progress, active, reducedMotion }) {
  const position = getNodePosition(index);

  const x2 = useTransform(
    progress,
    [0, 1],
    [50 + position.x * 44, 50 + position.x * 34],
  );

  const y2 = useTransform(
    progress,
    [0, 1],
    [50 + position.y * 44, 50 + position.y * 34],
  );

  return (
    <motion.line
      key={node.id}
      x1={50}
      y1={50}
      x2={reducedMotion ? 50 + position.x * 34 : x2}
      y2={reducedMotion ? 50 + position.y * 34 : y2}
      stroke={active ? "#2563eb" : "#93c5fd"}
      strokeWidth={active ? 2 : 1}
      strokeDasharray={active ? undefined : "5 5"}
      vectorEffect="non-scaling-stroke"
      animate={{
        opacity: active ? 1 : 0.65,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.3,
      }}
    />
  );
}

export default function LandingConvergence() {
  const rootRef = useRef(null);

  const [selected, setSelected] = useState("workspaces");

  const [hovered, setHovered] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeId = hovered ?? selected;

  const activeNode =
    SYSTEM_NODES.find((node) => node.id === activeId) ?? SYSTEM_NODES[0];

  const ActiveIcon = activeNode.icon;

  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start end", "center center"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    mass: 0.5,
  });

  const coreScale = useTransform(progress, [0, 1], [0.8, 1]);

  function selectNode(id) {
    setSelected(id);
    setHovered(null);
  }

  return (
    <section
      ref={rootRef}
      id="ideadock-convergence"
      className="id-convergence-section"
      aria-labelledby="id-convergence-title"
    >
      <AmbientField density={20} opacity={0.2} color="#93c5fd" />

      <div className="id-convergence-content">
        <div className="id-closing-topline">
          <span>IDEADOCK / CONVERGENCE</span>
          <span>14 / EVERYTHING CONNECTS</span>
        </div>

        <header className="id-closing-heading">
          <span className="id-closing-eyebrow">
            MORE THAN INDIVIDUAL FEATURES
          </span>

          <h2 id="id-convergence-title">
            <SplitText text="Everything" />

            <br />

            <span>
              <SplitText text="comes together." delay={0.12} />
            </span>
          </h2>

          <ScrollReveal effect="fade">
            <p className="id-closing-description">
              Opportunities, recruitment, people, communication and
              responsibilities. Different systems connected by a shared purpose.
            </p>
          </ScrollReveal>
        </header>

        <div className="id-convergence-layout">
          <div className="id-convergence-network">
            <span className="id-closing-artwork-label">
              FIG. 14 / CONNECTED SYSTEM
            </span>

            <div className="id-convergence-ring id-convergence-ring-one" />

            <div className="id-convergence-ring id-convergence-ring-two" />

            <svg
              className="id-convergence-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {SYSTEM_NODES.map((node, index) => (
                <ConvergenceLine
                  key={node.id}
                  node={node}
                  index={index}
                  progress={progress}
                  active={node.id === activeId}
                  reducedMotion={reducedMotion}
                />
              ))}
            </svg>

            <div className="id-convergence-core-position">
              <motion.div
                style={{
                  scale: reducedMotion ? 1 : coreScale,
                }}
              >
                <FloatingLayer
                  amplitude={7}
                  horizontal={2}
                  rotation={2}
                  duration={7}
                >
                  <div className="id-convergence-core">
                    <Network size={50} strokeWidth={1.25} />

                    <strong>IDEADOCK</strong>

                    <small>CONNECTED SYSTEM</small>
                  </div>
                </FloatingLayer>
              </motion.div>
            </div>

            {SYSTEM_NODES.map((node, index) => (
              <ConvergenceNode
                key={node.id}
                node={node}
                index={index}
                progress={progress}
                active={node.id === activeId}
                reducedMotion={reducedMotion}
                allowPointerEffects={allowPointerEffects}
                onSelect={selectNode}
                onHover={setHovered}
              />
            ))}
          </div>

          <LivingGlass className="id-convergence-detail" radius={24} blur={20}>
            <div className="id-convergence-detail-label">
              <span>SYSTEM EXPLORATION</span>

              <span>
                {String(SYSTEM_NODES.indexOf(activeNode) + 1).padStart(2, "0")}
                {" / 07"}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeNode.id}
                className="id-convergence-detail-copy"
                initial={{
                  opacity: 0,
                  y: reducedMotion ? 0 : 16,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: reducedMotion ? 0 : -12,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.25,
                }}
              >
                <span className="id-convergence-detail-icon">
                  <ActiveIcon size={34} strokeWidth={1.5} />
                </span>

                <h3>{activeNode.title}</h3>

                <p>{activeNode.description}</p>
              </motion.div>
            </AnimatePresence>

            <div className="id-convergence-feature-list">
              {SYSTEM_NODES.map((node) => {
                const Icon = node.icon;

                return (
                  <button
                    key={node.id}
                    type="button"
                    className={node.id === activeId ? "is-active" : ""}
                    aria-pressed={node.id === selected}
                    onClick={() => selectNode(node.id)}
                    onPointerEnter={(event) => {
                      if (
                        allowPointerEffects &&
                        event.pointerType === "mouse"
                      ) {
                        setHovered(node.id);
                      }
                    }}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => setHovered(node.id)}
                    onBlur={() => setHovered(null)}
                  >
                    <Icon size={17} />

                    <span>{node.title}</span>
                  </button>
                );
              })}
            </div>
          </LivingGlass>
        </div>

        <div className="id-closing-sr-only">
          <h3>IDEADOCK connected features</h3>

          <ul>
            {SYSTEM_NODES.map((node) => (
              <li key={node.id}>
                <strong>{node.title}</strong> {node.description}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
