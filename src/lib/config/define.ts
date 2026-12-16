import type { PortfolioConfig } from "./types";

/**
 * Wraps your config so your editor can autocomplete fields and catch typos.
 * It returns the config unchanged.
 */
export function definePortfolio(config: PortfolioConfig): PortfolioConfig {
  return config;
}
