// Tests for the custom hooks
import { describe, it, expect, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import useDebounce from "../hooks/useDebounce";
import useFetch from "../hooks/useFetch";

describe("useDebounce", () => {
  it("waits before giving the new value", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: "d" },
    });

    rerender({ value: "dj" });
    expect(result.current).toBe("d"); // still the old value

    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(result.current).toBe("d");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe("dj");
  });

  it("ignores values that change quickly", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: "" },
    });

    rerender({ value: "d" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "dj" });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe(""); // timer was restarted
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("dj");
  });
});

describe("useFetch", () => {
  it("goes from loading to data", async () => {
    const fetcher = vi.fn().mockResolvedValue(["a", "b"]);
    const { result } = renderHook(() => useFetch(fetcher, []));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(["a", "b"]);
    expect(result.current.error).toBe("");
  });

  it("gives an error message when the request fails", async () => {
    const fetcher = vi.fn().mockRejectedValue({ code: "ERR_NETWORK", message: "Network Error" });
    const { result } = renderHook(() => useFetch(fetcher, []));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toMatch(/Cannot reach the server/);
    expect(result.current.data).toBeNull();
  });

  it("reload runs the request again", async () => {
    const fetcher = vi.fn().mockResolvedValue([]);
    const { result } = renderHook(() => useFetch(fetcher, []));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.reload());
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  });
});
