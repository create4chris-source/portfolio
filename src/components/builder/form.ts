import type { BuilderState } from "@/lib/builder/model";
import type { Photos } from "@/lib/builder/storage";
import type { PortfolioContent } from "@/lib/config/types";

/** What every step gets: the data, and ways to change it. */
export interface Form {
  state: BuilderState;
  edit: (change: (draft: BuilderState) => void) => void;
  setContent: <K extends keyof PortfolioContent>(key: K, value: PortfolioContent[K]) => void;
  photos: Photos;
  addPhoto: (path: string, data: string) => void;
  /** Open another step, counted from 0. */
  goTo: (step: number) => void;
}
