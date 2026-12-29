import { useEffect, useState } from "react";
import { Nav } from "@tekindar/styles";

const items = [
  { href: "#recipes", label: "recipes" },
  { href: "#pantry", label: "pantry" },
  { href: "#about", label: "about" },
];

export default function AppNav() {
  const [current, setCurrent] = useState("#recipes");

  useEffect(() => {
    const update = () => setCurrent(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return <Nav items={items} current={current} />;
}
