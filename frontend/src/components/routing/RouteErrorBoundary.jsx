import {
  Component,
} from "react";

import {
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import "./RouteLoading.css";

export default class RouteErrorBoundary
  extends Component {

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

  componentDidCatch(error, information) {
    console.error(
      "[IDEADOCK] Route rendering failed:",
      error,
      information
    );
  }

  componentDidUpdate(previousProps) {
    if (
      this.state.hasError &&
      previousProps.resetKey !==
        this.props.resetKey
    ) {
      this.setState({
        hasError: false,
      });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        className="id-route-error"
        aria-labelledby="id-route-error-title"
      >
        <div className="id-route-error-content">
          <div
            className="id-route-error-icon"
            aria-hidden="true"
          >
            <AlertCircle
              size={34}
              strokeWidth={1.7}
            />
          </div>

          <span className="id-route-error-eyebrow">
            IDEADOCK / RECOVERY
          </span>

          <h1 id="id-route-error-title">
            Unable to load this page.
          </h1>

          <p role="alert">
            Something went wrong while loading
            this part of IDEADOCK. Reload the
            page to try again, or return home.
          </p>

          <div className="id-route-error-actions">
            <button
              type="button"
              className="id-route-error-primary"
              onClick={this.handleReload}
            >
              <RefreshCw
                size={17}
                aria-hidden="true"
              />

              Reload page
            </button>

            <Link
              to="/"
              className="id-route-error-secondary"
            >
              <ArrowLeft
                size={17}
                aria-hidden="true"
              />

              Back to home
            </Link>
          </div>
        </div>
      </section>
    );
  }
}
