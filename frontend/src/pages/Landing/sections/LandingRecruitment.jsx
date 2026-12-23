import { useState } from "react";
import { Link } from "react-router-dom";

import { motion, AnimatePresence } from "motion/react";

import {
  BriefcaseBusiness,
  FileText,
  Users,
  CheckCircle2,
  ArrowUpRight,
  ArrowDown,
  ShieldCheck,
} from "lucide-react";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SplitText from "../../../components/animations/typography/SplitText";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const STAGES = [
  {
    title: "Publish an opportunity",
    description:
      "Approved companies publish jobs with role requirements and relevant details.",
    icon: BriefcaseBusiness,
    label: "Job publication",
    details: ["Role information", "Required skills", "Job requirements"],
  },
  {
    title: "Receive applications",
    description: "Individuals apply for published opportunities.",
    icon: FileText,
    label: "Application received",
    details: ["Applicant profile", "Application details", "Application status"],
  },
  {
    title: "Review candidates",
    description:
      "Companies review applications and decide which candidates to accept.",
    icon: Users,
    label: "Candidate review",
    details: [
      "Review applications",
      "Evaluate suitability",
      "Update application status",
    ],
  },
  {
    title: "Build your team",
    description:
      "Accepted applicants can participate in approved company workspaces.",
    icon: CheckCircle2,
    label: "Team formation",
    details: [
      "Accepted applicants",
      "Workspace request",
      "Administrative approval",
    ],
  },
];

export default function LandingRecruitment({
  companyHref = "/register/company",
  companyLabel = "Get started as a company",
}) {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeIndex = hovered ?? selected;
  const active = STAGES[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section
      id="ideadock-recruitment"
      className="id-collab-section id-recruitment-section"
      aria-labelledby="id-recruitment-title"
    >
      <div className="id-collab-topline">
        <span>IDEADOCK / RECRUITMENT</span>
        <span>06 / BUILD YOUR TEAM</span>
      </div>

      <header className="id-collab-heading">
        <span className="id-collab-eyebrow">FROM OPPORTUNITY TO TEAM</span>

        <h2 id="id-recruitment-title">
          <SplitText text="Find talent." />

          <br />

          <span>
            <SplitText text="Build potential." delay={0.12} />
          </span>
        </h2>
      </header>

      <div className="id-collab-layout">
        <div className="id-collab-copy">
          <ScrollReveal effect="fade">
            <p className="id-collab-intro">
              Recruitment is more than filling a position. It is the beginning
              of a shared direction.
            </p>
          </ScrollReveal>

          <div
            className="id-recruitment-stages"
            onPointerLeave={() => setHovered(null)}
          >
            {STAGES.map((stage, index) => {
              const Icon = stage.icon;

              return (
                <ScrollReveal
                  key={stage.title}
                  effect="slide"
                  distance={20}
                  delay={index * 0.08}
                >
                  <button
                    type="button"
                    className={[
                      "id-recruitment-stage",
                      activeIndex === index ? "is-active" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-pressed={selected === index}
                    onPointerEnter={(event) => {
                      if (
                        allowPointerEffects &&
                        event.pointerType === "mouse"
                      ) {
                        setHovered(index);
                      }
                    }}
                    onClick={() => {
                      setSelected(index);
                      setHovered(null);
                    }}
                  >
                    <span className="id-collab-icon">
                      <Icon size={21} />
                    </span>

                    <span className="id-recruitment-stage-copy">
                      <strong>{stage.title}</strong>
                      <small>{stage.description}</small>
                    </span>

                    <span className="id-collab-number">0{index + 1}</span>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>

          {companyHref && (
            <Magnetic strength={0.2} maxDistance={12}>
              <Link to={companyHref} className="id-collab-link">
                {companyLabel}
                <ArrowUpRight size={19} />
              </Link>
            </Magnetic>
          )}
        </div>

        <SpotlightCard
          className="id-collab-artwork id-recruitment-artwork"
          radius={420}
        >
          <div className="id-collab-artwork-inner">
            <span className="id-collab-artwork-label">
              FIG. 06 / RECRUITMENT CONCEPT
            </span>

            <div className="id-recruitment-composition" aria-hidden="true">
              <LivingGlass
                className="id-recruitment-interface"
                radius={24}
                blur={18}
              >
                <div className="id-collab-interface-top">
                  <span>Recruitment pipeline</span>
                  <span>CONCEPT</span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.label}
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
                    <div className="id-recruitment-main-icon">
                      <ActiveIcon size={38} strokeWidth={1.5} />
                    </div>

                    <h3>{active.label}</h3>

                    <div className="id-recruitment-details">
                      {active.details.map((detail) => (
                        <div key={detail}>
                          <CheckCircle2 size={17} />
                          <span>{detail}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </LivingGlass>

              <div className="id-recruitment-pipeline">
                {STAGES.map((stage, index) => {
                  const Icon = stage.icon;

                  return (
                    <div
                      key={stage.title}
                      className="id-recruitment-pipeline-node"
                    >
                      <motion.span
                        className={index === activeIndex ? "is-active" : ""}
                        animate={{
                          scale:
                            index === activeIndex && !reducedMotion ? 1.12 : 1,
                        }}
                      >
                        <Icon size={21} />
                      </motion.span>

                      {index < STAGES.length - 1 && <ArrowDown size={15} />}
                    </div>
                  );
                })}
              </div>
            </div>

            <FloatingLayer
              className="id-recruitment-verified"
              amplitude={10}
              horizontal={4}
              rotation={2}
            >
              <div className="id-collab-floating-card">
                <ShieldCheck size={24} />

                <div>
                  <strong>Company approval</strong>
                  <small>Recruitment access</small>
                </div>
              </div>
            </FloatingLayer>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
