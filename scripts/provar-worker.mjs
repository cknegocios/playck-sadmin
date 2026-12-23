/**
 * ADR-034 — o site empacotado para a Cloudflare, dentro do `workerd`: toda
 * página do build tem de abrir. Uso: `node scripts/provar-worker.mjs <url>`,
 * depois de `opennextjs-cloudflare build` e com o `wrangler dev` no ar.
 *
 * **Arquivo idêntico em `admin`, `cliente` e `sadmin`** (ADR-001).
 */
import { readdirSync, readFileSync } from "node:fs";

const base = process.argv[2];
const ler = (arquivo) => JSON.parse(readFileSync(`.next/${arquivo}`, "utf8"));
let falhas = 0;
const conferir = (nome, ok, detalhe) => {
  if (!ok) falhas++;
  console.log(`${ok ? "OK    " : "FALHOU"} ${nome} ${detalhe}`);
};

const { staticRoutes, dynamicRoutes } = ler("routes-manifest.json");
const paginas = [...staticRoutes, ...dynamicRoutes]
  .map((r) => r.page.replace(/\[[^\]]+\]/g, "00000000-0000-4000-8000-000000000000"))
  .filter((p) => !p.startsWith("/_"));
for (const pagina of paginas) {
  const r = await fetch(base + pagina, { redirect: "manual" });
  const corpo = await r.text();
  const tipo = r.headers.get("content-type") ?? "";
  // Redirecionamento só vale para dentro do próprio site.
  const destino = r.headers.get("location");
  const interno = destino && new URL(destino, base).origin === new URL(base).origin;
  const inteira = !tipo.includes("text/html") || corpo.includes("/_next/static/");
  conferir(pagina, (r.status === 200 && corpo && inteira) || interno, `${r.status} ${tipo} ${destino ?? ""}`);
}
conferir("páginas encontradas", paginas.length > 4, String(paginas.length));

const inexistente = await fetch(`${base}/nao-existe-mesmo`);
conferir("endereço inexistente é 404", inexistente.status === 404, String(inexistente.status));

const pasta = ".open-next/assets/_next/static/chunks";
const js = readdirSync(pasta).find((f) => f.endsWith(".js"));
const arquivo = await fetch(`${base}/_next/static/chunks/${js}`);
const cache = arquivo.headers.get("cache-control") ?? "";
conferir("código do site com cache longo", arquivo.status === 200 && cache.includes("immutable"), cache);

const sw = await fetch(`${base}/sw.js`);
const cacheDoSw = sw.headers.get("cache-control") ?? "";
conferir("sw.js atualiza sempre", sw.status === 200 && !/immutable|max-age=[1-9]/.test(cacheDoSw), cacheDoSw);

process.exit(falhas ? 1 : 0);
