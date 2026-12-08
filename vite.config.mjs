
import path from "node:path";

import vue from "@vitejs/plugin-vue";
import vueI18n from "@intlify/unplugin-vue-i18n/vite";
import { VitePWA } from "vite-plugin-pwa";
import { getLastCommit } from "git-last-commit";
import { defineConfig } from "vite";

import packageJson from "./package.json" with { type: "json" };

export default async function ({ mode }) {
    const isProduction = mode === "production";
    const isElectron = process.env.IS_ELECTRON === "true";

    // Output directories
    const webOutDir = "dist/web";
    const electronOutDir = "dist/electron";

    const lastCommit = await new Promise((resolve, reject) =>
        getLastCommit((err, commit) => {
            if (err != null) reject(err);
            else resolve(commit);
        })
    );

    const contentSecurityPolicy = [
        "default-src 'self'",
        "connect-src 'self' " +
            [
                "grpc-web.testnet.myhbarwallet.com",
                "grpc-web.previewnet.myhbarwallet.com",
                "grpc-web.myhbarwallet.com",
                "api.coingecko.com",
                "mainnet-public.mirrornode.hedera.com",
                "testnet.mirrornode.hedera.com",
                "previewnet.mirrornode.hedera.com",
                "node01-00-grpc.swirlds.com",
                "testnet-node00-00-grpc.hedera.com",
                "testnet-node01-00-grpc.hedera.com",
                "testnet-node02-00-grpc.hedera.com",
                "testnet-node03-00-grpc.hedera.com",
                "testnet-node04-00-grpc.hedera.com",
                "testnet-node05-00-grpc.hedera.com",
                "testnet-node06-00-grpc.hedera.com",
                "node00.swirldslabs.com",
                "node01.swirldslabs.com",
                "node02.swirldslabs.com",
                "node03.swirldslabs.com",
                "node04.swirldslabs.com",
                "node05.swirldslabs.com",
                "node06.swirldslabs.com",
                "node07.swirldslabs.com",
                "node08.swirldslabs.com",
                "node09.swirldslabs.com",
                "node10.swirldslabs.com",
                "node11.swirldslabs.com",
                "node12.swirldslabs.com",
                "node13.swirldslabs.com",
                "node14.swirldslabs.com",
                "node15.swirldslabs.com",
                "node16.swirldslabs.com",
                "node17.swirldslabs.com",
                "node18.swirldslabs.com",
                "node19.swirldslabs.com",
                "node20.swirldslabs.com",
                "node21.swirldslabs.com",
                "node22.swirldslabs.com",
                "node23.swirldslabs.com",
                "node24.swirldslabs.com",
                "node25.swirldslabs.com",
                "node26.swirldslabs.com",
                "node27.swirldslabs.com",
                "node28.swirldslabs.com",
                "node29.swirldslabs.com",
                "node30.swirldslabs.com",
                "node31.swirldslabs.com",
                "node32.swirldslabs.com",
                "node33.swirldslabs.com",
                "node34.swirldslabs.com",
                "node35.swirldslabs.com",
                "node36.swirldslabs.com",
                "node37.swirldslabs.com",
                "node38.swirldslabs.com",
                "node39.swirldslabs.com",
                "previewnet-node00-00-grpc.hedera.com:443",
                "previewnet-node01-00-grpc.hedera.com:443",
                "previewnet-node02-00-grpc.hedera.com:443",
                "previewnet-node03-00-grpc.hedera.com:443",
                "previewnet-node04-00-grpc.hedera.com:443",
                "previewnet-node05-00-grpc.hedera.com:443",
                "previewnet-node06-00-grpc.hedera.com:443"
            ].join(" "),
        "font-src 'self' data:",
        // Vite inlines small assets (such as the icon SVGs) as data: URIs
        "img-src 'self' data:",
        isProduction ? "style-src 'self'" : "style-src 'self' 'unsafe-inline'",
    ];

    return defineConfig({
        base: isElectron ? "./" : "/",
        plugins: [
            {
                name: "inject-content-security-policy",
                transformIndexHtml: (html) =>
                    html.replaceAll(
                        "<%= contentSecurityPolicy %>",
                        contentSecurityPolicy.join("; ")
                    ),
            },
            vue(),
            vueI18n({
                include: path.resolve(import.meta.dirname, "./locales/**"),
            }),
            VitePWA({
                workbox: {
                    // Vite 8 emits a single ~2.4 MB entry chunk
                    maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
                },
            })
        ],
        resolve: {
            alias: {
                "vue-i18n": "vue-i18n/dist/vue-i18n.runtime.esm-bundler.js",
            },
        },
        optimizeDeps: {
            exclude: ["path", "electron-window-state"],
            include: ["long"],
        },
        define: {
            __TEST__: !isProduction,
            __APP_VERSION__: JSON.stringify(packageJson.version),
            __APP_LAST_COMMIT_SHORT_HASH__: JSON.stringify(
                lastCommit.shortHash
            ),
        },
        server: {
            port: 3000,
        },
        build: {
            outDir: isElectron ? electronOutDir : webOutDir,
        },
    });
}
