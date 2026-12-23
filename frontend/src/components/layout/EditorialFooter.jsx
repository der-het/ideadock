import {
  useRef,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  motion,
  useScroll,
  useTransform,
} from "motion/react";

import {
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Asterisk,
  Network,
  Sparkles,
} from "lucide-react";

import {
  useApp,
} from "../../context/AppContext.jsx";

import useMotionPreferences from
  "../../hooks/animation/useMotionPreferences";

import Magnetic from
  "../animations/interaction/Magnetic";

import Elastic from
  "../animations/interaction/Elastic";

import ScrollReveal from
  "../animations/scroll/ScrollReveal";

import KineticHeading from
  "../animations/typography/KineticHeading";

import VelocityMarquee from
  "../animations/typography/VelocityMarquee";

import AmbientField from
  "../animations/transitions/AmbientField";

import MorphingShape from
  "../animations/transitions/MorphingShape";

import FloatingLayer from
  "../animations/transitions/FloatingLayer";

import LivingGlass from
  "../animations/transitions/LivingGlass";

import {
  getAccountNavigation,
} from "./navigation/navigationData";

import "./EditorialFooter.css";

const EXPLORE_LINKS = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "About us",
    href: "/about",
  },
  {
    label: "Opportunities",
    href: "/jobs",
  },
];

function FooterLink({
  href,
  children,
}) {
  return (
    <Link
      to={href}
      className="id-editorial-footer-link"
    >
      <span>{children}</span>

      <ArrowUpRight
        size={15}
        strokeWidth={1.7}
        aria-hidden="true"
      />
    </Link>
  );
}

function FooterArtwork() {
  const rootRef = useRef(null);

  const {
    reducedMotion,
  } = useMotionPreferences();

  const {
    scrollYProgress,
  } = useScroll({
    target: rootRef,
    offset: [
      "start end",
      "end end",
    ],
  });

  const rotation = useTransform(
    scrollYProgress,
    [0, 1],
    [-25, 25]
  );

  const vertical = useTransform(
    scrollYProgress,
    [0, 1],
    [30, -15]
  );

  return (
    <div
      ref={rootRef}
      className="id-editorial-footer-artwork"
      aria-hidden="true"
    >
      <AmbientField
        density={16}
        color="#2563eb"
        opacity={0.28}
      />

      <div className="id-editorial-footer-art-grid" />

      <motion.div
        className="id-editorial-footer-art-shape"
        style={{
          rotate: reducedMotion ? 0 : rotation,
          y: reducedMotion ? 0 : vertical,
        }}
      >
        <MorphingShape
          colorA="#bfdbfe"
          colorB="#2563eb"
          colorC="#004ac6"
          layers={4}
          duration={18}
        />
      </motion.div>

      <div className="id-editorial-footer-orbit orbit-one" />

      <div className="id-editorial-footer-orbit orbit-two" />

      <FloatingLayer
        className="id-editorial-footer-art-icon art-icon-one"
        amplitude={12}
        rotation={5}
        duration={7}
      >
        <LivingGlass
          className="id-editorial-footer-glass-icon"
          radius={22}
          blur={20}
        >
          <Asterisk
            size={52}
            strokeWidth={1.5}
          />
        </LivingGlass>
      </FloatingLayer>

      <FloatingLayer
        className="id-editorial-footer-art-icon art-icon-two"
        amplitude={9}
        duration={6}
        delay={1}
      >
        <LivingGlass
          className="id-editorial-footer-glass-icon small"
          radius={18}
        >
          <Network
            size={26}
            strokeWidth={1.6}
          />
        </LivingGlass>
      </FloatingLayer>

      <FloatingLayer
        className="id-editorial-footer-art-icon art-icon-three"
        amplitude={8}
        duration={8}
        delay={2}
      >
        <LivingGlass
          className="id-editorial-footer-glass-icon small"
          radius={18}
        >
          <Sparkles
            size={26}
            strokeWidth={1.6}
          />
        </LivingGlass>
      </FloatingLayer>

      <div className="id-editorial-footer-art-label">
        <span>IDEADOCK</span>
        <span>CONNECTED BY DESIGN</span>
      </div>
    </div>
  );
}

export default function EditorialFooter() {
  const {
    currentUser,
    isAuthenticated,
    authLoading,
  } = useApp();

  const {
    reducedMotion,
  } = useMotionPreferences();

  const accountLinks = getAccountNavigation({
    currentUser,
    isAuthenticated,
    authLoading,
  });

  const primaryHref = isAuthenticated
    ? "/account"
    : "/register";

  const primaryLabel = isAuthenticated
    ? "Go to your account"
    : "Find your people";

  const year = new Date().getFullYear();

  function handleBackToTop() {
    const target =
      document.querySelector("main h1") ||
      document.querySelector("main") ||
      document.querySelector("h1");

    if (target instanceof HTMLElement) {
      const hadTabIndex =
        target.hasAttribute("tabindex");

      if (!hadTabIndex) {
        target.setAttribute("tabindex", "-1");

        target.addEventListener(
          "blur",
          () => target.removeAttribute("tabindex"),
          { once: true }
        );
      }

      target.focus({
        preventScroll: true,
      });
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: reducedMotion
        ? "instant"
        : "smooth",
    });
  }

  return (
    <footer
      className="id-editorial-footer"
      aria-label="Site footer"
    >
      <div
        className="id-editorial-footer-marquee"
        aria-hidden="true"
      >
        <VelocityMarquee
          text="DISCOVER. CONNECT. COLLABORATE."
          separator="✳"
          speed={38}
          pauseOnHover
        />
      </div>

      <div className="id-editorial-footer-container">
        <div className="id-editorial-footer-top">
          <div className="id-editorial-footer-copy">
            <ScrollReveal
              effect="fade"
              distance={20}
            >
              <div className="id-editorial-footer-eyebrow">
                <span className="id-editorial-footer-dot" />

                THE NEXT POSSIBILITY
              </div>
            </ScrollReveal>

            <KineticHeading
              as="h2"
              className="id-editorial-footer-heading"
              lines={[
                {
                  text: "GOOD IDEAS.",
                },
                {
                  text: "BETTER TOGETHER.",
                  outline: true,
                },
              ]}
              split="chars"
              align="left"
            />

            <ScrollReveal
              effect="fade"
              delay={0.1}
            >
              <p className="id-editorial-footer-description">
                Connecting people, opportunities and
                shared ambitions. Because meaningful
                work begins with the right connections.
              </p>
            </ScrollReveal>

            {!authLoading && (
              <ScrollReveal
                effect="slide"
                distance={24}
                delay={0.15}
              >
                <Magnetic
                  strength={0.2}
                  maxDistance={12}
                >
                  <Elastic
                    hoverScale={1.025}
                    pressScale={0.97}
                  >
                    <Link
                      to={primaryHref}
                      className="id-editorial-footer-primary"
                    >
                      {primaryLabel}

                      <ArrowRight
                        size={20}
                        aria-hidden="true"
                      />
                    </Link>
                  </Elastic>
                </Magnetic>
              </ScrollReveal>
            )}
          </div>

          <ScrollReveal
            className="id-editorial-footer-art-wrapper"
            effect="scale"
            duration={1.1}
          >
            <FooterArtwork />
          </ScrollReveal>
        </div>

        <div className="id-editorial-footer-navigation">
          <ScrollReveal
            className="id-editorial-footer-intro"
            effect="fade"
          >
            <Link
              to="/"
              className="id-editorial-footer-logo"
              aria-label="IDEADOCK home"
            >
              <img
                src="/logo.svg"
                alt=""
                width="42"
                height="42"
                loading="lazy"
                decoding="async"
              />

              <span>IDEADOCK.</span>
            </Link>

            <p>
              A platform for discovery,
              recruitment and collaboration.
            </p>

            <span className="id-editorial-footer-project">
              BUILT AS A BCA MINOR PROJECT
            </span>
          </ScrollReveal>

          <ScrollReveal
            effect="fade"
            delay={0.08}
          >
            <nav
              className="id-editorial-footer-nav-group"
              aria-label="Footer exploration"
            >
              <h3>EXPLORE</h3>

              {EXPLORE_LINKS.map((item) => (
                <FooterLink
                  key={item.href}
                  href={item.href}
                >
                  {item.label}
                </FooterLink>
              ))}
            </nav>
          </ScrollReveal>

          <ScrollReveal
            effect="fade"
            delay={0.14}
          >
            <nav
              className="id-editorial-footer-nav-group"
              aria-label="Footer account navigation"
            >
              <h3>YOUR ACCOUNT</h3>

              {accountLinks.map((item) => (
                <FooterLink
                  key={item.href}
                  href={item.href}
                >
                  {item.label}
                </FooterLink>
              ))}

              {!authLoading && !isAuthenticated && (
                <FooterLink href="/register/company">
                  Register a company
                </FooterLink>
              )}
            </nav>
          </ScrollReveal>

          <ScrollReveal
            effect="fade"
            delay={0.2}
          >
            <div className="id-editorial-footer-nav-group">
              <h3>KEEP EXPLORING</h3>

              <FooterLink href="/about#ideadock-about-team">
                Meet the creators
              </FooterLink>

              <FooterLink href="/jobs">
                Discover opportunities
              </FooterLink>

              <Magnetic
                strength={0.18}
                maxDistance={8}
              >
                <button
                  type="button"
                  className="id-editorial-footer-top-button"
                  onClick={handleBackToTop}
                >
                  Back to top

                  <ArrowUp
                    size={17}
                    aria-hidden="true"
                  />
                </button>
              </Magnetic>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal
          className="id-editorial-footer-wordmark-wrapper"
          effect="mask"
          direction="up"
          duration={1.1}
        >
          <div
            className="id-editorial-footer-wordmark"
            aria-hidden="true"
          >
            IDEADOCK<span>.</span>
          </div>
        </ScrollReveal>

        <div className="id-editorial-footer-bottom">
          <span>
            &copy; {year} IDEADOCK.
            All rights reserved.
          </span>

          <span className="id-editorial-footer-signature">
            <Asterisk
              size={16}
              aria-hidden="true"
            />

            IDEAS NEED PEOPLE.
          </span>

          <span>
            DISCOVER / CONNECT / COLLABORATE
          </span>
        </div>
      </div>
    </footer>
  );
}
