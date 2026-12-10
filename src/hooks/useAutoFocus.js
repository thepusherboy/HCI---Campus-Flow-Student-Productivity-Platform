import { useEffect, useRef } from "react";

// Returns a ref. Put it on an <input> (or button) and it gets focused
// as soon as it appears on the screen (when shouldFocus is true).
export default function useAutoFocus(shouldFocus = true) {
  const ref = useRef(null);

  useEffect(() => {
    if (shouldFocus && ref.current) {
      ref.current.focus();
    }
  }, [shouldFocus]);

  return ref;
}
