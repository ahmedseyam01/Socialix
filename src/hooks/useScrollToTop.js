import { useEffect } from "react";

/** Start the page at the top when it opens */
export default function useScrollToTop() {
  useEffect(() => {
    // Braces matter: some browsers return a Promise from scrollTo, and an effect
    // must return nothing or a cleanup function
    window.scrollTo(0, 0);
  }, []);
}
