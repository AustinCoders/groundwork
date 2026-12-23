import { useEffect, useState } from "react";

export function useSpaceHeld() {
  const [spaceHeld, setSpaceHeld] = useState(false);
  useEffect(() => {
    const release = () => setSpaceHeld(false);
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, []);
  return [spaceHeld, setSpaceHeld] as const;
}
