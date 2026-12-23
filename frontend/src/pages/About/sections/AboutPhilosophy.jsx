import { useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import {
  Users,
  Focus,
  ShieldCheck,
  Network,
  ArrowUpRight,
  Asterisk,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import { PHILOSOPHY_PRINCIPLES } from "./engineeringData";

const PRINCIPLE_ICONS = {
  people: Users,
  clarity: Focus,
  trust: ShieldCheck,
  connection: Network,
};

function PhilosophyArtwork({ principle, reducedMotion }) {
  const Icon = PRINCIPLE_ICONS[principle.icon] ?? Asterisk;

  return (
    <TiltCard
      maxTilt={7}
      hoverScale={1.015}
      glare
      glareOpacity={0.15}
      className="id-philosophy-artwork-tilt"
    >
      <div
        className="id-philosophy-artwork"
        style={{
          "--principle-color": principle.color,
        }}
        aria-hidden="true"
      >
        <div className="id-philosophy-artwork-grid" />

        <MorphingShape
          className="id-philosophy-morph"
          colorA="#bfdbfe"
          colorB={principle.color}
          colorC="#004ac6"
          layers={4}
          duration={16}
        />

        <div className="id-philosophy-orbit id-philosophy-orbit-one" />

        <div className="id-philosophy-orbit id-philosophy-orbit-two" />

        <div className="id-philosophy-orbit id-philosophy-orbit-three" />

        <div className="id-philosophy-artwork-topline">
          <span>IDEADOCK / PRINCIPLES</span>

          <span>{principle.number} / 04</span>
        </div>

        <FloatingLayer
          amplitude={12}
          horizontal={5}
          rotation={3}
          duration={7}
          className="id-philosophy-symbol-position"
        >
          <LivingGlass className="id-philosophy-symbol" radius={35} blur={20}>
            <AnimatePresence mode="wait">
              <motion.div
                key={principle.id}
                initial={{
                  opacity: 0,
                  scale: reducedMotion ? 1 : 0.7,
                  rotate: reducedMotion ? 0 : -15,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: reducedMotion ? 1 : 0.85,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.35,
                }}
              >
                <Icon size={85} strokeWidth={1.25} />
              </motion.div>
            </AnimatePresence>
          </LivingGlass>
        </FloatingLayer>

        <div className="id-philosophy-artwork-caption">
          <AnimatePresence mode="wait">
            <motion.div
              key={principle.id}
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
                y: reducedMotion ? 0 : -15,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.25,
              }}
            >
              <strong>{principle.keyword}</strong>

              <p>{principle.statement}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </TiltCard>
  );
}

export default function AboutPhilosophy() {
  const [selectedId, setSelectedId] = useState(PHILOSOPHY_PRINCIPLES[0].id);

  const [hoveredId, setHoveredId] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeId = hoveredId ?? selectedId;

  const active =
    PHILOSOPHY_PRINCIPLES.find((item) => item.id === activeId) ??
    PHILOSOPHY_PRINCIPLES[0];

  return (
    <section
      id="ideadock-about-philosophy"
      className="id-engineering-section id-philosophy-section"
      aria-labelledby="id-philosophy-title"
    >
      <div className="id-engineering-container">
        <ScrollReveal effect="fade">
          <div className="id-engineering-topline">
            <span>IDEADOCK / OUR PHILOSOPHY</span>

            <span>ABOUT US / 08</span>
          </div>
        </ScrollReveal>

        <header className="id-engineering-header">
          <div>
            <div className="id-engineering-eyebrow">
              <span />
              WHAT GUIDES OUR WORK
            </div>

            <div id="id-philosophy-title">
              <KineticHeading
                as="h2"
                lines={[
                  "DESIGNED",
                  {
                    text: "WITH PURPOSE.",
                    outline: true,
                  },
                ]}
                split="chars"
              />
            </div>
          </div>

          <p>
            <SplitText
              text="Every interface and every workflow should contribute to a more understandable, connected and purposeful experience."
              split="words"
              stagger={0.035}
            />
          </p>
        </header>

        <div className="id-philosophy-layout">
          <div className="id-philosophy-options">
            {PHILOSOPHY_PRINCIPLES.map((principle, index) => {
              const Icon = PRINCIPLE_ICONS[principle.icon];

              return (
                <ScrollReveal
                  key={principle.id}
                  effect="slide"
                  distance={25}
                  delay={index * 0.07}
                >
                  <SpotlightCard
                    className={[
                      "id-philosophy-option-surface",
                      activeId === principle.id ? "is-active" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    color="rgba(37,99,235,0.08)"
                  >
                    <button
                      type="button"
                      className="id-philosophy-option"
                      aria-pressed={selectedId === principle.id}
                      onClick={() => {
                        setSelectedId(principle.id);
                        setHoveredId(null);
                      }}
                      onPointerEnter={(event) => {
                        if (
                          allowPointerEffects &&
                          event.pointerType === "mouse"
                        ) {
                          setHoveredId(principle.id);
                        }
                      }}
                      onPointerLeave={() => {
                        setHoveredId(null);
                      }}
                    >
                      <div className="id-philosophy-option-icon">
                        <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
                      </div>

                      <div className="id-philosophy-option-copy">
                        <span>PRINCIPLE / {principle.number}</span>

                        <strong>{principle.title}</strong>

                        <p>{principle.description}</p>
                      </div>

                      <ArrowUpRight size={20} aria-hidden="true" />
                    </button>
                  </SpotlightCard>
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal effect="mask" direction="up" duration={1.1}>
            <PhilosophyArtwork
              principle={active}
              reducedMotion={reducedMotion}
            />
          </ScrollReveal>
        </div>

        <ScrollReveal effect="fade">
          <div className="id-philosophy-statement">
            <Asterisk size={45} strokeWidth={1.4} aria-hidden="true" />

            <p>
              Technology is the foundation.
              <span> People are the purpose.</span>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
