'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"flutter_bootstrap.js": "a6e75fd45dc759839954c32f76fb00be",
"version.json": "f446ac0c85bfce1bfff1dcac554d7761",
"index.html": "1c39f538fe5e16b97423ad9ca077eae7",
"/": "1c39f538fe5e16b97423ad9ca077eae7",
"main.dart.js": "132653def479f7a1a3e362cbe44d5b98",
"flutter.js": "383e55f7f3cce5be08fcf1f3881f585c",
"favicon.png": "1e68c77e7bec14bb16ec6d45649319a1",
"icons/Icon-192.png": "ac9a721a12bbc803b44f645561ecb1e1",
"icons/Icon-maskable-192.png": "c457ef57daa1d16f64b27b786ec2ea3c",
"icons/Icon-maskable-512.png": "301a7604d45b3e739efc881eb04896ea",
"icons/Icon-512.png": "96e752610906ba2a93c65f8abe1645f1",
"manifest.json": "084ea48834f14c5fbbba0ace159f678e",
"assets/images/ic_google.png": "b8369ed6fd579c4dae75612d9f197826",
"assets/images/divider_image.png": "6434776a023bde99b2cf0ebefa87c0cd",
"assets/images/ic_youtube.png": "7e903fcddd9ef0ba815139523452f4ae",
"assets/images/taxi.png": "c3b0fcc2638c2a512624736129237528",
"assets/images/footer_image.jpg": "a43d960d25ab81a8886a9dcdb8d8ebb7",
"assets/images/ic_linkedin.png": "231ca1e0bf69ac10126eacd0600fd91d",
"assets/images/profile_image.jpg": "22e1f3e8ae955a161bccf6a2059e7541",
"assets/images/phone_mockups.png": "75a35af532970846435a30998afe9f84",
"assets/images/bg_image.jpg": "90e919cc26f40d913fca0717805ca1df",
"assets/images/ic_faceBook.png": "949ddc64346bd379b52838648853b544",
"assets/images/ic_accepted.png": "bb4258d0c653f474d1340a1c41ff436c",
"assets/images/ic_twitter.png": "dc7cebd2bc17e7975f0cd4214fb8c0c1",
"assets/images/app_logo_white.png": "ef58b3e8c8f75f410145e238430ca88b",
"assets/images/placeholder.jpg": "0d76c36102ab7301fb582fe101acb506",
"assets/images/ic_instagram.png": "71137ac9db45d67b36ff656baedda904",
"assets/images/icons/ic_completed.png": "67558a25e8bac49158b2423fe7924f4b",
"assets/images/icons/ic_cash_ride.png": "9629eade858c3e008a672bc52fb5e4d3",
"assets/images/icons/ic_wallet_ride.png": "9a1c71d06308605ee9bdc0f860d229e9",
"assets/images/icons/ic_accepted.png": "bb4258d0c653f474d1340a1c41ff436c",
"assets/images/icons/ic_card_ride.png": "e21eb0ddb989bacb760447a72cdb0e99",
"assets/images/icons/ic_ride.png": "da46c9f9d1cac61912ca0a2ed4c4b3dc",
"assets/images/icons/ic_canceled.png": "2e165efee61e74f4578a42c360c238f9",
"assets/images/icons/ic_arriving.png": "f7bb71d529471853e9280759b43a500b",
"assets/images/icons/ic_arrived.png": "09cd904e67263f65eaa2388a9d679f85",
"assets/images/icons/ic_new_ride_requested.png": "4a9257c1300a44c6742447f0958dfe5d",
"assets/images/icons/ic_card_ride_earning.png": "5e7b6089794fbff5f7c8a0ff0fa5dfc7",
"assets/images/icons/in_progress.png": "8662823da4de13f2edbe3b3ca7596b5b",
"assets/images/app_logo.jpg": "c2363bb4e6f41804598efef3db739ae7",
"assets/images/ic_email.png": "cbc990d61591a7c97f52c610e7abdea4",
"assets/images/ic_arriving.png": "f7bb71d529471853e9280759b43a500b",
"assets/images/play_store.png": "bdde9d7e48fb8dffff42c8a84dc9c50d",
"assets/images/profile_border.png": "2dbe1db72d175a11e8db594198b25434",
"assets/images/taxi_image.jpg": "95ea563d9c9063ffe1e96abfa62a4b07",
"assets/images/ic_arrived.png": "09cd904e67263f65eaa2388a9d679f85",
"assets/images/choose_us_bg.jpg": "1a5316d90032286821af521ee1b82f64",
"assets/images/app_store.png": "397d5adba294b97925527511673c3930",
"assets/AssetManifest.json": "7251e9659a30bf60983796054c786599",
"assets/NOTICES": "54392241a6773c3275a32e2baa83930c",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/AssetManifest.bin.json": "cb62c591ece675b938502ec198a375b0",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "e986ebe42ef785b27164c36a9abc7818",
"assets/packages/fluttertoast/assets/toastify.js": "56e2c9cedd97f10e7e5f1cebd85d53e3",
"assets/packages/fluttertoast/assets/toastify.css": "a85675050054f179444bc5ad70ffc635",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/AssetManifest.bin": "8b6de40c6b81e834022d4412c16f5dd9",
"assets/fonts/MaterialIcons-Regular.otf": "76877024b6f68dc0ddaa481024923068",
"assets/assets/builder.json": "1dfe9170bfb50b582e853074c06cef4f",
"canvaskit/skwasm.js": "5d4f9263ec93efeb022bb14a3881d240",
"canvaskit/skwasm.js.symbols": "c3c05bd50bdf59da8626bbe446ce65a3",
"canvaskit/canvaskit.js.symbols": "74a84c23f5ada42fe063514c587968c6",
"canvaskit/skwasm.wasm": "4051bfc27ba29bf420d17aa0c3a98bce",
"canvaskit/chromium/canvaskit.js.symbols": "ee7e331f7f5bbf5ec937737542112372",
"canvaskit/chromium/canvaskit.js": "901bb9e28fac643b7da75ecfd3339f3f",
"canvaskit/chromium/canvaskit.wasm": "399e2344480862e2dfa26f12fa5891d7",
"canvaskit/canvaskit.js": "738255d00768497e86aa4ca510cce1e1",
"canvaskit/canvaskit.wasm": "9251bb81ae8464c4df3b072f84aa969b",
"canvaskit/skwasm.worker.js": "bfb704a6c714a75da9ef320991e88b03"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
