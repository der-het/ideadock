import { useEffect, useState } from "react";

import { motion } from "motion/react";

import { ArrowUpRight, ScanLine } from "lucide-react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

export default function AboutTeamPortrait({
  member,
  active = false,
  expanded = false,
  className = "",
  layoutId,
}) {
  const [failed, setFailed] = useState(false);

  const [loaded, setLoaded] = useState(false);

  const { reducedMotion } = useMotionPreferences();

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [member.portrait]);

  const hasPortrait = Boolean(member.portrait) && !failed;

  const classes = [
    "id-about-team-portrait",
    active ? "is-active" : "",
    expanded ? "is-expanded" : "",
    loaded ? "is-loaded" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.div
      layoutId={reducedMotion ? undefined : layoutId}
      className={classes}
      style={{
        "--team-portrait-accent": member.accent,

        "--team-portrait-position": member.position,
      }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 26,
      }}
    >
      <div className="id-about-portrait-fallback" aria-hidden="true">
        <div className="id-about-portrait-grid" />

        <div className="id-about-portrait-orbit" />

        <span>{member.initials}</span>
      </div>

      {hasPortrait && (
        <img
          src={member.portrait}
          alt={`Portrait of ${member.name}`}
          className="id-about-portrait-image"
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            setLoaded(false);
          }}
        />
      )}

      <div className="id-about-portrait-overlay" aria-hidden="true" />

      <div className="id-about-portrait-reflection" aria-hidden="true" />

      <div className="id-about-portrait-corners" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="id-about-portrait-topline" aria-hidden="true">
        <span>TEAM / {member.number}</span>

        <ScanLine size={19} strokeWidth={1.5} />
      </div>

      <div className="id-about-portrait-bottomline">
        <div>
          <span>IDEADOCK / CREATOR</span>

          <strong>{member.name}</strong>
        </div>

        {!expanded && (
          <div className="id-about-portrait-arrow" aria-hidden="true">
            <ArrowUpRight size={23} strokeWidth={1.6} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
