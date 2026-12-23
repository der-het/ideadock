import { useState } from "react";

import { motion, AnimatePresence } from "motion/react";

import {
  Circle,
  Clock3,
  Eye,
  CheckCircle2,
  ClipboardList,
  CalendarDays,
  UserRound,
  Flag,
  ArrowUpRight,
} from "lucide-react";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SplitText from "../../../components/animations/typography/SplitText";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const TASK_STAGES = [
  {
    id: "todo",
    title: "To do",
    icon: Circle,
    description: "Organize new responsibilities and assign work.",
    example: "Prepare project requirements",
  },
  {
    id: "in_progress",
    title: "In progress",
    icon: Clock3,
    description: "Follow responsibilities as team members work on them.",
    example: "Develop project components",
  },
  {
    id: "under_review",
    title: "Under review",
    icon: Eye,
    description: "Review submitted work and provide feedback.",
    example: "Review completed implementation",
  },
  {
    id: "completed",
    title: "Completed",
    icon: CheckCircle2,
    description: "Track responsibilities that have been completed.",
    example: "Finalize project documentation",
  },
];

export default function LandingTasks() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeIndex = hovered ?? selected;
  const active = TASK_STAGES[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section
      id="ideadock-tasks"
      className="id-collab-section id-tasks-section"
      aria-labelledby="id-tasks-title"
    >
      <div className="id-collab-topline">
        <span>IDEADOCK / RESPONSIBILITIES</span>
        <span>09 / MAKE PROGRESS</span>
      </div>

      <header className="id-collab-heading">
        <span className="id-collab-eyebrow">TURN DIRECTION INTO ACTION</span>

        <h2 id="id-tasks-title">
          <SplitText text="Ideas into action." />

          <br />

          <span>
            <SplitText text="Action into progress." delay={0.12} />
          </span>
        </h2>
      </header>

      <div
        className="id-task-stage-grid"
        onPointerLeave={() => setHovered(null)}
      >
        {TASK_STAGES.map((stage, index) => {
          const Icon = stage.icon;

          return (
            <ScrollReveal
              key={stage.id}
              effect="slide"
              distance={25}
              delay={index * 0.08}
            >
              <button
                type="button"
                className={[
                  "id-task-stage",
                  activeIndex === index ? "is-active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-pressed={selected === index}
                onPointerEnter={(event) => {
                  if (allowPointerEffects && event.pointerType === "mouse") {
                    setHovered(index);
                  }
                }}
                onClick={() => {
                  setSelected(index);
                  setHovered(null);
                }}
              >
                <div className="id-task-stage-top">
                  <Icon size={25} />
                  <span>0{index + 1}</span>
                </div>

                <strong>{stage.title}</strong>

                <small>{stage.description}</small>

                <ArrowUpRight size={18} className="id-task-stage-arrow" />
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      <SpotlightCard
        className="id-task-artwork"
        radius={480}
        color="rgba(37,99,235,0.17)"
      >
        <div className="id-task-artwork-inner">
          <span className="id-collab-artwork-label">
            FIG. 09 / TASK MANAGEMENT CONCEPT
          </span>

          <div className="id-task-board" aria-hidden="true">
            {TASK_STAGES.map((stage, index) => {
              const Icon = stage.icon;

              return (
                <div
                  key={stage.id}
                  className={[
                    "id-task-column",
                    index === activeIndex ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className="id-task-column-heading">
                    <Icon size={17} />
                    <strong>{stage.title}</strong>
                  </div>

                  <motion.div
                    className="id-task-example"
                    animate={{
                      y: index === activeIndex && !reducedMotion ? -6 : 0,
                      scale:
                        index === activeIndex && !reducedMotion ? 1.025 : 1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 22,
                    }}
                  >
                    <ClipboardList size={20} />

                    <strong>{stage.example}</strong>

                    <span>Illustrative task</span>

                    <div className="id-task-example-footer">
                      <UserRound size={15} />
                      <CalendarDays size={15} />
                      <Flag size={15} />
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          <LivingGlass className="id-task-detail" radius={18} blur={16}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                className="id-task-detail-content"
                initial={{
                  opacity: 0,
                  x: reducedMotion ? 0 : 15,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                exit={{
                  opacity: 0,
                  x: reducedMotion ? 0 : -15,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.25,
                }}
              >
                <span className="id-collab-icon">
                  <ActiveIcon size={25} />
                </span>

                <div>
                  <strong>{active.title}</strong>
                  <p>{active.description}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </LivingGlass>
        </div>
      </SpotlightCard>

      <ScrollReveal effect="fade">
        <p className="id-task-closing">
          Workspace owners and leaders can create and assign responsibilities,
          while team members contribute through organized task workflows.
        </p>
      </ScrollReveal>
    </section>
  );
}
