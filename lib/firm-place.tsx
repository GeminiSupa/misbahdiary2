"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { IN_PAKISTAN, withMoney, type FirmPlace } from "@/lib/place";

const Place = createContext<FirmPlace>(IN_PAKISTAN);
export const FirmPlaceProvider = ({ value, children }: { value: FirmPlace; children: ReactNode }) => <Place.Provider value={value}>{children}</Place.Provider>;

/** Import it from "#firm-place", which also works in Server Components. */
export function useFirmPlace() {
  const place = useContext(Place);
  return useMemo(() => withMoney(place), [place]);
}
