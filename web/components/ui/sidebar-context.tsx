"use client";

import * as React from "react";

export const SidebarContext = React.createContext<{
  side: "left" | "right";
}>({ side: "left" });

