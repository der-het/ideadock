import { motion } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Typography.css";

export default function SplitText({
  text = "",
  as: Tag = "span",
  split = "words",
  className = "",
  delay = 0,
  stagger = 0.045,
  duration = 0.8,
  distance = 110,
  rotation = 8,
  blur = 8,
  once = true,
  trigger = "view",
}) {
  const { reducedMotion } = useMotionPreferences();

  const words = String(text).split(/(\s+)/);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const itemVariants = {
    hidden: {
      y: `${distance}%`,
      rotate: rotation,
      opacity: 0,
      filter: `blur(${blur}px)`,
    },

    visible: {
      y: "0%",
      rotate: 0,
      opacity: 1,
      filter: "blur(0px)",

      transition: {
        duration,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  if (reducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const animationProps =
    trigger === "mount"
      ? {
          initial: "hidden",
          animate: "visible",
        }
      : {
          initial: "hidden",
          whileInView: "visible",
          viewport: {
            once,
            amount: 0.2,
          },
        };

  return (
    <Tag className={`id-split-text ${className}`} aria-label={text}>
      <motion.span
        className="id-split-content"
        variants={containerVariants}
        aria-hidden="true"
        {...animationProps}
      >
        {words.map((word, wordIndex) => {
          if (/^\s+$/.test(word)) {
            return <span key={`space-${wordIndex}`}>{word}</span>;
          }

          if (split === "characters") {
            return (
              <span className="id-split-word" key={`word-${wordIndex}`}>
                {Array.from(word).map((character, index) => (
                  <span className="id-split-mask" key={`${wordIndex}-${index}`}>
                    <motion.span
                      className="id-split-item"
                      variants={itemVariants}
                    >
                      {character}
                    </motion.span>
                  </span>
                ))}
              </span>
            );
          }

          return (
            <span className="id-split-mask" key={`word-${wordIndex}`}>
              <motion.span className="id-split-item" variants={itemVariants}>
                {word}
              </motion.span>
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}
