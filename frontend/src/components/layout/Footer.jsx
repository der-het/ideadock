import {
  useLocation,
} from "react-router-dom";

import StandardFooter from
  "./StandardFooter";

import EditorialFooter from
  "./EditorialFooter";

import {
  isEditorialRoute,
} from "./navigation/navigationData";

export default function Footer() {
  const {
    pathname,
  } = useLocation();

  if (isEditorialRoute(pathname)) {
    return <EditorialFooter />;
  }

  return <StandardFooter />;
}
