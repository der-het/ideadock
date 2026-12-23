import { lazy, Suspense, useRef, useState } from "react";

import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

import {
  ArrowUpRight,
  Compass,
  Network,
  Layers3,
  Sparkles,
  Asterisk,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const SculptureScene = lazy(
  () => import("../../../components/three/scenes/SculptureScene"),
);

const FUTURE_DIRECTIONS = [
  {
    id: "opportunities",
    number: "01",
    title: "More possibilities.",
    keyword: "DISCOVER",
    icon: Compass,
    description:
      "Explore ways to make discovering relevant opportunities more intuitive and meaningful.",
    statement: "Better discovery can create better beginnings.",
    color: "#2563eb",
  },
  {
    id: "connections",
    number: "02",
    title: "Stronger connections.",
    keyword: "CONNECT",
    icon: Network,
    description:
      "Continue exploring how individuals and companies can establish more meaningful professional connections.",
    statement: "Progress begins when the right people come together.",
    color: "#004ac6",
  },
  {
    id: "collaboration",
    number: "03",
    title: "Better collaboration.",
    keyword: "CREATE",
    icon: Layers3,
    description:
      "Consider future improvements to collaborative workflows, shared responsibilities and team experiences.",
    statement: "Shared ideas deserve space to grow.",
    color: "#3b82f6",
  },
];

function FutureFallback() {
  return (
    <div className="id-about-future-fallback" aria-hidden="true">
      <MorphingShape
        className="id-about-future-fallback-shape"
        colorA="#dbeafe"
        colorB="#60a5fa"
        colorC="#004ac6"
        layers={4}
        duration={18}
      />

      <div className="id-about-future-fallback-ring" />

      <div className="id-about-future-fallback-symbol">
        <Asterisk size={100} strokeWidth={1.1} />
      </div>
    </div>
  );
}

function FutureArtwork({ direction, progress, reducedMotion }) {
  const Icon = direction.icon;

  const orbitRotation = useTransform(progress, [0, 1], [0, 120]);

  const orbitScale = useTransform(progress, [0, 0.5, 1], [0.85, 1.05, 0.95]);

  const smoothRotation = useSpring(orbitRotation, {
    stiffness: 90,
    damping: 28,
  });

  const smoothScale = useSpring(orbitScale, {
    stiffness: 90,
    damping: 28,
  });

  return (
    <div
      className="id-about-future-artwork"
      style={{
        "--future-active-color": direction.color,
      }}
    >
      <AmbientField density={15} color="#2563eb" opacity={0.16} />

      <div className="id-about-future-artwork-grid" aria-hidden="true" />

      <div className="id-about-future-artwork-topline">
        <span>IDEADOCK / FUTURE STUDY</span>

        <span>CONCEPT / {direction.number}</span>
      </div>

      <motion.div
        className="id-about-future-orbits"
        style={{
          rotate: reducedMotion ? 0 : smoothRotation,

          scale: reducedMotion ? 1 : smoothScale,
        }}
        aria-hidden="true"
      >
        <div className="id-about-future-orbit id-about-future-orbit-one" />

        <div className="id-about-future-orbit id-about-future-orbit-two" />

        <div className="id-about-future-orbit id-about-future-orbit-three" />

        <span className="id-about-future-orbit-point id-about-future-orbit-point-one" />

        <span className="id-about-future-orbit-point id-about-future-orbit-point-two" />

        <span className="id-about-future-orbit-point id-about-future-orbit-point-three" />
      </motion.div>

      <div className="id-about-future-scene" aria-hidden="true">
        {reducedMotion ? (
          <FutureFallback />
        ) : (
          <Suspense fallback={<FutureFallback />}>
            <SculptureScene
              variant="infinity"
              dark={false}
              quality="auto"
              height="100%"
              scale={0.95}
              color="#2563eb"
              interactive={false}
              scrollDriven={false}
              autoRotate
              showCaption={false}
            />
          </Suspense>
        )}
      </div>

      <FloatingLayer
        amplitude={9}
        horizontal={4}
        rotation={2}
        duration={7}
        className="id-about-future-floating-symbol"
      >
        <LivingGlass
          radius={22}
          blur={18}
          className="id-about-future-symbol-glass"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={direction.id}
              initial={{
                opacity: 0,
                scale: reducedMotion ? 1 : 0.7,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: reducedMotion ? 1 : 0.8,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.25,
              }}
            >
              <Icon size={38} strokeWidth={1.4} aria-hidden="true" />
            </motion.div>
          </AnimatePresence>
        </LivingGlass>
      </FloatingLayer>

      <div
        className="id-about-future-artwork-caption"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={direction.id}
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
              duration: reducedMotion ? 0 : 0.3,
            }}
          >
            <span>EXPLORING WHAT COMES NEXT</span>

            <strong>{direction.keyword}</strong>

            <p>{direction.statement}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function AboutFuture() {
  const sectionRef = useRef(null);

  const [selectedId, setSelectedId] = useState(FUTURE_DIRECTIONS[0].id);

  const [hoveredId, setHoveredId] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const activeId = hoveredId ?? selectedId;

  const activeDirection =
    FUTURE_DIRECTIONS.find((direction) => direction.id === activeId) ??
    FUTURE_DIRECTIONS[0];

  return (
    <section
      ref={sectionRef}
      id="ideadock-about-future"
      className="id-about-future"
      aria-labelledby="id-about-future-title"
    >
      <div className="id-about-closing-container">
        <ScrollReveal effect="fade">
          <div className="id-about-closing-topline">
            <span>IDEADOCK / WHAT COMES NEXT</span>

            <span>ABOUT US / 11</span>
          </div>
        </ScrollReveal>

        <header className="id-about-future-header">
          <div>
            <div className="id-about-closing-eyebrow">
              <span />
              LOOKING FORWARD
            </div>

            <div id="id-about-future-title">
              <KineticHeading
                as="h2"
                lines={[
                  "THE NEXT",
                  {
                    text: "POSSIBILITY.",
                    outline: true,
                  },
                ]}
                split="chars"
              />
            </div>
          </div>

          <p>
            <SplitText
              text="IDEADOCK is a beginning, not an endpoint. Our vision is to keep learning, improving and exploring how people can build more together."
              split="words"
              stagger={0.03}
            />
          </p>
        </header>

        <div className="id-about-future-layout">
          <ScrollReveal
            effect="mask"
            direction="up"
            duration={1.1}
            className="id-about-future-artwork-wrapper"
          >
            <FutureArtwork
              direction={activeDirection}
              progress={scrollYProgress}
              reducedMotion={reducedMotion}
            />
          </ScrollReveal>

          <div className="id-about-future-options">
            <div className="id-about-future-options-heading">
              <Sparkles size={22} strokeWidth={1.5} aria-hidden="true" />

              <span>DIRECTIONS FOR EXPLORATION</span>
            </div>

            {FUTURE_DIRECTIONS.map((direction, index) => {
              const Icon = direction.icon;

              return (
                <ScrollReveal
                  key={direction.id}
                  effect="slide"
                  distance={25}
                  delay={index * 0.08}
                >
                  <SpotlightCard
                    className={[
                      "id-about-future-option-surface",
                      activeId === direction.id ? "is-active" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    color="rgba(37,99,235,0.10)"
                  >
                    <button
                      type="button"
                      className="id-about-future-option"
                      aria-pressed={selectedId === direction.id}
                      onClick={() => {
                        setSelectedId(direction.id);
                        setHoveredId(null);
                      }}
                      onPointerEnter={(event) => {
                        if (
                          allowPointerEffects &&
                          event.pointerType === "mouse"
                        ) {
                          setHoveredId(direction.id);
                        }
                      }}
                      onPointerLeave={() => {
                        setHoveredId(null);
                      }}
                    >
                      <div className="id-about-future-option-icon">
                        <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                      </div>

                      <div className="id-about-future-option-copy">
                        <span>DIRECTION / {direction.number}</span>

                        <strong>{direction.title}</strong>

                        <p>{direction.description}</p>
                      </div>

                      <ArrowUpRight size={19} aria-hidden="true" />
                    </button>
                  </SpotlightCard>
                </ScrollReveal>
              );
            })}

            <p className="id-about-future-disclaimer">
              These directions represent future possibilities and design
              ambitions, not announced features or committed release dates.
            </p>
          </div>
        </div>

        <ScrollReveal effect="fade">
          <div className="id-about-future-statement">
            <Asterisk size={45} strokeWidth={1.4} aria-hidden="true" />

            <p>
              The future is not something we build alone.
              <span> We build it together.</span>
            </p>
          </div>
        </ScrollReveal>

        <div className="id-about-closing-bottomline">
          <span>ALWAYS LEARNING</span>

          <span>ALWAYS EXPLORING</span>
        </div>
      </div>
    </section>
  );
}
