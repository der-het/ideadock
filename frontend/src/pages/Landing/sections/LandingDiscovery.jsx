import { useState } from "react";

import { Link } from "react-router-dom";

import { motion, AnimatePresence } from "motion/react";

import {
  ArrowUpRight,
  Search,
  BriefcaseBusiness,
  Building2,
  ShieldCheck,
  FileCheck2,
  Check,
  Users,
  Layers3,
} from "lucide-react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SplitText from "../../../components/animations/typography/SplitText";

import Parallax from "../../../components/animations/scroll/Parallax";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import CurtainReveal from "../../../components/animations/transitions/CurtainReveal";

import "./LandingStory.css";

const DISCOVERY_STEPS = [
  {
    id: "explore",
    title: "Explore opportunities",
    description:
      "Discover published jobs and explore the roles that suit your interests.",
    icon: Search,
    artworkTitle: "Discover your direction.",
    artworkDescription: "Explore available opportunities.",
    items: [
      "Browse published jobs",
      "Explore role requirements",
      "Find relevant companies",
    ],
  },
  {
    id: "apply",
    title: "Make your move",
    description:
      "Apply for suitable opportunities and follow your application progress.",
    icon: FileCheck2,
    artworkTitle: "Take the next step.",
    artworkDescription: "Move from interest to application.",
    items: [
      "Review job details",
      "Submit an application",
      "Track application status",
    ],
  },
  {
    id: "connect",
    title: "Find your people",
    description:
      "Connect with companies through recruitment and approved collaboration workflows.",
    icon: Users,
    artworkTitle: "Build meaningful connections.",
    artworkDescription: "Find a place for your potential.",
    items: [
      "Company recruitment",
      "Accepted applications",
      "Workspace collaboration",
    ],
  },
];

const VERIFICATION_STEPS = [
  {
    number: "01",
    title: "Company registration",
    description: "Companies create their own accounts.",
    icon: Building2,
  },
  {
    number: "02",
    title: "Administrative review",
    description: "Company accounts are reviewed by administrators.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Approved participation",
    description:
      "Approved companies can publish jobs and use recruitment features.",
    icon: Check,
  },
];

function DiscoveryArtwork({ feature, reducedMotion }) {
  const Icon = feature.icon;

  return (
    <div className="id-discovery-artwork" aria-hidden="true">
      <div className="id-discovery-grid-pattern" />

      <div className="id-discovery-artwork-label">
        IDEADOCK / INTERFACE STUDY
      </div>

      <TiltCard
        className="id-discovery-card-tilt"
        maxTilt={10}
        perspective={1200}
        hoverScale={1.02}
      >
        <LivingGlass className="id-discovery-interface" radius={24} blur={18}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={feature.id}
              initial={{
                opacity: 0,
                y: reducedMotion ? 0 : 16,
                filter: reducedMotion ? "none" : "blur(5px)",
              }}
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                y: reducedMotion ? 0 : -10,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.28,
              }}
            >
              <div className="id-discovery-interface-icon">
                <Icon size={32} strokeWidth={1.6} />
              </div>

              <span className="id-discovery-interface-label">
                FEATURE CONCEPT
              </span>

              <h3>{feature.artworkTitle}</h3>

              <p>{feature.artworkDescription}</p>

              <div className="id-discovery-interface-list">
                {feature.items.map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{
                      opacity: 0,
                      x: reducedMotion ? 0 : -12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.35,
                      delay: reducedMotion ? 0 : index * 0.08,
                    }}
                    className="id-discovery-interface-row"
                  >
                    <span>
                      <Check size={15} />
                    </span>

                    {item}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </LivingGlass>
      </TiltCard>

      <FloatingLayer
        className="id-discovery-floating id-discovery-floating-top"
        amplitude={10}
        horizontal={5}
        rotation={2}
        duration={6}
      >
        <div className="id-discovery-floating-icon">
          <BriefcaseBusiness size={27} />
        </div>
      </FloatingLayer>

      <FloatingLayer
        className="id-discovery-floating id-discovery-floating-bottom"
        amplitude={12}
        horizontal={4}
        rotation={3}
        duration={7}
        delay={0.5}
      >
        <div className="id-discovery-floating-icon">
          <Layers3 size={28} />
        </div>
      </FloatingLayer>
    </div>
  );
}

function VerificationArtwork() {
  return (
    <div className="id-verification-artwork" aria-hidden="true">
      <div className="id-verification-grid" />

      <Parallax distance={35} className="id-verification-symbol-wrap">
        <FloatingLayer amplitude={14} horizontal={5} rotation={3} duration={7}>
          <TiltCard maxTilt={14} perspective={1000}>
            <div className="id-verification-shield">
              <div className="id-verification-shield-inner">
                <ShieldCheck strokeWidth={1.2} size={120} />
              </div>
            </div>
          </TiltCard>
        </FloatingLayer>
      </Parallax>

      <div className="id-verification-artwork-caption">
        <span>02 / TRUST</span>

        <strong>Verified participation.</strong>
      </div>
    </div>
  );
}

export default function LandingDiscovery({
  jobsHref = "/jobs",
  companyHref = "/register/company",
  companyLabel = "Register your company",
}) {
  const [selected, setSelected] = useState(0);

  const [hovered, setHovered] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeIndex = hovered ?? selected;

  const feature = DISCOVERY_STEPS[activeIndex];

  return (
    <section
      id="ideadock-discovery"
      className="id-landing-discovery"
      aria-labelledby="id-discovery-heading"
    >
      <div className="id-story-topline">
        <span>IDEADOCK / OPPORTUNITIES</span>

        <span>04 — 05 / DISCOVERY</span>
      </div>

      <header className="id-discovery-heading">
        <span className="id-story-eyebrow">
          YOUR POTENTIAL. YOUR DIRECTION.
        </span>

        <h2 id="id-discovery-heading">
          <SplitText text="Opportunity starts" split="words" duration={0.9} />

          <br />

          <span>
            <SplitText
              text="with a connection."
              split="words"
              duration={0.9}
              delay={0.15}
            />
          </span>
        </h2>
      </header>

      <div className="id-discovery-layout">
        <div className="id-discovery-content">
          <div
            className="id-discovery-options"
            onPointerLeave={() => setHovered(null)}
          >
            {DISCOVERY_STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <ScrollReveal
                  key={step.id}
                  effect="slide"
                  distance={25}
                  delay={index * 0.1}
                >
                  <button
                    type="button"
                    className={[
                      "id-discovery-option",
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
                    <span className="id-discovery-option-icon">
                      <Icon size={22} />
                    </span>

                    <span className="id-discovery-option-copy">
                      <strong>{step.title}</strong>

                      <small>{step.description}</small>
                    </span>

                    <ArrowUpRight
                      className="id-discovery-option-arrow"
                      size={20}
                      aria-hidden="true"
                    />
                  </button>
                </ScrollReveal>
              );
            })}
          </div>

          <Magnetic strength={0.2} maxDistance={12}>
            <Link to={jobsHref} className="id-story-link">
              Explore available jobs
              <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
          </Magnetic>
        </div>

        <CurtainReveal direction="right" color="#dbeafe" duration={1.1}>
          <SpotlightCard
            className="id-discovery-visual"
            radius={380}
            color="rgba(37,99,235,0.18)"
          >
            <DiscoveryArtwork feature={feature} reducedMotion={reducedMotion} />
          </SpotlightCard>
        </CurtainReveal>
      </div>

      <div className="id-verification-layout">
        <CurtainReveal direction="left" color="#93c5fd" duration={1.1}>
          <VerificationArtwork />
        </CurtainReveal>

        <div className="id-verification-content">
          <ScrollReveal effect="mask" direction="up">
            <span className="id-story-eyebrow">TRUST BY DESIGN</span>

            <h3>
              Built around
              <br />
              verified companies.
            </h3>

            <p className="id-verification-intro">
              IDEADOCK uses administrative company approval to manage access to
              recruitment features.
            </p>
          </ScrollReveal>

          <div className="id-verification-steps">
            {VERIFICATION_STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <ScrollReveal
                  key={step.number}
                  effect="slide"
                  distance={20}
                  delay={index * 0.12}
                >
                  <article className="id-verification-step">
                    <span className="id-verification-step-icon">
                      <Icon size={21} />
                    </span>

                    <div>
                      <h4>{step.title}</h4>

                      <p>{step.description}</p>
                    </div>

                    <span className="id-verification-step-number">
                      {step.number}
                    </span>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>

          {companyHref && (
            <Magnetic strength={0.2} maxDistance={12}>
              <Link to={companyHref} className="id-story-link">
                {companyLabel}

                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            </Magnetic>
          )}
        </div>
      </div>
    </section>
  );
}
