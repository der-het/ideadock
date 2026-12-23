import { Component } from "react";

import { AlertCircle, RefreshCw } from "lucide-react";

export default class AboutSectionBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error(
      `[IDEADOCK About] Section failed: ${
        this.props.label || "Unknown section"
      }`,
      error,
      errorInfo,
    );
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        className="id-about-section-error"
        aria-label={this.props.label || "About section"}
      >
        <div className="id-about-section-error-inner">
          <div className="id-about-section-error-icon" aria-hidden="true">
            <AlertCircle size={30} strokeWidth={1.5} />
          </div>

          <span className="id-about-section-error-eyebrow">
            IDEADOCK / EXPERIENCE
          </span>

          <h2>This section couldn't load.</h2>

          <p>
            The rest of the About page is still available. Reload the page to
            try loading this section again.
          </p>

          <button
            type="button"
            className="id-about-section-retry"
            onClick={() => {
              window.location.reload();
            }}
          >
            <RefreshCw size={17} aria-hidden="true" />
            Reload page
          </button>
        </div>
      </section>
    );
  }
}
