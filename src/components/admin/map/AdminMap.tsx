import { Platform } from "react-native";
import type { ComponentType } from "react";
import type { AdminMapProps } from "./AdminMap.types";

// Keep the browser-only Leaflet implementation out of native bundles.
export const AdminMap: ComponentType<AdminMapProps> = Platform.OS === "web"
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  ? require("./AdminMap.web").AdminMap
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  : require("./AdminMap.native").AdminMap;
