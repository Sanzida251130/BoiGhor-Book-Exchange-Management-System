import { useLayoutEffect } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Marketing URL `/register` — opens the existing auth screen on the register tab.
 */
export default function Register() {
  const navigate = useNavigate();

  useLayoutEffect(() => {
    navigate(
      { pathname: "/login", hash: "#register" },
      { replace: true, state: { from: "/browse" } }
    );
  }, [navigate]);

  return null;
}
