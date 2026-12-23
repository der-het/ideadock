import { lazy, Suspense } from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  Users,
  Search,
  CheckCircle2,
  Layers3,
  Code2,
  MessageCircle,
  ClipboardList,
} from "lucide-react";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import CurtainReveal from "../../../components/animations/transitions/CurtainReveal";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

const SculptureScene = lazy(
  () => import("../../../components/three/scenes/SculptureScene"),
);

const CONCEPT_ROLES = [
  {
    title: "Frontend Developer",
    category: "Development",
    icon: Code2,
  },
  {
    title: "Product Designer",
    category: "Design",
    icon: Layers3,
  },
  {
    title: "Project Coordinator",
    category: "Management",
    icon: ClipboardList,
  },
];

function RecruitmentComposition() {
  return (
    <div className="id-gallery-recruitment" aria-hidden="true">
      <div className="id-gallery-orbit id-gallery-orbit-one" />

      <div className="id-gallery-orbit id-gallery-orbit-two" />

      <TiltCard
        className="id-gallery-dashboard-tilt"
        maxTilt={9}
        perspective={1200}
        hoverScale={1.025}
        glare
      >
        <LivingGlass className="id-gallery-dashboard" blur={18} radius={20}>
          <div className="id-gallery-dashboard-header">
            <div className="id-gallery-dashboard-brand">
              <span className="id-gallery-brand-mark">
                <BriefcaseBusiness size={17} />
              </span>

              <div>
                <strong>Discover</strong>
                <small>Find your next opportunity</small>
              </div>
            </div>

            <span className="id-gallery-demo-label">CONCEPT</span>
          </div>

          <div className="id-gallery-search">
            <Search size={15} />

            <span>Explore opportunities</span>
          </div>

          <div className="id-gallery-role-list">
            {CONCEPT_ROLES.map((role) => {
              const Icon = role.icon;

              return (
                <div key={role.title} className="id-gallery-role">
                  <span className="id-gallery-role-icon">
                    <Icon size={19} />
                  </span>

                  <div className="id-gallery-role-content">
                    <strong>{role.title}</strong>

                    <small>{role.category}</small>
                  </div>

                  <ArrowUpRight size={15} />
                </div>
              );
            })}
          </div>
        </LivingGlass>
      </TiltCard>

      <FloatingLayer
        className="id-gallery-float id-gallery-float-verified"
        amplitude={9}
        horizontal={4}
        rotation={2}
        duration={6}
      >
        <div className="id-gallery-floating-card">
          <CheckCircle2 size={21} />

          <div>
            <strong>Verification</strong>
            <small>Company approval</small>
          </div>
        </div>
      </FloatingLayer>

      <FloatingLayer
        className="id-gallery-float id-gallery-float-people"
        amplitude={12}
        horizontal={5}
        rotation={2}
        duration={7}
        delay={0.5}
      >
        <div className="id-gallery-floating-card">
          <Users size={21} />

          <div>
            <strong>Find your fit</strong>
            <small>Connect with teams</small>
          </div>
        </div>
      </FloatingLayer>
    </div>
  );
}

function SculptureLoading() {
  return (
    <div className="id-gallery-sculpture-loading" aria-hidden="true">
      <MorphingShape
        colorA="#dbeafe"
        colorB="#93c5fd"
        colorC="#2563eb"
        layers={3}
      />
    </div>
  );
}

export default function LandingGallery({
  jobsHref = "/jobs",
  collaborationHref = "/register",
}) {
  return (
    <section
      id="ideadock-visual-gallery"
      className="id-landing-gallery"
      aria-label="Discover the IDEADOCK experience"
    >
      <div className="id-gallery-topline">
        <ScrollReveal effect="slide" distance={20} duration={0.7}>
          <span className="id-opening-eyebrow">THE IDEADOCK EXPERIENCE</span>
        </ScrollReveal>

        <span className="id-gallery-section-number">01 — 02</span>
      </div>

      <div className="id-gallery-grid">
        <article className="id-gallery-article">
          <CurtainReveal direction="up" color="#dbeafe" duration={1.15}>
            <SpotlightCard
              className="id-gallery-artwork id-gallery-artwork-jobs"
              radius={380}
              color="rgba(37,99,235,0.16)"
            >
              <span className="id-gallery-artwork-index">
                FIG. 01 / OPPORTUNITY
              </span>

              <RecruitmentComposition />
            </SpotlightCard>
          </CurtainReveal>

          <ScrollReveal effect="mask" direction="up" duration={0.8}>
            <div className="id-gallery-caption">
              <div>
                <span className="id-gallery-caption-index">01 / DISCOVER</span>

                <h2>Find your fit.</h2>

                <p>
                  Explore opportunities and connect with companies looking for
                  talent.
                </p>
              </div>

              <Link
                to={jobsHref}
                className="id-gallery-arrow"
                aria-label="Explore available jobs"
              >
                <ArrowUpRight size={25} />
              </Link>
            </div>
          </ScrollReveal>
        </article>

        <article className="id-gallery-article">
          <CurtainReveal
            direction="up"
            color="#93c5fd"
            duration={1.15}
            delay={0.12}
          >
            <div className="id-gallery-artwork id-gallery-artwork-team">
              <span className="id-gallery-artwork-index">
                FIG. 02 / CONNECTION
              </span>

              <Suspense fallback={<SculptureLoading />}>
                <SculptureScene
                  variant="connection"
                  className="id-gallery-sculpture"
                  height="100%"
                  dark={false}
                  quality="auto"
                  scale={0.95}
                  interactive
                  scrollDriven
                  autoRotate
                  showCaption={false}
                />
              </Suspense>

              <div className="id-gallery-team-symbols" aria-hidden="true">
                <span>
                  <Users size={18} />
                </span>

                <span>
                  <MessageCircle size={18} />
                </span>

                <span>
                  <ClipboardList size={18} />
                </span>
              </div>
            </div>
          </CurtainReveal>

          <ScrollReveal effect="mask" direction="up" duration={0.8} delay={0.1}>
            <div className="id-gallery-caption">
              <div>
                <span className="id-gallery-caption-index">
                  02 / COLLABORATE
                </span>

                <h2>Build together.</h2>

                <p>
                  Bring people, conversations and responsibilities into a shared
                  workspace.
                </p>
              </div>

              <Link
                to={collaborationHref}
                className="id-gallery-arrow"
                aria-label="Explore collaboration"
              >
                <ArrowUpRight size={25} />
              </Link>
            </div>
          </ScrollReveal>
        </article>
      </div>
    </section>
  );
}
