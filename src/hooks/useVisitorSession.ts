import { useEffect } from "react";
import { initVisitorStep, pingVisitor } from "@/api/visitorSession";

export function useVisitorSession(step: string) {

  useEffect(() => {
    void initVisitorStep(step);
  }, [step]);

  useEffect(() => {
    pingVisitor();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") void pingVisitor();
    }, 4_000);

    const onVisible = () => {
      if (document.visibilityState === "visible") void pingVisitor();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
