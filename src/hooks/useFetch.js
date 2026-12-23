// Runs an api function and gives us the 3 states of a request:
// loading, error and data. Calling reload() runs it again.
import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";

function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // "ignore" stops an old request from changing the state
    // after a newer one was started (or the page was closed)
    let ignore = false;

    setLoading(true);
    setError("");

    fetcher()
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadCount]);

  const reload = useCallback(() => setReloadCount((n) => n + 1), []);

  return { data, loading, error, reload };
}

export default useFetch;
