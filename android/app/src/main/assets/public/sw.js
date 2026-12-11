/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-5d155c7a'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "fab1cd9149174cc142d3313caf2eb35e"
  }, {
    "url": "pwa-512x512.png",
    "revision": "acdc8e0a9d9dd4146c58dcea854f9744"
  }, {
    "url": "pwa-192x192.png",
    "revision": "f49c6767353aadfa0d4f2c514949edea"
  }, {
    "url": "index.html",
    "revision": "f4c9c7b7228274c2756c6622952a1ce8"
  }, {
    "url": "icon.svg",
    "revision": "dd58082050452228599059e4f2b8c230"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "6750a128c90fa05c26aa2ea1a84605aa"
  }, {
    "url": "src/assets/images/vietnam_spring_blossom_1796980636043.jpg",
    "revision": "e46f54585a19d034498cffcff84ea1fb"
  }, {
    "url": "src/assets/images/vietnam_lotus_moon_1796980634311.jpg",
    "revision": "55e530c2e26e210e93511864e3315aba"
  }, {
    "url": "src/assets/images/vietnam_bamboo_winter_1796980634446.jpg",
    "revision": "e7cea5be992d80505fc06f8315d14e6f"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-C_epVuPS.js",
    "revision": null
  }, {
    "url": "assets/index-BrosVP2U.css",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "6750a128c90fa05c26aa2ea1a84605aa"
  }, {
    "url": "icon.svg",
    "revision": "dd58082050452228599059e4f2b8c230"
  }, {
    "url": "pwa-192x192.png",
    "revision": "f49c6767353aadfa0d4f2c514949edea"
  }, {
    "url": "pwa-512x512.png",
    "revision": "acdc8e0a9d9dd4146c58dcea854f9744"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "fab1cd9149174cc142d3313caf2eb35e"
  }, {
    "url": "manifest.webmanifest",
    "revision": "844c5cc47dcc211848bddbf28991b5e8"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/api\.open-meteo\.com\/.*/i, new workbox.NetworkFirst({
    "cacheName": "weather-api-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 20,
      maxAgeSeconds: 21600
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
