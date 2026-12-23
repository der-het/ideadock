import { useRef } from "react";

import { motion, useInView } from "motion/react";

import {
  MessageCircle,
  MessagesSquare,
  Users,
  LockKeyhole,
  CheckCheck,
  Send,
} from "lucide-react";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SplitText from "../../../components/animations/typography/SplitText";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

const CONCEPT_MESSAGES = [
  {
    id: 1,
    author: "Workspace owner",
    initials: "O",
    text: "Welcome to our shared workspace.",
    own: false,
  },
  {
    id: 2,
    author: "Team member",
    initials: "M",
    text: "Ready to start collaborating.",
    own: true,
  },
  {
    id: 3,
    author: "Team leader",
    initials: "L",
    text: "Our next responsibilities are ready to review.",
    own: false,
  },
  {
    id: 4,
    author: "Team member",
    initials: "M",
    text: "Great. Let's build something together.",
    own: true,
  },
];

function CommunicationArtwork() {
  const rootRef = useRef(null);

  const visible = useInView(rootRef, {
    once: true,
    amount: 0.2,
  });

  const { reducedMotion } = useMotionPreferences();

  return (
    <div
      ref={rootRef}
      className="id-communication-artwork-inner"
      aria-hidden="true"
    >
      <span className="id-collab-artwork-label">
        FIG. 08 / COMMUNICATION CONCEPT
      </span>

      <TiltCard
        className="id-communication-tilt"
        maxTilt={8}
        perspective={1300}
      >
        <LivingGlass
          className="id-communication-interface"
          radius={22}
          blur={18}
        >
          <div className="id-communication-header">
            <span className="id-collab-icon">
              <MessagesSquare size={24} />
            </span>

            <div>
              <strong>Team conversation</strong>
              <small>Illustrative messages</small>
            </div>

            <span className="id-communication-concept">CONCEPT</span>
          </div>

          <div className="id-communication-messages">
            {CONCEPT_MESSAGES.map((message, index) => (
              <motion.div
                key={message.id}
                className={[
                  "id-communication-message",
                  message.own ? "is-own" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                initial={{
                  opacity: reducedMotion ? 1 : 0,
                  y: reducedMotion ? 0 : 15,
                  scale: reducedMotion ? 1 : 0.96,
                }}
                animate={
                  visible || reducedMotion
                    ? {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }
                    : {
                        opacity: 0,
                        y: 15,
                        scale: 0.96,
                      }
                }
                transition={{
                  duration: reducedMotion ? 0 : 0.45,
                  delay: reducedMotion ? 0 : index * 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <span className="id-communication-avatar">
                  {message.initials}
                </span>

                <div className="id-communication-bubble">
                  <small>{message.author}</small>
                  <p>{message.text}</p>

                  {message.own && <CheckCheck size={14} />}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="id-communication-composer">
            <span>Share an update...</span>
            <Send size={18} />
          </div>
        </LivingGlass>
      </TiltCard>

      <FloatingLayer
        className="id-communication-floating"
        amplitude={10}
        horizontal={4}
        rotation={2}
        duration={6}
      >
        <div className="id-collab-floating-card">
          <MessageCircle size={25} />

          <div>
            <strong>Stay connected</strong>
            <small>Workspace conversations</small>
          </div>
        </div>
      </FloatingLayer>
    </div>
  );
}

export default function LandingCommunication() {
  return (
    <section
      id="ideadock-communication"
      className="id-collab-section id-communication-section"
      aria-labelledby="id-communication-title"
    >
      <div className="id-collab-topline">
        <span>IDEADOCK / COMMUNICATION</span>
        <span>08 / STAY CONNECTED</span>
      </div>

      <div className="id-collab-layout id-collab-layout-reverse">
        <SpotlightCard
          className="id-collab-artwork id-communication-artwork"
          radius={400}
        >
          <CommunicationArtwork />
        </SpotlightCard>

        <div className="id-collab-copy">
          <span className="id-collab-eyebrow">CONVERSATIONS THAT CONNECT</span>

          <h2 id="id-communication-title" className="id-collab-inline-heading">
            <SplitText text="Less distance." />

            <br />

            <span>
              <SplitText text="More connection." delay={0.12} />
            </span>
          </h2>

          <ScrollReveal effect="fade">
            <p className="id-collab-intro">
              Keep conversations close to the work. Share updates, discuss
              responsibilities and stay connected with your team.
            </p>
          </ScrollReveal>

          <ScrollReveal effect="slide" distance={25}>
            <article className="id-communication-feature">
              <span className="id-collab-icon">
                <Users size={24} />
              </span>

              <div>
                <h3>Team conversations</h3>

                <p>Communicate with members of your shared workspace.</p>
              </div>
            </article>
          </ScrollReveal>

          <ScrollReveal effect="slide" distance={25} delay={0.1}>
            <article className="id-communication-feature">
              <span className="id-collab-icon">
                <LockKeyhole size={23} />
              </span>

              <div>
                <h3>Private conversations</h3>

                <p>
                  Direct communication between workspace owners and individual
                  members.
                </p>
              </div>
            </article>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
