export const config = { mode: "strict" } as const;

export type Mode = (typeof config)["mode"];
