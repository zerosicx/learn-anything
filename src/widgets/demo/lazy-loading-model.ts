export type ModuleState = "pending" | "loading" | "loaded" | "deferred";
export type LoadStrategy = "eager" | "lazy";

interface AppModule {
  name: string;
  sizeKb: number;
  /** Needed to show the first page. */
  critical: boolean;
}

export const MODULES: readonly AppModule[] = [
  { name: "app-shell.js", sizeKb: 45, critical: true },
  { name: "home-page.js", sizeKb: 22, critical: true },
  { name: "chart-panel.js", sizeKb: 180, critical: false },
  { name: "pdf-exporter.js", sizeKb: 95, critical: false },
  { name: "settings-page.js", sizeKb: 38, critical: false },
  { name: "admin-panel.js", sizeKb: 62, critical: false },
  { name: "video-player.js", sizeKb: 120, critical: false },
];

/** How long each simulated download takes before the page is ready. */
export const LOAD_DURATION_MS: Record<LoadStrategy, number> = {
  eager: 2000,
  lazy: 800,
};

export interface LoadSimulation {
  states: ModuleState[];
  status: string;
}

function totalKb(modules: readonly AppModule[]): number {
  return modules.reduce((sum, module) => sum + module.sizeKb, 0);
}

const allKb = totalKb(MODULES);
const criticalKb = totalKb(MODULES.filter((module) => module.critical));

export function idleLoad(): LoadSimulation {
  return { states: MODULES.map(() => "pending"), status: "" };
}

export function startLoad(strategy: LoadStrategy): LoadSimulation {
  if (strategy === "eager") {
    return {
      states: MODULES.map(() => "loading"),
      status: `Downloading all ${String(MODULES.length)} modules at once...`,
    };
  }
  return {
    states: MODULES.map((module) => (module.critical ? "loading" : "deferred")),
    status: `Loading only the critical modules (${String(criticalKb)} KB)...`,
  };
}

export function finishLoad(strategy: LoadStrategy): LoadSimulation {
  if (strategy === "eager") {
    return {
      states: MODULES.map(() => "loaded"),
      status: `All ${String(allKb)} KB loaded up front. The page was ready only once every module had downloaded.`,
    };
  }
  return {
    states: MODULES.map((module) => (module.critical ? "loaded" : "deferred")),
    status: `Page ready with only ${String(criticalKb)} KB loaded. The rest download when they are needed.`,
  };
}
