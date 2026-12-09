import { createContext, useContext } from "react";

export const RegionContext = createContext(null);

export const useRegion = () => useContext(RegionContext);
