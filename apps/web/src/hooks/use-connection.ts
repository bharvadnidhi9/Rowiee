"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";

export type ConnectionState = "checking" | "connected" | "degraded" | "offline";

export type Status = {
  status: string;
  service: string;
  version: string;
  database: boolean;
  ai_configured: boolean;
  ai_provider: string;
  model: string;
};

export function useConnection() {
  const query = useQuery<Status>({
    queryKey: ["status"],
    queryFn: async () => (await unwrap(api.GET("/api/status"))) as Status,
    retry: 1,
    retryDelay: 2000,
    refetchInterval: 10000,
  });

  let state: ConnectionState = "checking";
  if (query.isSuccess) state = query.data.database ? "connected" : "degraded";
  // React Query keeps retrying forever on status errors; expose the failure
  // immediately so the badge never shows stale "connected" data while the API is down.
  if (query.error || query.isError || query.isRefetchError) state = "offline";

  return { state, status: query.data, isLoading: query.isLoading, isError: query.isError, error: query.error };
}
