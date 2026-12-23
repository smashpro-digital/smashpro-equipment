import { publicEquipmentIndexRow } from "./src/domain/publicEquipmentIndex";
import { canonicalPassports } from "./src/data/passportRecords";
import { projectPassportPublicRecord } from "./src/domain/passportAutomation";
import { validatePassportIdentities } from "./src/domain/passportIdentity";
import { cpSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { equipment } from "./src/data/equipment";
import { mzigoStatusLabel, mzigoStatusDetail } from "./src/data/mzigoPassport";
import { attachments } from "./src/data/attachments";
import { workwearCategory, workwearModels } from "./src/data/workwear";
import { currentWorkwearRelease } from "./src/workwear/releaseState";
import { passportPublicPlugin } from "./scripts/passport-public-plugin";

validatePassportIdentities(equipment);

const projectDirectory = dirname(fileURLToPath(import.meta.url));

// Workwear publication state (src/workwear/releaseState.ts). While held, production
// builds exclude canonical SP-WRK model IDs, historical development references, retired
// WWR proposals, the shared procurement reference and the /workwear/ route. Once the
// owner approves the development-stage release (or in the never-deployed rehearsal
// build), only the retired WWR proposals and the private procurement key stay blocked.
const workwearRelease = currentWorkwearRelease();
const outputDirectoryName = workwearRelease.rehearsal ? "dist-workwear-rehearsal" : "dist";
const alwaysPrivateWorkwear = /sp-(?:wwr-|proc-ww-)/i;
const heldWorkwear = workwearRelease.public
  ? alwaysPrivateWorkwear
  : /sp-(?:fieldvest-27|servicevest-27|wrk-|wwr-|proc-ww-)|\/workwear\//i;
const buildPassports = canonicalPassports.filter(p => !heldWorkwear.test(p.asset.id) && !heldWorkwear.test(p.asset.public_path));

const textBuildArtifact = /(?:\.(?:html?|json|js|mjs|cjs|css|map|svg|xml|txt|webmanifest)|(?:^|[/\\])\.htaccess)$/i;

function assertNoHeldWorkwearStaticOutput(outputDirectory: string): void {
  for (const path of readdirSync(outputDirectory, { recursive: true, encoding: "utf8" })) {
    if (heldWorkwear.test(path)) throw Error(`Unapproved workwear in static output: ${path}`);
    const candidate = resolve(outputDirectory, path);
    if (textBuildArtifact.test(path) && statSync(candidate).isFile() && heldWorkwear.test(readFileSync(candidate, "utf8"))) {
      throw Error(`Unapproved workwear in static output contents: ${path}`);
    }
  }
}


function preserveEquipmentMedia(): Plugin {
  let isBuild = false;
  return {
    name: "preserve-equipment-media",
    configResolved(config) { isBuild = config.command === "build"; },
    transformIndexHtml(html) {
      return html.replaceAll("__MZIGO_STATUS_DESCRIPTION__", `${mzigoStatusLabel}. ${mzigoStatusDetail}`);
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const prefix = "/equipment/images/";
        if (!request.url?.startsWith(prefix)) return next();
        const filename = decodeURIComponent(request.url.slice(prefix.length).split("?")[0]);
        const imagesDirectory = resolve(projectDirectory, "images");
        const candidate = resolve(imagesDirectory, filename);
        if (dirname(candidate) !== imagesDirectory || !existsSync(candidate)) return next();
        const contentTypes: Record<string, string> = { ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };
        response.setHeader("Content-Type", contentTypes[extname(candidate).toLowerCase()] ?? "application/octet-stream");
        createReadStream(candidate).pipe(response);
      });
    },
    generateBundle(_options, bundle) {
      if (!isBuild) return;
      for (const [name, artifact] of Object.entries(bundle)) {
        if (heldWorkwear.test(name) || (artifact.type === "chunk" && heldWorkwear.test(artifact.code))) {
          throw Error(`Unapproved workwear in build artifact: ${name}`);
        }
      }
    },
    closeBundle() {
      if (!isBuild) return;
      const outputRoot = resolve(projectDirectory, outputDirectoryName);
      const output = resolve(outputRoot, "images");
      mkdirSync(output, { recursive: true });
      cpSync(resolve(projectDirectory, "images"), output, {
        recursive: true,
        filter: (source) => !heldWorkwear.test(source.slice(projectDirectory.length)),
      });
      cpSync(
        resolve(projectDirectory, "public/equipment/images/sp-pcm-001"),
        resolve(output, "sp-pcm-001"),
        { recursive: true },
      );
      cpSync(
        resolve(projectDirectory, "public/equipment/images/sp-gari-26e-concept.png"),
        resolve(output, "sp-gari-26e-concept.png"),
      );

      // Production is a static Apache host without an SPA catch-all. Emit a
      // physical index for every public attachment passport URL so direct loads,
      // refreshes, QR scans, and crawlers reach React before route matching.
      const shellIndex = resolve(outputRoot, "index.html");
      if (existsSync(shellIndex)) {
        for (const attachment of attachments) {
          const attachmentRoute = resolve(outputRoot, "attachments", attachment.slug);
          mkdirSync(attachmentRoute, { recursive: true });
          cpSync(shellIndex, resolve(attachmentRoute, "index.html"));
        }
        // Released Workwear: the collection landing page and one Passport per model.
        if (workwearRelease.public) {
          const workwearRoot = resolve(outputRoot, workwearCategory.landingPath.replace(/^\/|\/$/g, ""));
          mkdirSync(workwearRoot, { recursive: true });
          cpSync(shellIndex, resolve(workwearRoot, "index.html"));
          for (const model of workwearModels) {
            const modelRoute = resolve(outputRoot, model.publicPath.replace(/^\/|\/$/g, ""));
            mkdirSync(modelRoute, { recursive: true });
            cpSync(shellIndex, resolve(modelRoute, "index.html"));
          }
        }
      }

      const publicIndex = {
        version: 1,
        generated_at: new Date().toISOString(),
        equipment: equipment.map(item => {
          const canonical = canonicalPassports.find(p => p.asset.id === item.fleetId && p.build.renderer === 'generic');
          return publicEquipmentIndexRow(item, canonical ? projectPassportPublicRecord(canonical) : undefined);
        }),
      };
      writeFileSync(resolve(outputRoot, "equipment-index.json"), `${JSON.stringify(publicIndex, null, 2)}\n`, "utf8");
      // Check copied public files and their text contents, not just generated chunks and filenames.
      assertNoHeldWorkwearStaticOutput(outputRoot);
      if (heldWorkwear.test(JSON.stringify(publicIndex))) throw Error("Unapproved workwear in public index");
    },
  };
}

export default defineConfig(({ mode, command }) => {
  // Opt-in local preview: only the public shipment route is proxied.
  const env = loadEnv(mode, projectDirectory, "");
  const upstream = mode === "shipment-preview" ? env.SHIPMENT_PREVIEW_UPSTREAM : undefined;
  if (upstream && (new URL(upstream).protocol !== "https:" || new URL(upstream).origin !== upstream)) throw Error("Preview upstream must be an HTTPS origin");
  const proxy = upstream ? { "^/api/fleet/shipment/SP-ARDHI-26$": { target: upstream, changeOrigin: true } } : undefined;
  return {
  // Workwear: the local dev server always shows the navigation, landing page and
  // Passports; a build includes them only once released (src/workwear/releaseState.ts).
  define: { __SP_WORKWEAR_PREVIEW__: JSON.stringify(command !== "build" || workwearRelease.public) },
  server: { proxy },
  preview: { proxy },
  base: "/equipment/",
  plugins: [react(), passportPublicPlugin(command === "build" ? buildPassports : canonicalPassports), preserveEquipmentMedia()],
  build: {
    outDir: outputDirectoryName,
    emptyOutDir: true,
    rollupOptions: {
      input: {
        catalog: resolve(projectDirectory, "index.html"),
        ardhi: resolve(projectDirectory, "sp-ardhi-26.html"),
        mzigo: resolve(projectDirectory, "sp-mzigo-26.html"),
        umba: resolve(projectDirectory, "sp-umba-26.html"),
        liftmate: resolve(projectDirectory, "sp-liftmate-27.html"),
        huduma: resolve(projectDirectory, "sp-huduma-27.html"),
        bebaDump: resolve(projectDirectory, "sp-beba-dp-hd-26.html"),
        bebaUtility: resolve(projectDirectory, "sp-beba-ut-ld-26.html"),
        nyasi: resolve(projectDirectory, "sp-nyasi-26.html"),
        mediaCamera: resolve(projectDirectory, "sp-med-cam-001.html"),
        shelleyesEvaluation: resolve(projectDirectory, "shelleyes-s7p-evaluation.html"),
        shelleyesFieldStudy: resolve(projectDirectory, "shelleyes-s7p-field-study.html"),
        golfCartTechBuild: resolve(projectDirectory, "golf-cart-tech-build.html"),
        productCatalog: resolve(projectDirectory, "catalog/index.html"),
        powerControlModuleCatalog: resolve(projectDirectory, "catalog/sp-pcm-001/index.html"),
        mzigo27eCatalog: resolve(projectDirectory, "catalog/sp-mzigo-27e/index.html"),
        liveVestCatalog: resolve(projectDirectory, "catalog/sp-livevest-01/index.html"),
        powerControlModuleLegacyRedirect: resolve(projectDirectory, "sp-pcm-001.html"),
        admin: resolve(projectDirectory, "admin.html"),
      },
    },
  },
};
});
