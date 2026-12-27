import { createContext, useContext } from 'react';
import type { PosterOverrides } from './posters';

export interface PosterContextValue {
  overrides: PosterOverrides;
}

export const PosterContext = createContext<PosterContextValue>({ overrides: {} });

export function usePosterOverrides(): PosterOverrides {
  return useContext(PosterContext).overrides;
}
