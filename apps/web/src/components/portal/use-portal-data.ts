"use client";

import * as React from "react";

import { api, ApiError } from "@/lib/api-client";

type State<T> = { data: T | null; error: string | null; loading: boolean };

/**
 * Fetches an authenticated portal endpoint (`{ data }` envelope) via the shared
 * API client, which attaches the JWT. Handles loading + error state.
 */
export function usePortalData<T>(path: string): State<T> {
  const [state, setState] = React.useState<State<T>>({
    data: null,
    error: null,
    loading: true,
  });

  React.useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true }));
    api
      .get<{ data: T }>(path)
      .then((res) => {
        if (active) setState({ data: res.data, error: null, loading: false });
      })
      .catch((e) => {
        if (!active) return;
        const error =
          e instanceof ApiError ? e.message : "Couldn't load this data.";
        setState({ data: null, error, loading: false });
      });
    return () => {
      active = false;
    };
  }, [path]);

  return state;
}
