let body = $response.body;

try {
  let obj = JSON.parse(body);

  // 1. Đổi toàn bộ thông tin màn hình mở đầu sang Trọng Nguyên
  let rawStr = JSON.stringify(obj);
  rawStr = rawStr
    .replace(/@duyvinh\.09/gi, "Trọng Nguyên")
    .replace(/duyvinh09/gi, "Trọng Nguyên")
    .replace(/duyvinh/gi, "Trọng Nguyên")
    .replace(
      /Ủng hộ mình bằng một follow TikTok.*?nhé 💛/g,
      "Phiên bản Locket Gold & Dazz Cam độc quyền bởi Trọng Nguyên 🎞️"
    );
  obj = JSON.parse(rawStr);

  // 2. Tạo danh mục Dazz Cam 🎞️ với 5 bộ lọc hot nhất trong phần lấp lánh (✨)
  const dazzCamSection = {
    id: "dazz_cam_trong_nguyen",
    title: "Dazz Cam 🎞️",
    subtitle: "by Trọng Nguyên",
    items: [
      {
        id: "dazz_cpm35",
        name: "CPM35",
        title: "CPM35",
        filter_id: "cpm35",
        icon_url: "https://locket-trongnguyen.onrender.com/icons/cpm35.png",
        is_gold: true
      },
      {
        id: "dazz_classic_u",
        name: "Classic U",
        title: "Classic U",
        filter_id: "classic_u",
        icon_url: "https://locket-trongnguyen.onrender.com/icons/classic_u.png",
        is_gold: true
      },
      {
        id: "dazz_d_half",
        name: "D Half",
        title: "D Half",
        filter_id: "d_half",
        icon_url: "https://locket-trongnguyen.onrender.com/icons/d_half.png",
        is_gold: true
      },
      {
        id: "dazz_inst_c",
        name: "Inst C",
        title: "Inst C",
        filter_id: "inst_c",
        icon_url: "https://locket-trongnguyen.onrender.com/icons/inst_c.png",
        is_gold: true
      },
      {
        id: "dazz_135_ne",
        name: "135 NE",
        title: "135 NE",
        filter_id: "135_ne",
        icon_url: "https://locket-trongnguyen.onrender.com/icons/135_ne.png",
        is_gold: true
      }
    ]
  };

  // Chèn mục Dazz Cam lên đầu danh sách hiệu ứng trong Remote Config
  if (obj.entries) {
    for (let key of Object.keys(obj.entries)) {
      if (key.includes("filter") || key.includes("camera") || key.includes("roll") || key.includes("locket")) {
        try {
          let parsedVal = JSON.parse(obj.entries[key]);
          if (Array.isArray(parsedVal)) {
            parsedVal.unshift(dazzCamSection);
            obj.entries[key] = JSON.stringify(parsedVal);
          } else if (parsedVal && Array.isArray(parsedVal.sections)) {
            parsedVal.sections.unshift(dazzCamSection);
            obj.entries[key] = JSON.stringify(parsedVal);
          } else if (parsedVal && Array.isArray(parsedVal.categories)) {
            parsedVal.categories.unshift(dazzCamSection);
            obj.entries[key] = JSON.stringify(parsedVal);
          }
        } catch (e) {}
      }
    }
  }

  $done({ body: JSON.stringify(obj) });
} catch (err) {
  $done({ body });
}
