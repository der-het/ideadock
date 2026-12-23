import {
  FileText,
  Users,
  MessageSquare,
  ClipboardList,
  Layers3,
  BriefcaseBusiness,
  CheckCircle2,
  ArrowDownRight,
} from "lucide-react";

import ComparisonSlider from "../../../components/animations/interaction/ComparisonSlider";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SplitText from "../../../components/animations/typography/SplitText";

const SYSTEM_ITEMS = [
  {
    icon: BriefcaseBusiness,
    title: "Opportunities",
  },
  {
    icon: FileText,
    title: "Applications",
  },
  {
    icon: Users,
    title: "People",
  },
  {
    icon: MessageSquare,
    title: "Conversations",
  },
  {
    icon: ClipboardList,
    title: "Responsibilities",
  },
];

function FragmentedArtwork() {
  return (
    <div
      className="id-comparison-artwork id-comparison-fragmented"
      aria-hidden="true"
    >
      <div className="id-comparison-grid" />

      <span className="id-comparison-artwork-tag">
        CONCEPT / SEPARATE WORKFLOWS
      </span>

      <div className="id-comparison-fragments">
        {SYSTEM_ITEMS.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={[
                "id-comparison-fragment",
                `id-comparison-fragment-${index + 1}`,
              ].join(" ")}
            >
              <Icon size={30} strokeWidth={1.5} />

              <strong>{item.title}</strong>
            </div>
          );
        })}
      </div>

      <div className="id-comparison-artwork-caption">
        <strong>Separate pieces.</strong>

        <span>Illustrative workflow concept</span>
      </div>
    </div>
  );
}

function ConnectedArtwork() {
  return (
    <div
      className="id-comparison-artwork id-comparison-connected"
      aria-hidden="true"
    >
      <div className="id-comparison-grid" />

      <span className="id-comparison-artwork-tag">
        CONCEPT / CONNECTED WORKFLOWS
      </span>

      <div className="id-comparison-network">
        <svg
          className="id-comparison-connections"
          viewBox="0 0 600 360"
          preserveAspectRatio="none"
        >
          <g
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeDasharray="6 5"
          >
            <path d="M300 180 L105 72" />
            <path d="M300 180 L495 72" />
            <path d="M300 180 L72 252" />
            <path d="M300 180 L528 252" />
            <path d="M300 180 L300 306" />
          </g>

          <g fill="currentColor">
            <circle cx="105" cy="72" r="4" />
            <circle cx="495" cy="72" r="4" />
            <circle cx="72" cy="252" r="4" />
            <circle cx="528" cy="252" r="4" />
            <circle cx="300" cy="306" r="4" />
          </g>
        </svg>

        <div className="id-comparison-network-core">
          <Layers3 size={48} strokeWidth={1.4} />

          <strong>IDEADOCK</strong>
        </div>

        {SYSTEM_ITEMS.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={[
                "id-comparison-network-node",
                `id-comparison-network-node-${index + 1}`,
              ].join(" ")}
            >
              <Icon size={23} strokeWidth={1.5} />

              <span>{item.title}</span>
            </div>
          );
        })}
      </div>

      <div className="id-comparison-artwork-caption">
        <strong>One connected direction.</strong>

        <span>IDEADOCK platform concept</span>
      </div>
    </div>
  );
}

export default function LandingComparison() {
  return (
    <section
      id="ideadock-comparison"
      className="id-journey-comparison"
      aria-labelledby="id-comparison-title"
    >
      <div className="id-journey-topline">
        <span>IDEADOCK / CONNECTED THINKING</span>

        <span>12 / THE DIFFERENCE</span>
      </div>

      <header className="id-journey-comparison-heading">
        <div>
          <span className="id-journey-eyebrow">
            CONNECTION CHANGES THE EXPERIENCE
          </span>

          <h2 id="id-comparison-title">
            <SplitText text="Separate pieces." />

            <br />

            <span>
              <SplitText text="Shared purpose." delay={0.12} />
            </span>
          </h2>
        </div>

        <ScrollReveal effect="fade">
          <p>
            Explore the difference between separate workflow concepts and an
            environment designed around connected collaboration.
          </p>
        </ScrollReveal>
      </header>

      <ScrollReveal effect="scale" duration={0.8}>
        <div className="id-comparison-stage">
          <ComparisonSlider
            before={<FragmentedArtwork />}
            after={<ConnectedArtwork />}
            beforeLabel="Separate workflows"
            afterLabel="Connected workflows"
            initialPosition={50}
            className="id-journey-comparison-slider"
          />
        </div>
      </ScrollReveal>

      <div className="id-comparison-instruction">
        <ArrowDownRight size={17} />

        <span>
          Drag the divider or use the keyboard arrow keys to explore both
          concepts.
        </span>
      </div>

      <div className="id-comparison-benefits">
        {[
          {
            title: "Connected recruitment",
            description:
              "Link opportunities and applications to team formation.",
          },
          {
            title: "Shared collaboration",
            description:
              "Bring communication and responsibilities into approved workspaces.",
          },
          {
            title: "Organized progress",
            description:
              "Coordinate contributions through defined roles and task workflows.",
          },
        ].map((item, index) => (
          <ScrollReveal
            key={item.title}
            effect="slide"
            distance={20}
            delay={index * 0.1}
          >
            <article className="id-comparison-benefit">
              <CheckCircle2 size={24} strokeWidth={1.6} />

              <h3>{item.title}</h3>

              <p>{item.description}</p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
