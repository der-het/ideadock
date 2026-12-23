import { lazy, Suspense, useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import {
  Search,
  Unplug,
  MessagesSquare,
  ListChecks,
  ArrowUpRight,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const SculptureScene = lazy(
  () => import("../../../components/three/scenes/SculptureScene"),
);

const CHALLENGES = [
  {
    id: "discovery",
    number: "01",
    icon: Search,
    title: "Fragmented discovery",
    description:
      "Searching across disconnected sources can make it difficult to identify relevant opportunities.",
    impact:
      "Individuals may spend more time searching than preparing to contribute.",
    influence: 0.3,
  },
  {
    id: "recruitment",
    number: "02",
    icon: Unplug,
    title: "Disconnected recruitment",
    description:
      "Recruitment and team formation are often handled through separate processes.",
    impact:
      "Moving from an accepted application to organized teamwork can introduce unnecessary friction.",
    influence: 0.6,
  },
  {
    id: "communication",
    number: "03",
    icon: MessagesSquare,
    title: "Scattered communication",
    description:
      "Important discussions can become difficult to follow when distributed across unrelated channels.",
    impact:
      "Team members may struggle to maintain a shared understanding of their work.",
    influence: 0.8,
  },
  {
    id: "responsibilities",
    number: "04",
    icon: ListChecks,
    title: "Unclear responsibilities",
    description:
      "Without organized assignments and progress tracking, responsibilities can become difficult to coordinate.",
    impact:
      "Teams may lack visibility into deadlines, task ownership and progress.",
    influence: 1,
  },
];

function ProblemFallback() {
  return (
    <div
      className="id-about-problem-fallback"
      role="status"
      aria-label="Preparing fragmented sculpture"
    >
      <div className="id-about-fragment-cluster" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <span
            key={index}
            style={{
              "--fragment-angle": `${index * (360 / 7)}deg`,
            }}
          />
        ))}
      </div>

      <span>FRAGMENTED SYSTEMS</span>
    </div>
  );
}

function ChallengeOption({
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
      className={["id-about-challenge-option", active ? "is-active" : ""]
        .filter(Boolean)
        .join(" ")}
      color="rgba(147, 197, 253, 0.13)"
      radius={220}
    >
      <button
        type="button"
        className="id-about-challenge-button"
        aria-pressed={selected}
        aria-controls="id-about-challenge-detail"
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
        <span className="id-about-challenge-icon" aria-hidden="true">
          <Icon size={24} strokeWidth={1.5} />
        </span>

        <span className="id-about-challenge-text">
          <small>CHALLENGE / {item.number}</small>

          <strong>{item.title}</strong>
        </span>

        <ArrowUpRight
          className="id-about-challenge-arrow"
          size={19}
          aria-hidden="true"
        />
      </button>
    </SpotlightCard>
  );
}

export default function AboutProblem() {
  const [selected, setSelected] = useState(CHALLENGES[0].id);

  const [hovered, setHovered] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeId = hovered ?? selected;

  const activeChallenge =
    CHALLENGES.find((item) => item.id === activeId) ?? CHALLENGES[0];

  const selectedChallenge =
    CHALLENGES.find((item) => item.id === selected) ?? CHALLENGES[0];

  function selectChallenge(id) {
    setSelected(id);
    setHovered(null);
  }

  return (
    <section
      id="ideadock-about-problem"
      className="id-about-problem"
      aria-labelledby="id-about-problem-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setHovered(null);
        }
      }}
    >
      <AmbientField density={20} opacity={0.22} color="#93c5fd" dark />

      <div className="id-about-narrative-content">
        <div className="id-about-narrative-topline">
          <span>IDEADOCK / THE CHALLENGE</span>

          <span>ABOUT US / 04</span>
        </div>

        <header className="id-about-problem-heading">
          <span className="id-about-narrative-eyebrow">THE SPACE BETWEEN</span>

          <div id="id-about-problem-title">
            <KineticHeading
              as="h2"
              lines={[
                "TOO MANY",
                {
                  text: "DISCONNECTIONS.",
                  outline: true,
                },
              ]}
              split="words"
            />
          </div>

          <ScrollReveal effect="fade" duration={0.9}>
            <p>
              Finding people is only one part of the process. Recruitment,
              communication and organized collaboration must also connect.
            </p>
          </ScrollReveal>
        </header>

        <div className="id-about-problem-layout">
          <div className="id-about-problem-artwork">
            <div className="id-about-problem-artwork-top">
              <span>FIG. 04 / FRAGMENTED IDENTITY</span>

              <span>SPATIAL STUDY</span>
            </div>

            <Suspense fallback={<ProblemFallback />}>
              <SculptureScene
                variant="fragments"
                dark
                quality="auto"
                interactive
                scrollDriven
                autoRotate
                showCaption={false}
                influence={hovered ? activeChallenge.influence : undefined}
                height="clamp(360px, 65svh, 720px)"
              />
            </Suspense>

            <div
              className="id-about-problem-artwork-caption"
              aria-hidden="true"
            >
              <span>FRAGMENT / {activeChallenge.number}</span>

              <AnimatePresence mode="wait">
                <motion.strong
                  key={activeChallenge.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.22,
                  }}
                >
                  {activeChallenge.title}
                </motion.strong>
              </AnimatePresence>
            </div>
          </div>

          <div className="id-about-problem-information">
            <span className="id-about-problem-list-label">
              FOUR CONNECTED CHALLENGES
            </span>

            <div
              className="id-about-challenge-list"
              role="group"
              aria-label="Explore challenges"
            >
              {CHALLENGES.map((item) => (
                <ChallengeOption
                  key={item.id}
                  item={item}
                  selected={selected === item.id}
                  active={activeId === item.id}
                  onSelect={selectChallenge}
                  onHover={setHovered}
                  allowPointerEffects={allowPointerEffects}
                />
              ))}
            </div>

            <div
              id="id-about-challenge-detail"
              className="id-about-challenge-detail"
              aria-live="polite"
              aria-atomic="true"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selectedChallenge.id}
                  initial={
                    reducedMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 12,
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
                    duration: reducedMotion ? 0 : 0.22,
                  }}
                >
                  <span className="id-about-challenge-detail-label">
                    UNDERSTANDING THE PROBLEM
                  </span>

                  <h3>{selectedChallenge.title}</h3>

                  <p>{selectedChallenge.description}</p>

                  <div className="id-about-challenge-impact">
                    <span>POTENTIAL IMPACT</span>

                    <p>{selectedChallenge.impact}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <ScrollReveal effect="mask" direction="up">
          <div className="id-about-problem-statement">
            <span aria-hidden="true">04 /</span>

            <p>Connection without coordination is an incomplete experience.</p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
