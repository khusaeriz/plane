import { useContext } from "react";
import { StoreContext } from "@/lib/store-context";
import type { ICustomPropertiesStore } from "@/store/custom-properties.store";

export const useCustomProperties = (): ICustomPropertiesStore => {
  const context = useContext(StoreContext);
  if (context === undefined) throw new Error("useCustomProperties must be used within StoreProvider");
  return context.customProperties;
};
