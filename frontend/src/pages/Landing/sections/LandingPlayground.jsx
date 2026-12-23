import {
  Hand,
  Move,
  Compass,
  Users,
  Layers3,
  ListChecks,
  FileText,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react";

import KineticHeading from
  "../../../components/animations/typography/KineticHeading";

import ScrollReveal from
  "../../../components/animations/scroll/ScrollReveal";

import DeferredScene from
  "../../../components/three/scenes/DeferredScene";

import {
  loadPhysicsPlayground,
} from "../../../components/three/scenes/sceneLoaders";

const FEATURES = [
  {
    id: "opportunities",
    label: "Opportunities",
    Icon: Compass,
  },
  {
    id: "people",
    label: "People",
    Icon: Users,
  },
  {
    id: "workspaces",
    label: "Workspaces",
    Icon: Layers3,
  },
  {
    id: "tasks",
    label: "Tasks",
    Icon: ListChecks,
  },
  {
    id: "applications",
    label: "Applications",
    Icon: FileText,
  },
  {
    id: "messages",
    label: "Messages",
    Icon: MessagesSquare,
  },
  {
    id: "verification",
    label: "Verification",
    Icon: ShieldCheck,
  },
];

const SCENE_HEIGHT =
  "clamp(420px, 70svh, 780px)";

function PlaygroundFallback() {
  return (
    <div className="id-physics-static">
      <div className="id-physics-static-header">
        <h3>Make connections.</h3>

        <p>
          Different parts of IDEADOCK.
          One connected experience.
        </p>
      </div>

      <div className="id-physics-static-grid">
        {FEATURES.map(
          ({
            id,
            label,
            Icon,
          }) => (
            <div
              key={id}
              className="id-physics-static-card"
            >
              <Icon
                size={28}
                strokeWidth={1.6}
                aria-hidden="true"
              />

              <span>{label}</span>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function LandingPlayground() {
  return (
    <section
      id="ideadock-playground"
      className="id-landing-playground"
      aria-labelledby="id-playground-heading"
    >
      <div className="id-landing-playground-header">
        <ScrollReveal effect="fade">
          <span className="id-landing-playground-eyebrow">
            INTERACTIVE EXPERIENCE
          </span>
        </ScrollReveal>

        <div id="id-playground-heading">
          <KineticHeading
            as="h2"
            lines={[
              {
                text: "PLAY WITH",
              },
              {
                text: "POSSIBILITY.",
                outline: true,
              },
            ]}
            split="characters"
          />
        </div>

        <ScrollReveal effect="fade">
          <p className="id-landing-playground-description">
            Explore the connections between
            people, opportunities and the tools
            that help ideas move forward.
          </p>
        </ScrollReveal>
      </div>

      <div className="id-landing-playground-stage">
        <DeferredScene
          loader={loadPhysicsPlayground}
          label="IDEADOCK interactive physics playground"
          height={SCENE_HEIGHT}
          staticOnReducedMotion={true}
          fallback={<PlaygroundFallback />}
          sceneProps={{
            quality: "auto",
          }}
        />
      </div>

      <div
        className="id-landing-playground-hints"
        aria-hidden="true"
      >
        <span>
          <Hand size={16} />

          Explore the interactive objects
          when available.
        </span>

        <span>
          <Move size={16} />

          Move things. Make connections.
        </span>
      </div>
    </section>
  );
}
