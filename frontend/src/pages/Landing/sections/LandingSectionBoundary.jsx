import { Component } from "react";

import { ArrowRight, Layers3 } from "lucide-react";

import { Link } from "react-router-dom";

export default class LandingSectionBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      failed: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  componentDidCatch(error, info) {
    console.error(
      `[IDEADOCK] Landing section failed: ${
        this.props.name || "Unknown section"
      }`,
      error,
      info,
    );
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }

    const {
      name = "IDEADOCK experience",
      description = "Explore opportunities and discover connected collaboration.",
      href = "/jobs",
      linkLabel = "Explore opportunities",
    } = this.props;

    return (
      <section className="id-landing-section-error" aria-label={name}>
        <div className="id-landing-error-icon" aria-hidden="true">
          <Layers3 size={36} strokeWidth={1.5} />
        </div>

        <span className="id-landing-error-label">IDEADOCK / EXPERIENCE</span>

        <h2>{name}</h2>

        <p>{description}</p>

        <Link to={href} className="id-landing-error-link">
          {linkLabel}

          <ArrowRight size={18} />
        </Link>

        <small>The interactive presentation is currently unavailable.</small>
      </section>
    );
  }
}
