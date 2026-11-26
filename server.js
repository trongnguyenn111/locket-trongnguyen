const express = require("express");
const sharp = require("sharp");
const multer = require("multer");

sharp.cache({ memory: 128, files: 20, items: 100 });
sharp.concurrency(4);

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_SIZE = 1080;
const JPEG_QUALITY = 88;

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});

// ============================================================================
// 1. PHỤC VỤ SCRIPT SHADOWROCKET (TỰ ĐỘNG NHẬN DIỆN TÊN MIỀN SERVER)
// ============================================================================
app.get("/js/Locket_Filters.js", (req, res) => {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const fullEndpoint = `https://${host}/generateFilteredImage`;
  res.set("Content-Type", "application/javascript; charset=utf-8");
  res.send(`
    (function () {
      const headers = Object.assign({}, $request.headers || {});
      delete headers["Host"];
      delete headers["host"];
      headers["X-Forwarded-From"] = "Locket-TrongNguyen-DazzCam";
      $done({ url: "${fullEndpoint}", headers: headers, body: $request.body });
    })();
  `);
});

app.get("/js/dazzcam_inject.js", (req, res) => {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const baseUrl = `https://${host}`;
  res.set("Content-Type", "application/javascript; charset=utf-8");
  res.send(`
    (function () {
      let rawBody = $response && $response.body ? $response.body : null;
      if (!rawBody) { $done({}); return; }

      const DAZZ_CATEGORY_META = {
        id: "dazz_cam_collection",
        category_id: "dazz_cam_collection",
        name: "Dazz Cam by Trọng Nguyên 🎞️",
        title: "Dazz Cam by Trọng Nguyên 🎞️",
        icon_url: "https://i.ibb.co/vC8b93Ld/ig.png",
        is_enabled: true,
        is_new: true,
        priority: 1
      };

      const DAZZ_FILTERS = [
        { id: "dazz_cpm35", filter_id: "dazz_cpm35", name: "CPM35", title: "CPM35", subtitle: "Kodak ColorPlus 200", category_id: "dazz_cam_collection", category: "Dazz Cam by Trọng Nguyên 🎞️", icon_url: "https://i.ibb.co/vC8b93Ld/ig.png", thumbnail_url: "https://i.ibb.co/vC8b93Ld/ig.png", is_premium: false, is_gold: false, enabled: true, type: "ai_filter", endpoint: "${baseUrl}/generateFilteredImage", sort_order: 1 },
        { id: "dazz_classic_u", filter_id: "dazz_classic_u", name: "Classic U", title: "Classic U", subtitle: "Fujifilm Superia 400", category_id: "dazz_cam_collection", category: "Dazz Cam by Trọng Nguyên 🎞️", icon_url: "https://i.ibb.co/vC8b93Ld/ig.png", thumbnail_url: "https://i.ibb.co/vC8b93Ld/ig.png", is_premium: false, is_gold: false, enabled: true, type: "ai_filter", endpoint: "${baseUrl}/generateFilteredImage", sort_order: 2 },
        { id: "dazz_d_half", filter_id: "dazz_d_half", name: "D Half", title: "D Half", subtitle: "Half Frame 2x", category_id: "dazz_cam_collection", category: "Dazz Cam by Trọng Nguyên 🎞️", icon_url: "https://i.ibb.co/vC8b93Ld/ig.png", thumbnail_url: "https://i.ibb.co/vC8b93Ld/ig.png", is_premium: false, is_gold: false, enabled: true, type: "ai_filter", endpoint: "${baseUrl}/generateFilteredImage", sort_order: 3 },
        { id: "dazz_inst_c", filter_id: "dazz_inst_c", name: "Inst C", title: "Inst C", subtitle: "Polaroid / Instax", category_id: "dazz_cam_collection", category: "Dazz Cam by Trọng Nguyên 🎞️", icon_url: "https://i.ibb.co/vC8b93Ld/ig.png", thumbnail_url: "https://i.ibb.co/vC8b93Ld/ig.png", is_premium: false, is_gold: false, enabled: true, type: "ai_filter", endpoint: "${baseUrl}/generateFilteredImage", sort_order: 4 },
        { id: "dazz_135_ne", filter_id: "dazz_135_ne", name: "135 NE", title: "135 NE", subtitle: "CineStill 800T", category_id: "dazz_cam_collection", category: "Dazz Cam by Trọng Nguyên 🎞️", icon_url: "https://i.ibb.co/vC8b93Ld/ig.png", thumbnail_url: "https://i.ibb.co/vC8b93Ld/ig.png", is_premium: false, is_gold: false, enabled: true, type: "ai_filter", endpoint: "${baseUrl}/generateFilteredImage", sort_order: 5 }
      ];

      const CANDIDATE_KEYS = ["camera_filters", "ai_filters", "photo_filters", "photobooth_filters", "filter_categories", "locket_filters", "locket_filters_config", "image_filters", "custom_filters"];

      function injectConfig(parsed) {
        if (!parsed || typeof parsed !== "object") {
          return { categories: [{ ...DAZZ_CATEGORY_META, filters: DAZZ_FILTERS, items: DAZZ_FILTERS }], filters: DAZZ_FILTERS };
        }
        if (Array.isArray(parsed)) {
          if (parsed.length > 0 && parsed[0] && (Array.isArray(parsed[0].filters) || Array.isArray(parsed[0].items))) {
            return [{ ...DAZZ_CATEGORY_META, filters: DAZZ_FILTERS, items: DAZZ_FILTERS }, ...parsed.filter(c => (c.id || c.category_id) !== DAZZ_CATEGORY_META.id)];
          }
          return [...DAZZ_FILTERS, ...parsed];
        }
        const res = { ...parsed };
        const otherCats = Array.isArray(res.categories) ? res.categories.filter(c => (c.id || c.category_id) !== DAZZ_CATEGORY_META.id) : [];
        res.categories = [{ ...DAZZ_CATEGORY_META, filters: DAZZ_FILTERS, items: DAZZ_FILTERS }, ...otherCats];
        res.filters = Array.isArray(res.filters) ? [...DAZZ_FILTERS, ...res.filters] : DAZZ_FILTERS;
        return res;
      }

      try {
        const bodyObj = JSON.parse(rawBody);
        const entries = bodyObj.entries || bodyObj.parameters || bodyObj;
        ["ai_filters_enabled", "photobooth_enabled", "camera_filters_enabled", "is_gold_enabled"].forEach(k => { entries[k] = "true"; });

        let injected = 0;
        for (const key of CANDIDATE_KEYS) {
          if (entries[key] !== undefined) {
            try {
              const val = typeof entries[key] === "string" ? JSON.parse(entries[key]) : entries[key];
              entries[key] = JSON.stringify(injectConfig(val));
              injected++;
            } catch (e) {}
          }
        }
        if (injected === 0) {
          const defStr = JSON.stringify({ categories: [{ ...DAZZ_CATEGORY_META, filters: DAZZ_FILTERS, items: DAZZ_FILTERS }], filters: DAZZ_FILTERS });
          entries.camera_filters = defStr;
          entries.ai_filters = defStr;
        }
        if (bodyObj.state === "NO_CHANGE" || bodyObj.state === "EMPTY_CONFIG") bodyObj.state = "UPDATE";
        $done({ body: JSON.stringify(bodyObj) });
      } catch (err) {
        $done({});
      }
    })();
  `);
});

// ============================================================================
// 2. XỬ LÝ MÀU PHIM DAZZ CAM
// ============================================================================
const DAZZ_PRESETS = {
  "dazz_cpm35": { recombMatrix: [[1.12,0.06,-0.02],[0.02,1.03,0.01],[-0.04,-0.02,0.86]], brightness: 1.03, saturation: 1.14, contrast: 1.12, gamma: 1.08, fadeBlacks: 16, grainIntensity: 38, vignetteIntensity: 42, lightLeakStyle: "vintage_gold", lightLeakOpacity: 0.35, frameType: "sprocket_35mm", timestampColor: "#FF6B1A" },
  "dazz_classic_u": { recombMatrix: [[0.98,0.02,0],[0.02,1.06,0.03],[0.01,0.04,1.05]], brightness: 1, saturation: 0.94, contrast: 1.24, gamma: 1.05, fadeBlacks: 10, grainIntensity: 32, vignetteIntensity: 48, lightLeakStyle: "soft_cyan", lightLeakOpacity: 0.22, frameType: "clean_film", timestampColor: "#FF7A29" },
  "dazz_d_half": { recombMatrix: [[1.09,0.05,0],[0.01,1.01,0.02],[-0.02,0.01,0.91]], brightness: 1.02, saturation: 1.08, contrast: 1.15, gamma: 1.1, fadeBlacks: 18, grainIntensity: 44, vignetteIntensity: 36, lightLeakStyle: "warm_amber", lightLeakOpacity: 0.45, frameType: "half_frame", timestampColor: "#FF5500" },
  "dazz_inst_c": { recombMatrix: [[1.06,0.04,0.02],[0.02,1.02,0.03],[0.03,0.02,0.98]], brightness: 1.06, saturation: 0.88, contrast: 0.96, gamma: 1.14, fadeBlacks: 26, grainIntensity: 24, vignetteIntensity: 28, lightLeakStyle: "vintage_gold", lightLeakOpacity: 0.20, frameType: "instax_polaroid", timestampColor: "#E0631F" },
  "dazz_135_ne": { recombMatrix: [[1.18,0.07,-0.03],[0.01,0.99,0],[-0.05,-0.02,0.84]], brightness: 1.01, saturation: 1.22, contrast: 1.2, gamma: 1.06, fadeBlacks: 14, grainIntensity: 52, vignetteIntensity: 55, lightLeakStyle: "sunset_red", lightLeakOpacity: 0.62, frameType: "negative_135", timestampColor: "#FF3D00" }
};

function getFormattedFilmTimestamp() {
  const now = new Date();
  return `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, "0")} ${String(now.getDate()).padStart(2, "0")}`;
}

function buildDazzOverlaySvg(preset, size = TARGET_SIZE) {
  const dateText = getFormattedFilmTimestamp();
  const grainAlpha = Math.min(0.45, (preset.grainIntensity / 100) * 0.42).toFixed(3);
  const vignetteAlpha = Math.min(0.75, (preset.vignetteIntensity / 100) * 0.68).toFixed(3);

  let lightLeak = "";
  if (preset.lightLeakStyle === "sunset_red") {
    lightLeak = `<defs><linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="25%"><stop offset="0%" stop-color="#FF2A00" stop-opacity="${preset.lightLeakOpacity}"/><stop offset="42%" stop-color="#FFAA00" stop-opacity="0"/></linearGradient></defs><rect width="${size}" height="${size}" fill="url(#lg)"/>`;
  } else if (preset.lightLeakStyle === "warm_amber" || preset.lightLeakStyle === "vintage_gold") {
    lightLeak = `<defs><radialGradient id="wl" cx="8%" cy="85%" r="55%"><stop offset="0%" stop-color="#FF9500" stop-opacity="${preset.lightLeakOpacity}"/><stop offset="100%" stop-color="#FF5E00" stop-opacity="0"/></radialGradient></defs><rect width="${size}" height="${size}" fill="url(#wl)"/>`;
  } else if (preset.lightLeakStyle === "soft_cyan") {
    lightLeak = `<defs><radialGradient id="cl" cx="92%" cy="12%" r="48%"><stop offset="0%" stop-color="#00E5FF" stop-opacity="${preset.lightLeakOpacity}"/><stop offset="100%" stop-color="#00E5FF" stop-opacity="0"/></radialGradient></defs><rect width="${size}" height="${size}" fill="url(#cl)"/>`;
  }

  let frame = "";
  if (preset.frameType === "sprocket_35mm" || preset.frameType === "negative_135") {
    const holes = Array.from({ length: 8 }).map((_, i) => `<rect x="18" y="${65 + i * 128}" width="26" height="42" rx="6" fill="#0B0C10"/><rect x="${size - 44}" y="${65 + i * 128}" width="26" height="42" rx="6" fill="#0B0C10"/>`).join("");
    frame = `<rect x="0" y="0" width="60" height="${size}" fill="#09090B" fill-opacity="0.92"/><rect x="${size - 60}" y="0" width="60" height="${size}" fill="#09090B" fill-opacity="0.92"/>${holes}`;
  } else if (preset.frameType === "clean_film") {
    frame = `<rect x="14" y="14" width="${size - 28}" height="${size - 28}" rx="18" fill="none" stroke="#09090B" stroke-width="28"/>`;
  }

  const tsX = size - 95;
  const tsY = preset.frameType === "instax_polaroid" ? size - 75 : size - 64;

  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <filter id="fg"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" result="n"/><feColorMatrix type="saturate" values="0" in="n" result="m"/><feComponentTransfer in="m"><feFuncA type="linear" slope="${grainAlpha}" intercept="0"/></feComponentTransfer></filter>
        <radialGradient id="lv" cx="50%" cy="50%" r="62%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#050507" stop-opacity="${vignetteAlpha}"/></radialGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#lv)"/>
      ${lightLeak}
      <rect width="${size}" height="${size}" filter="url(#fg)" opacity="0.85"/>
      ${frame}
      <text x="${tsX}" y="${tsY}" text-anchor="end" fill="${preset.timestampColor}" font-family="monospace" font-size="40" font-weight="bold" letter-spacing="4">${dateText}</text>
    </svg>
  `);
}

async function applyDazzCamFilter(inputBuffer, filterId) {
  const preset = DAZZ_PRESETS[filterId] || DAZZ_PRESETS["dazz_cpm35"];
  const size = TARGET_SIZE;
  const linearSlope = Number((preset.contrast * (1 - preset.fadeBlacks / 255)).toFixed(3));

  let base = sharp(inputBuffer)
    .rotate()
    .resize(size, size, { fit: "cover", position: "centre" })
    .recomb(preset.recombMatrix)
    .modulate({ brightness: preset.brightness, saturation: preset.saturation })
    .gamma(preset.gamma)
    .linear(linearSlope, preset.fadeBlacks);

  if (preset.frameType === "half_frame") {
    const hw = Math.floor((size - 56) / 2);
    const fh = size - 72;
    const halfBuf = await base.clone().resize(hw, fh, { fit: "cover" }).toBuffer();
    base = sharp({ create: { width: size, height: size, channels: 3, background: { r: 10, g: 10, b: 12 } } })
      .composite([{ input: halfBuf, left: 18, top: 36 }, { input: halfBuf, left: hw + 38, top: 36 }]);
  } else if (preset.frameType === "instax_polaroid") {
    const photoBuf = await base.clone().resize(size - 136, size - 230, { fit: "cover" }).toBuffer();
    base = sharp({ create: { width: size, height: size, channels: 3, background: { r: 248, g: 245, b: 238 } } })
      .composite([{ input: photoBuf, left: 68, top: 64 }]);
  }

  return base.composite([{ input: buildDazzOverlaySvg(preset, size), top: 0, left: 0 }]).jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
}

app.post(["/generateFilteredImage", "/*/generateFilteredImage"], upload.any(), async (req, res) => {
  try {
    const bodyData = req.body && req.body.data ? req.body.data : req.body || {};
    const filterId = bodyData.filter_id || bodyData.filterId || bodyData.filter || req.query.filter_id || "dazz_cpm35";
    let inputBuffer = req.files && req.files.length > 0 ? req.files[0].buffer : null;

    if (!inputBuffer) {
      const rawBase64 = bodyData.image || bodyData.image_base64 || bodyData.imageData || bodyData.photo;
      if (typeof rawBase64 === "string" && rawBase64.length > 0) {
        inputBuffer = Buffer.from(rawBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
      }
    }
    if (!inputBuffer) return res.status(400).json({ status: "error", message: "No image provided" });

    const outBuf = await applyDazzCamFilter(inputBuffer, filterId);
    if ((req.headers["accept"] || "").includes("image/jpeg") || req.query.raw === "1") {
      res.set("Content-Type", "image/jpeg");
      return res.status(200).send(outBuf);
    }

    const b64 = outBuf.toString("base64");
    return res.status(200).json({
      status: "success",
      image: b64,
      image_url: `data:image/jpeg;base64,${b64}`,
      result: { image: b64, image_base64: b64, filtered_image: b64, content_type: "image/jpeg" },
      data: { image: b64, image_base64: b64, filtered_image: b64, content_type: "image/jpeg" }
    });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
});

app.get("/", (req, res) => res.send("Dazz Cam by Trọng Nguyên Server is running!"));
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
