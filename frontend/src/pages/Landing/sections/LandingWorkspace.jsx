import { Link } from "react-router-dom";

import {
  Layers3,
  Users,
  MessageSquare,
  ClipboardList,
  Crown,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import ScrollTransform from "../../../components/animations/scroll/ScrollTransform";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import AmbientField from "../../../components/animations/transitions/AmbientField";

const WORKSPACE_FEATURES = [
  {
    icon: Users,
    title: "Shared membership",
    description: "Bring accepted applicants into approved workspaces.",
  },
  {
    icon: Crown,
    title: "Defined responsibilities",
    description: "Organize collaboration through owners, leaders and members.",
  },
  {
    icon: MessageSquare,
    title: "Connected conversations",
    description: "Keep team communication within the workspace.",
  },
  {
    icon: ClipboardList,
    title: "Coordinated work",
    description: "Create, assign and manage team responsibilities.",
  },
];

function WorkspaceComposition() {
  return (
    <div className="id-workspace-composition" aria-hidden="true">
      <div className="id-workspace-orbit" />

      <TiltCard
        className="id-workspace-tilt"
        maxTilt={13}
        perspective={1500}
        hoverScale={1.025}
      >
        <div className="id-workspace-stack">
          <div className="id-workspace-layer id-workspace-layer-back" />

          <div className="id-workspace-layer id-workspace-layer-middle" />

          <LivingGlass className="id-workspace-interface" radius={22} blur={18}>
            <div className="id-collab-interface-top">
              <span>Shared workspace</span>
              <span>CONCEPT</span>
            </div>

            <div className="id-workspace-interface-heading">
              <span className="id-workspace-main-icon">
                <Layers3 size={29} />
              </span>

              <div>
                <h3>Build together</h3>
                <p>One connected environment</p>
              </div>
            </div>

            <div className="id-workspace-interface-grid">
              {WORKSPACE_FEATURES.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div key={feature.title}>
                    <Icon size={25} />
                    <strong>{feature.title}</strong>
                  </div>
                );
              })}
            </div>

            <div className="id-workspace-approval">
              <ShieldCheck size={17} />
              <span>Workspace approval workflow</span>
            </div>
          </LivingGlass>
        </div>
      </TiltCard>

      <FloatingLayer
        className="id-workspace-float id-workspace-float-one"
        amplitude={13}
        horizontal={5}
        rotation={3}
      >
        <div className="id-collab-floating-card">
          <Users size={23} />
          <div>
            <strong>Team members</strong>
            <small>Shared participation</small>
          </div>
        </div>
      </FloatingLayer>

      <FloatingLayer
        className="id-workspace-float id-workspace-float-two"
        amplitude={11}
        horizontal={4}
        rotation={2}
        duration={7}
      >
        <div className="id-collab-floating-card">
          <ClipboardList size={23} />
          <div>
            <strong>Responsibilities</strong>
            <small>Organized collaboration</small>
          </div>
        </div>
      </FloatingLayer>
    </div>
  );
}

export default function LandingWorkspace({
  workspaceHref = "/register",
  workspaceLabel = "Start your journey",
}) {
  return (
    <section
      id="ideadock-workspaces"
      className="id-collab-section id-workspace-section"
      aria-labelledby="id-workspace-title"
    >
      <AmbientField density={14} opacity={0.2} color="#93c5fd" />

      <div className="id-workspace-content">
        <div className="id-collab-topline">
          <span>IDEADOCK / COLLABORATION</span>
          <span>07 / SHARED SPACE</span>
        </div>

        <header className="id-collab-heading">
          <span className="id-collab-eyebrow">
            INDIVIDUAL SKILLS. SHARED DIRECTION.
          </span>

          <div id="id-workspace-title">
            <KineticHeading
              as="h2"
              lines={[
                "ONE SPACE.",
                {
                  text: "MORE POSSIBILITIES.",
                  outline: true,
                },
              ]}
              align="left"
              split="words"
            />
          </div>
        </header>

        <ScrollTransform
          from={{
            scale: 0.94,
            opacity: 0.65,
          }}
          to={{
            scale: 1,
            opacity: 1,
          }}
          offset={["start end", "start center"]}
        >
          <div className="id-workspace-artwork">
            <span className="id-collab-artwork-label">
              FIG. 07 / WORKSPACE ARCHITECTURE
            </span>

            <WorkspaceComposition />
          </div>
        </ScrollTransform>

        <div className="id-workspace-feature-grid">
          {WORKSPACE_FEATURES.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <ScrollReveal
                key={feature.title}
                effect="slide"
                distance={30}
                delay={index * 0.09}
              >
                <SpotlightFeature
                  icon={Icon}
                  title={feature.title}
                  description={feature.description}
                  index={index}
                />
              </ScrollReveal>
            );
          })}
        </div>

        {workspaceHref && (
          <div className="id-workspace-action">
            <Magnetic strength={0.2} maxDistance={12}>
              <Link to={workspaceHref} className="id-collab-link">
                {workspaceLabel}
                <ArrowUpRight size={19} />
              </Link>
            </Magnetic>
          </div>
        )}
      </div>
    </section>
  );
}

function SpotlightFeature({ icon: Icon, title, description, index }) {
  return (
    <article className="id-workspace-feature">
      <div className="id-workspace-feature-top">
        <Icon size={29} strokeWidth={1.5} />

        <span>0{index + 1}</span>
      </div>

      <h3>{title}</h3>

      <p>{description}</p>
    </article>
  );
}
