// Waits for the user to stop typing before we use the new value.
// Example: user types "dance" -> 5 key presses, but only 1 search after the delay.
import { useEffect, useState } from "react";

function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);

    // if value changes again before the delay ends, the old timer is cancelled
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
