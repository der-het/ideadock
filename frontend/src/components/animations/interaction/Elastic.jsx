import { motion } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Interaction.css";

const elements = {
  div: motion.div,
  span: motion.span,
  button: motion.button,
  a: motion.a,
};

export default function Elastic({
  children,
  as = "div",
  className = "",
  hoverScale = 1.045,
  pressScale = 0.94,
  lift = 3,
  rotate = 0,
  disabled = false,
  ...props
}) {
  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const Component = elements[as] || motion.div;

  const canHover = allowPointerEffects && !disabled;

  const canPress = !reducedMotion && !disabled;

  const elementProps =
    as === "button"
      ? {
          type: "button",
          disabled,
        }
      : {};

  return (
    <Component
      {...elementProps}
      {...props}
      className={`id-elastic ${className}`}
      whileHover={
        canHover
          ? {
              scale: hoverScale,
              y: -lift,
              rotate,
            }
          : undefined
      }
      whileTap={
        canPress
          ? {
              scale: pressScale,
              y: 0,
              rotate: 0,
            }
          : undefined
      }
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 18,
        mass: 0.65,
      }}
    >
      {children}
    </Component>
  );
}
