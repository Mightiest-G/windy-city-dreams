import type { Plugin } from "vite";
export declare const APP_ENV_ROUTE: string;
export declare function appEnvPayload(env?: Record<string, string | undefined>): Record<string, string>;
export declare function appEnvPlugin(): Plugin;
export default appEnvPlugin;
