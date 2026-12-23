import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// As páginas prontas saem dos próprios arquivos do site. Nenhuma usa
// `revalidate`, que este cache não atende.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
