// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv, PluginOption, UserConfig } from "vite";

const lovableConfig = defineConfig({
  vite: {
    resolve: {
      tsconfigPaths: true,
    },
    build: {
      sourcemap: false,
      reportCompressedSize: false,
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "@tanstack/react-router",
        "@tanstack/react-query",
        "lucide-react",
        "clsx",
        "tailwind-merge",
      ],
    },
    server: {
      fs: {
        strict: false,
      },
      warmup: {
        clientFiles: [
          "./src/routes/__root.tsx",
          "./src/routes/index.tsx",
          "./src/components/site/PublicShell.tsx",
          "./src/styles.css",
        ],
      },
      proxy: {
        "/api": {
          target: "http://localhost:5002",
          changeOrigin: true,
        },
      },
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

function stripTsconfigPathsPlugin(plugins: PluginOption[] = []): PluginOption[] {
  return plugins.flatMap((entry) => {
    if (Array.isArray(entry)) {
      return [stripTsconfigPathsPlugin(entry)];
    }
    if (entry && typeof entry === "object" && "name" in entry && entry.name === "vite-tsconfig-paths") {
      return [];
    }
    return [entry];
  });
}

export default async function viteConfig(configEnv: ConfigEnv): Promise<UserConfig> {
  const resolved = typeof lovableConfig === "function" ? await lovableConfig(configEnv) : lovableConfig;
  return {
    ...resolved,
    resolve: {
      ...resolved.resolve,
      tsconfigPaths: true,
    },
    plugins: stripTsconfigPathsPlugin(resolved.plugins as PluginOption[]),
  };
}
