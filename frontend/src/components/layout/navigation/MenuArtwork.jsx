import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "motion/react";

import { Compass, Users, Network, ArrowUpRight } from "lucide-react";

import AmbientField from "../../animations/transitions/AmbientField";

import MorphingShape from "../../animations/transitions/MorphingShape";

import FloatingLayer from "../../animations/transitions/FloatingLayer";

import LivingGlass from "../../animations/transitions/LivingGlass";

const ARTWORK_CONTENT = {
  home: {
    number: "01",
    eyebrow: "THE EXPERIENCE",
    title: "Ideas need people.",
    description:
      "Discover opportunities, make connections and build something together.",
    icon: Network,
  },

  about: {
    number: "02",
    eyebrow: "THE PEOPLE",
    title: "Built around people.",
    description: "Meet the purpose, creators and engineering behind IDEADOCK.",
    icon: Users,
  },

  opportunities: {
    number: "03",
    eyebrow: "THE POSSIBILITY",
    title: "Find your next move.",
    description: "Explore opportunities and discover where your skills belong.",
    icon: Compass,
  },
};

export default function MenuArtwork({
  activeId = "home",
  reducedMotion = false,
  allowPointerEffects = true,
}) {
  const content = ARTWORK_CONTENT[activeId] || ARTWORK_CONTENT.home;

  const Icon = content.icon;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const rotateX = useSpring(pointerY, {
    stiffness: 120,
    damping: 22,
  });

  const rotateY = useSpring(pointerX, {
    stiffness: 120,
    damping: 22,
  });

  function handlePointerMove(event) {
    if (
      reducedMotion ||
      !allowPointerEffects ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - bounds.left) / bounds.width - 0.5;

    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    pointerX.set(x * 14);
    pointerY.set(y * -14);
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      className="id-menu-artwork"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      aria-hidden="true"
    >
      <AmbientField density={18} color="#ffffff" opacity={0.35} dark />

      <div className="id-menu-artwork-grid" />

      <div className="id-menu-artwork-topline">
        <span>IDEADOCK / INDEX</span>
        <span>{content.number} — 03</span>
      </div>

      <motion.div
        className="id-menu-artwork-object"
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        <div className="id-menu-artwork-orbit orbit-one" />
        <div className="id-menu-artwork-orbit orbit-two" />
        <div className="id-menu-artwork-orbit orbit-three" />

        <MorphingShape
          className="id-menu-artwork-shape"
          colorA="#ffffff"
          colorB="#93c5fd"
          colorC="#004ac6"
          duration={14}
          layers={3}
        />

        <FloatingLayer
          amplitude={12}
          horizontal={5}
          rotation={3}
          duration={7}
          disabled={reducedMotion}
          className="id-menu-artwork-symbol"
        >
          <LivingGlass radius={30} blur={20} dark>
            <div className="id-menu-artwork-icon">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeId}
                  initial={{
                    opacity: 0,
                    scale: reducedMotion ? 1 : 0.7,
                    rotate: reducedMotion ? 0 : -20,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: reducedMotion ? 1 : 0.8,
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.3,
                  }}
                >
                  <Icon size={64} strokeWidth={1.1} />
                </motion.div>
              </AnimatePresence>
            </div>
          </LivingGlass>
        </FloatingLayer>
      </motion.div>

      <div className="id-menu-artwork-caption">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeId}
            initial={{
              opacity: 0,
              y: reducedMotion ? 0 : 18,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: reducedMotion ? 0 : -12,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.25,
            }}
          >
            <span className="id-menu-artwork-eyebrow">{content.eyebrow}</span>

            <h2>{content.title}</h2>

            <p>{content.description}</p>
          </motion.div>
        </AnimatePresence>

        <ArrowUpRight size={30} strokeWidth={1.2} />
      </div>
    </div>
  );
}
