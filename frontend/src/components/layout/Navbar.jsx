import { useLocation } from "react-router-dom";

import StandardNavbar from "./StandardNavbar";

import EditorialNavbar from "./EditorialNavbar";

import { isEditorialRoute } from "./navigation/navigationData";

export default function Navbar(props) {
  const { pathname } = useLocation();

  if (isEditorialRoute(pathname)) {
    return <EditorialNavbar {...props} />;
  }

  return <StandardNavbar {...props} />;
}
