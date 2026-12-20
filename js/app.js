import { CARDS } from "./cards.js";
import {
  WAX_SEALS,
  WAX_COLORS,
  PAPER_STOCKS,
  STICKER_CATEGORIES,
  STICKER_LIBRARY,
  buildSculptedWaxSealSVG,
  getPaperTextureCanvas,
  getStickerPreviewDataUrl,
  onAtelierAssetsLoaded,
  registerCustomSticker
} from "./atelier-catalog.js";
import { FoilCardRenderer } from "./foil-renderer.js";
import { PageCurlBook } from "./pagecurl-book.js";
import { ParticleEngine } from "./particles.js";
import { SoundEngine } from "./audio.js";
import { FilmCamera } from "./camera.js";
import { GestureController } from "./gestures.js";

/* ==========================================================================
   应用状态
   ========================================================================== */
const state = {
  activeIndex: 0,
  hoveredIndex: null,
  hoverTiltX: 0,
  hoverTiltY: 0,
  view: "gallery", // "gallery" | "envelope" | "card"
  isRecipientMode: false,
  galleryLayout: "arc", // "arc" | "grid"
  isCardOpen: false,
  isCardFlipped: false,
  gestureGuideSeen: false,
  sealId: WAX_SEALS[0].id,
  waxColorId: WAX_COLORS[0].id,
  paperId: PAPER_STOCKS[0].id,
  stickerCategory: "all",
  placedStickers: [], // [{ uid, typeId, side: "left"|"right", x, y, scale, rotation }]
  enableScratch: false,
  customData: {
    to: "",
    body: "",
    from: "",
    date: "",
    caption: "",
    secret: ""
  },
  polaroidImgObj: null,
  polaroidDataUrl: null,
  customCoverDataUrl: null
};

// 已上传到云端的图片缓存（dataUrl -> https://i.ibb.co/...），避免重复上传
const cloudUploadCache = new Map();

const fanRenderers = [];
let curlBook = null;

/* ==========================================================================
   DOM 引用
   ========================================================================== */
const el = {
  brandHome: document.getElementById("brand-home"),
  particleCanvas: document.getElementById("particle-canvas"),
  galleryView: document.getElementById("gallery-view"),
  focusView: document.getElementById("focus-view"),
  shelfShowcase: document.getElementById("shelf-showcase"),
  fanStage: document.getElementById("fan-stage"),
  gridStage: document.getElementById("grid-stage"),
  placardName: document.getElementById("placard-name"),
  placardPaper: document.getElementById("placard-paper"),
  btnOpenSelected: document.getElementById("btn-open-selected"),
  btnToggleLayout: document.getElementById("btn-toggle-layout"),
  btnPrevCard: document.getElementById("btn-prev-card"),
  btnNextCard: document.getElementById("btn-next-card"),
  dockThumbs: document.getElementById("dock-thumbs"),

  btnOpenAtelier: document.getElementById("btn-open-atelier"),
  btnGesture: document.getElementById("btn-gesture"),
  btnMusic: document.getElementById("btn-music"),
  btnViewMode: document.getElementById("btn-view-mode"),
  btnCustomize: document.getElementById("btn-customize"),

  envelopeStage: document.getElementById("envelope-stage"),
  recipientArrivalBanner: document.getElementById("recipient-arrival-banner"),
  arrivalSenderName: document.getElementById("arrival-sender-name"),
  stagePrompt: document.getElementById("stage-prompt"),
  envelopeBody: document.getElementById("envelope-body"),
  envelopePeekImg: document.getElementById("envelope-peek-img"),
  waxSealBtn: document.getElementById("wax-seal-btn"),
  waxSealMount: document.getElementById("wax-seal-mount"),
  envToName: document.getElementById("env-to-name"),
  envFromBtn: document.getElementById("env-from-btn"),
  envFromName: document.getElementById("env-from-name"),

  cardStage: document.getElementById("card-stage"),
  curlBookCanvas: document.getElementById("curl-book-canvas"),
  stickerToolbar: document.getElementById("sticker-toolbar"),
  whisperHint: document.getElementById("whisper-hint"),

  scratchBox: document.getElementById("scratch-card-box"),
  scratchSecretText: document.getElementById("scratch-secret-text"),
  scratchCanvas: document.getElementById("scratch-canvas"),

  inputUploadPhoto: document.getElementById("input-upload-photo"),
  inputUploadCover: document.getElementById("input-upload-cover"),
  btnResetCover: document.getElementById("btn-reset-cover"),

  coverCropModal: document.getElementById("cover-crop-modal"),
  closeCoverCropModal: document.getElementById("close-cover-crop-modal"),
  coverCropCanvas: document.getElementById("cover-crop-canvas"),
  coverZoomSlider: document.getElementById("cover-zoom-slider"),
  coverZoomVal: document.getElementById("cover-zoom-val"),
  btnCoverCenter: document.getElementById("btn-cover-center"),
  btnCoverApply: document.getElementById("btn-cover-apply"),

  btnToggleOpen: document.getElementById("btn-toggle-open"),
  btnToggleFlip: document.getElementById("btn-toggle-flip"),
  btnReplayEnv: document.getElementById("btn-replay-env"),
  btnTriggerFx: document.getElementById("btn-trigger-fx"),
  replySep: document.getElementById("reply-sep"),
  btnReplyLetter: document.getElementById("btn-reply-letter"),

  cameraModal: document.getElementById("camera-modal"),
  closeCameraModal: document.getElementById("close-camera-modal"),
  cameraVideo: document.getElementById("camera-video"),
  cameraCanvas: document.getElementById("camera-preview-canvas"),
  cameraFlash: document.getElementById("camera-flash"),
  cameraErrorBox: document.getElementById("camera-error-box"),
  filmPresets: document.getElementById("film-presets"),
  hazeSlider: document.getElementById("haze-slider"),
  btnShutter: document.getElementById("btn-shutter"),
  btnSwitchCam: document.getElementById("btn-switch-cam"),

  atelierDrawer: document.getElementById("atelier-drawer"),
  closeCustomModal: document.getElementById("close-custom-modal"),
  sealGrid: document.getElementById("seal-grid"),
  waxColorRow: document.getElementById("wax-color-row"),
  paperGrid: document.getElementById("paper-grid"),
  stickerCatRow: document.getElementById("sticker-cat-row"),
  stickerRow: document.getElementById("sticker-row"),
  inputUploadSticker: document.getElementById("input-upload-sticker"),
  btnClearStickers: document.getElementById("btn-clear-stickers"),
  inpTheme: document.getElementById("inp-theme"),
  inpTo: document.getElementById("inp-to"),
  inpFrom: document.getElementById("inp-from"),
  inpBody: document.getElementById("inp-body"),
  inpDate: document.getElementById("inp-date"),
  inpCaption: document.getElementById("inp-caption"),
  chkEnableScratch: document.getElementById("chk-enable-scratch"),
  secretInputWrap: document.getElementById("secret-input-wrap"),
  inpSecret: document.getElementById("inp-secret"),
  btnCopyLink: document.getElementById("btn-copy-link"),
  shareTip: document.getElementById("share-tip"),

  gestureGuideModal: document.getElementById("gesture-guide-modal"),
  closeGestureGuide: document.getElementById("close-gesture-guide"),
  btnStartGestureNow: document.getElementById("btn-start-gesture-now"),
  btnOpenGestureGuide: document.getElementById("btn-open-gesture-guide"),
  gestureLivePill: document.getElementById("gesture-live-pill"),

  gestureHud: document.getElementById("gesture-hud"),
  gestureVideo: document.getElementById("gesture-video"),
  gestureCanvas: document.getElementById("gesture-canvas"),
  gestureBadge: document.getElementById("gesture-engine-badge"),
  gestureStatus: document.getElementById("gesture-status-text"),
  btnCloseGesture: document.getElementById("btn-close-gesture"),

  toast: document.getElementById("toast")
};

/* ==========================================================================
   核心引擎实例化
   ========================================================================== */
const particles = new ParticleEngine(el.particleCanvas);
const sound = new SoundEngine();

const filmCamera = new FilmCamera({
  videoEl: el.cameraVideo,
  canvasEl: el.cameraCanvas,
  errorBoxEl: el.cameraErrorBox,
  flashEl: el.cameraFlash,
  onCapture: (dataUrl) => {
    sound.playShutter();
    applyPolaroidPhoto(dataUrl);
    closeCameraModal();
    showToast("胶片拍立得已显影并贴入信中");
  }
});

let livePillTimer = null;
function showGestureLivePill(msg) {
  el.gestureLivePill.textContent = msg;
  el.gestureLivePill.classList.remove("hidden");
  clearTimeout(livePillTimer);
  livePillTimer = setTimeout(() => el.gestureLivePill.classList.add("hidden"), 1800);
}

const gestureCtrl = new GestureController({
  videoEl: el.gestureVideo,
  canvasEl: el.gestureCanvas,
  badgeEl: el.gestureBadge,
  statusEl: el.gestureStatus,
  onTilt: (nx, ny) => applyCardTilt(nx, ny),
  onFeedback: (msg) => showGestureLivePill(msg),
  onSwipe: (dir) => {
    const nextIdx = (state.activeIndex + dir + CARDS.length) % CARDS.length;
    selectCard(nextIdx, state.view !== "gallery");
    sound.playPaperFlip();
  },
  onAction: () => {
    if (state.view === "gallery") {
      enterFocusMode(state.activeIndex);
    } else if (state.view === "envelope") {
      openEnvelope();
    } else if (state.view === "card") {
      toggleCardOpen();
    }
  }
});

let toastTimer = null;
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2500);
}

/* ==========================================================================
   纸艺工坊侧边抽屉：10 款世界印章 + 7 色火漆蜡 + 8 种世界手工卡纸
   ========================================================================== */
function getCurrentSeal() {
  return WAX_SEALS.find((s) => s.id === state.sealId) || WAX_SEALS[0];
}

function getCurrentWaxColor() {
  return WAX_COLORS.find((c) => c.id === state.waxColorId) || WAX_COLORS[0];
}

function getCurrentPaperStock() {
  return PAPER_STOCKS.find((p) => p.id === state.paperId) || PAPER_STOCKS[0];
}

function buildAtelierCatalog() {
  // 1. 10 款世界经典 3D 雕塑浮雕火漆印章
  el.sealGrid.innerHTML = "";
  WAX_SEALS.forEach((seal) => {
    const btn = document.createElement("button");
    btn.className = "seal-option";
    btn.dataset.id = seal.id;
    btn.title = seal.name;
    btn.innerHTML = `
      <span class="seal-preview-dot"></span>
      <span class="seal-option-name">${seal.name}</span>
    `;
    btn.addEventListener("click", () => {
      state.sealId = seal.id;
      syncAtelierSelections();
      hydrateCardContent(CARDS[state.activeIndex]);
    });
    el.sealGrid.appendChild(btn);
  });

  // 2. 7 色复古火漆蜡
  el.waxColorRow.innerHTML = "";
  WAX_COLORS.forEach((c) => {
    const dot = document.createElement("button");
    dot.className = "wax-color-chip";
    dot.dataset.id = c.id;
    dot.title = c.name;
    dot.style.background = `radial-gradient(circle at 32% 28%, ${c.light}, ${c.mid} 62%, ${c.dark})`;
    dot.addEventListener("click", () => {
      state.waxColorId = c.id;
      syncAtelierSelections();
      hydrateCardContent(CARDS[state.activeIndex]);
    });
    el.waxColorRow.appendChild(dot);
  });

  // 3. 内页纸质选项（极简呈现，不堆砌介绍文字）
  el.paperGrid.innerHTML = "";
  PAPER_STOCKS.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "paper-option";
    btn.dataset.id = p.id;
    const texDataUrl = p.imageUrl || getPaperTextureCanvas(p).toDataURL("image/jpeg", 0.85);
    btn.innerHTML = `
      <span class="paper-swatch" style="background-image:url('${texDataUrl}')"></span>
      <div class="paper-meta">
        <strong>${p.name}</strong>
      </div>
    `;
    btn.addEventListener("click", () => {
      state.paperId = p.id;
      syncAtelierSelections();
      hydrateCardContent(CARDS[state.activeIndex]);
    });
    el.paperGrid.appendChild(btn);
  });

  // 4. 手账贴纸分类标签 + 20 款可视化自由拼贴贴纸托盘
  el.stickerCatRow.innerHTML = "";
  STICKER_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "atelier-chip";
    btn.dataset.id = cat.id;
    btn.textContent = cat.name;
    btn.addEventListener("click", () => {
      state.stickerCategory = cat.id;
      renderStickerTray();
      syncAtelierSelections();
    });
    el.stickerCatRow.appendChild(btn);
  });

  renderStickerTray();
  syncAtelierSelections();
}

function renderStickerTray() {
  el.stickerRow.innerHTML = "";
  const list = state.stickerCategory === "all"
    ? STICKER_LIBRARY
    : STICKER_LIBRARY.filter((s) => s.category === state.stickerCategory);

  list.forEach((st) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "sticker-tile";
    tile.title = `点击贴入内页：${st.name}`;
    const thumb = getStickerPreviewDataUrl(st.id);
    tile.innerHTML = `
      <img src="${thumb}" alt="${st.name}" />
      <span>${st.name}</span>
    `;
    tile.addEventListener("click", () => addStickerToCard(st));
    el.stickerRow.appendChild(tile);
  });
}

/** 将用户上传的任意图片处理成精致贴纸（透明 PNG 保持透明，普通照片自动加圆角暖白模切边） */
function handleUploadStickerFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const dw = Math.max(48, Math.round(img.width * scale));
      const dh = Math.max(48, Math.round(img.height * scale));

      // 先检测四个角是否有透明像素，判断是否为已抠好的透明 PNG 贴纸
      const probe = document.createElement("canvas");
      probe.width = dw;
      probe.height = dh;
      const pCtx = probe.getContext("2d");
      pCtx.drawImage(img, 0, 0, dw, dh);
      let isTransparentPng = false;
      try {
        const corners = [
          pCtx.getImageData(1, 1, 1, 1).data[3],
          pCtx.getImageData(dw - 2, 1, 1, 1).data[3],
          pCtx.getImageData(1, dh - 2, 1, 1).data[3],
          pCtx.getImageData(dw - 2, dh - 2, 1, 1).data[3]
        ];
        isTransparentPng = corners.some((a) => a < 220);
      } catch {}

      let finalUrl;
      let outW = dw;
      let outH = dh;

      if (isTransparentPng) {
        finalUrl = probe.toDataURL("image/png");
      } else {
        // 普通照片：自动套用圆角 + 暖白模切贴纸描边，像真贴纸一样自然
        const pad = 12;
        const rad = Math.min(24, Math.min(dw, dh) * 0.14);
        outW = dw + pad * 2;
        outH = dh + pad * 2;
        const out = document.createElement("canvas");
        out.width = outW;
        out.height = outH;
        const oCtx = out.getContext("2d");

        const roundRectPath = (ctx, x, y, w, h, r) => {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        };

        // 暖白厚实模切底边
        roundRectPath(oCtx, 2, 2, outW - 4, outH - 4, rad + 6);
        oCtx.fillStyle = "#fffdf8";
        oCtx.fill();
        oCtx.strokeStyle = "rgba(130, 108, 82, 0.2)";
        oCtx.lineWidth = 1.5;
        oCtx.stroke();

        // 圆角裁切照片内容
        oCtx.save();
        roundRectPath(oCtx, pad, pad, dw, dh, rad);
        oCtx.clip();
        oCtx.drawImage(img, pad, pad, dw, dh);
        oCtx.restore();

        finalUrl = out.toDataURL("image/png");
      }

      const cleanName = (file.name || "自定义贴纸").replace(/\.[^.]+$/, "");
      const def = registerCustomSticker({ name: cleanName, dataUrl: finalUrl, width: outW, height: outH });
      state.stickerCategory = "all";
      renderStickerTray();
      syncAtelierSelections();
      addStickerToCard(def);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function addStickerToCard(def) {
  // 若还在首页或信封态，先优雅进入拆开后的内页，让用户立刻看到贴纸并能拖动
  if (state.view === "gallery") {
    enterFocusMode(state.activeIndex);
    setTimeout(() => openEnvelope(), 180);
    setTimeout(() => {
      if (curlBook && !state.isCardOpen) toggleCardOpen();
    }, 1150);
  } else if (state.view === "envelope") {
    openEnvelope();
    setTimeout(() => {
      if (curlBook && !state.isCardOpen) toggleCardOpen();
    }, 960);
  } else if (state.view === "card" && !state.isCardOpen) {
    toggleCardOpen();
  }

  // 错落落点：严格避开左页拍立得相框禁贴区与右侧抽屉，落在可视留白区
  const count = state.placedStickers.length;
  const presets = [
    { side: "left",  x: 168, y: 120 },
    { side: "left",  x: 545, y: 120 },
    { side: "left",  x: 175, y: 960 },
    { side: "left",  x: 540, y: 960 },
    { side: "right", x: 160, y: 165 },
    { side: "right", x: 165, y: 910 }
  ];
  const slot = presets[count % presets.length];
  const jitterX = ((count * 29) % 36) - 18;
  const jitterY = ((count * 23) % 24) - 12;

  let initSide = slot.side;
  let initX = Math.max(70, Math.min(650, slot.x + jitterX));
  let initY = Math.max(70, Math.min(1010, slot.y + jitterY));
  if (curlBook) {
    const safe = curlBook.clampStickerPosition(initSide, initX, initY, def.id, 1);
    initSide = safe.side;
    initX = safe.x;
    initY = safe.y;
  }

  const item = {
    uid: `st_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    typeId: def.id,
    side: initSide,
    x: initX,
    y: initY,
    scale: 1,
    rotation: def.defaultRot || 0
  };
  state.placedStickers.push(item);
  sound.playPaperFlip();

  if (curlBook) {
    curlBook.placedStickers = state.placedStickers;
    curlBook.setSelectedSticker(item.uid);
  }
  syncAtelierSelections();
  showToast(`已贴入「${def.name}」· 可直接拖动位置、旋转或点 × 删除`);
}

function syncAtelierSelections() {
  const wax = getCurrentWaxColor();
  const card = CARDS[state.activeIndex];
  const rawFrom = (state.customData.from || card.defaultFrom).replace(/^——\s*/, "");
  const fallbackChar = rawFrom.trim().charAt(0) || card.monogram;

  el.sealGrid.querySelectorAll(".seal-option").forEach((node) => {
    const s = WAX_SEALS.find((x) => x.id === node.dataset.id);
    node.classList.toggle("active", node.dataset.id === state.sealId);
    const preview = node.querySelector(".seal-preview-dot");
    if (preview && s) {
      preview.innerHTML = buildSculptedWaxSealSVG(s, wax, fallbackChar, `opt-${s.id}`);
    }
  });

  el.waxColorRow.querySelectorAll(".wax-color-chip").forEach((node) => {
    node.classList.toggle("active", node.dataset.id === state.waxColorId);
  });

  el.paperGrid.querySelectorAll(".paper-option").forEach((node) => {
    node.classList.toggle("active", node.dataset.id === state.paperId);
  });

  el.stickerCatRow.querySelectorAll(".atelier-chip").forEach((node) => {
    node.classList.toggle("active", node.dataset.id === state.stickerCategory);
  });

  el.btnClearStickers.classList.toggle("hidden", state.placedStickers.length === 0);
}

function openAtelierDrawer(focusField = null) {
  const card = CARDS[state.activeIndex];
  el.inpTheme.value = String(state.activeIndex);
  el.inpTo.value = state.customData.to || card.defaultTo;
  el.inpFrom.value = (state.customData.from || card.defaultFrom).replace(/^——\s*/, "");
  el.inpBody.value = state.customData.body || card.defaultBody;
  el.inpDate.value = state.customData.date || card.defaultDate;
  el.inpCaption.value = state.customData.caption || card.defaultCaption;
  el.inpSecret.value = state.customData.secret || card.defaultSecret || "“其实今年所有的愿望，都和你有关。”";
  el.chkEnableScratch.checked = state.enableScratch;
  el.secretInputWrap.classList.toggle("hidden", !state.enableScratch);
  el.shareTip.textContent = "";
  syncAtelierSelections();
  el.atelierDrawer.classList.remove("hidden");

  if (focusField === "signature") {
    setTimeout(() => {
      el.inpFrom.scrollIntoView({ behavior: "smooth", block: "center" });
      el.inpFrom.focus();
      el.inpFrom.select();
    }, 180);
  }
}

function closeAtelierDrawer() {
  el.atelierDrawer.classList.add("hidden");
}

function applyLiveFormInput() {
  state.customData = {
    to: el.inpTo.value.trim(),
    from: el.inpFrom.value.trim(),
    body: el.inpBody.value,
    date: el.inpDate.value.trim(),
    caption: el.inpCaption.value.trim(),
    secret: el.inpSecret.value.trim()
  };
  hydrateCardContent(CARDS[state.activeIndex]);
}

/* ==========================================================================
   美术馆扇形展台 + 真实卷角翻页引擎初始化
   ========================================================================== */
function buildGallery() {
  el.fanStage.innerHTML = "";
  el.gridStage.innerHTML = "";
  el.inpTheme.innerHTML = "";
  fanRenderers.length = 0;

  let dragStartX = 0;
  let isDragging = false;
  let dragMoved = false;

  CARDS.forEach((card, idx) => {
    // 1. 同步侧边工坊下拉选项（扩充任意数量卡片自动同步）
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = `${card.num} · ${card.name}`;
    el.inpTheme.appendChild(opt);

    // 2. 3D 弧形唱片架卡片（WebGL 局部烫金）
    const cardEl = document.createElement("div");
    cardEl.className = "fan-card";
    cardEl.dataset.index = idx;

    const canvas = document.createElement("canvas");
    canvas.width = 560;
    canvas.height = 840;
    cardEl.appendChild(canvas);

    const renderer = new FoilCardRenderer(canvas, {
      imageUrl: card.image,
      foilMode: card.foilMode,
      foilBoost: card.foilBoost,
      paperScale: card.paperScale
    });
    fanRenderers.push(renderer);

    cardEl.addEventListener("pointerenter", () => {
      if (window.innerWidth < 720) return;
      state.hoveredIndex = idx;
      el.placardName.textContent = `${card.num} · ${card.name}`;
      el.placardPaper.textContent = card.paperType;
      layoutFanCards();
    });

    cardEl.addEventListener("pointermove", (e) => {
      const rect = cardEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      renderer.setLightFromNormalized(nx, ny);
      if (window.innerWidth >= 720 && state.hoveredIndex === idx) {
        state.hoverTiltY = (nx - 0.5) * 18;
        state.hoverTiltX = (0.5 - ny) * 14;
        layoutFanCards();
      }
    });

    cardEl.addEventListener("pointerleave", () => {
      if (state.hoveredIndex === idx) {
        state.hoveredIndex = null;
        state.hoverTiltX = 0;
        state.hoverTiltY = 0;
        const active = CARDS[state.activeIndex];
        el.placardName.textContent = `${active.num} · ${active.name}`;
        el.placardPaper.textContent = active.paperType;
        layoutFanCards();
      }
    });

    cardEl.addEventListener("click", () => {
      if (dragMoved) return;
      if (state.activeIndex !== idx) {
        selectCard(idx, false);
        sound.playPaperFlip();
      }
      enterFocusMode(idx);
    });

    el.fanStage.appendChild(cardEl);

    // 3. 美术馆全览网格卡片
    const gridItem = document.createElement("div");
    gridItem.className = "grid-card";
    gridItem.innerHTML = `
      <div class="grid-card-frame">
        <img src="${card.image}" alt="${card.name}" loading="lazy" />
      </div>
      <span class="grid-card-label">${card.num} · ${card.name}</span>
    `;
    gridItem.addEventListener("click", () => {
      selectCard(idx, false);
      enterFocusMode(idx);
    });
    el.gridStage.appendChild(gridItem);
  });

  el.btnToggleLayout.textContent = `⊞ 一览全部 ${CARDS.length} 款`;
  renderDockWindow();

  curlBook = new PageCurlBook(el.curlBookCanvas, {
    onPolaroidClick: () => { if (!state.isRecipientMode) openCameraModal(); },
    onSignatureClick: () => { if (!state.isRecipientMode) openAtelierDrawer("signature"); },
    onStickersChange: () => {
      syncAtelierSelections();
      syncStickerToolbar();
    },
    onStateChange: ({ isOpen, isBack }) => {
      state.isCardOpen = isOpen;
      state.isCardFlipped = isBack;
      syncFooterUI();
      syncStickerToolbar();
    }
  });

  let lastWheelTime = 0;
  el.fanStage.addEventListener("wheel", (e) => {
    if (state.view !== "gallery") return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheelTime < 260) return;
    lastWheelTime = now;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 8) {
      const dir = delta > 0 ? 1 : -1;
      selectCard((state.activeIndex + dir + CARDS.length) % CARDS.length, false);
      sound.playPaperFlip();
    }
  }, { passive: false });

  el.fanStage.addEventListener("pointerdown", (e) => {
    dragStartX = e.clientX;
    isDragging = true;
    dragMoved = false;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging || state.view !== "gallery") return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 48) {
      dragMoved = true;
      dragStartX = e.clientX;
      const dir = dx < 0 ? 1 : -1;
      selectCard((state.activeIndex + dir + CARDS.length) % CARDS.length, false);
      sound.playPaperFlip();
    }
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
    setTimeout(() => { dragMoved = false; }, 60);
  });

  layoutFanCards();
}

/** 底部胶囊 5 枚滑窗：无论 8 张还是 10+ 张，底部栏始终保持精致紧凑 */
function renderDockWindow() {
  const total = CARDS.length;
  el.dockThumbs.innerHTML = "";

  const winCount = Math.min(5, total);
  const half = Math.floor(winCount / 2);
  for (let d = -half; d <= half; d++) {
    const idx = (state.activeIndex + d + total) % total;
    const card = CARDS[idx];
    const thumbBtn = document.createElement("button");
    thumbBtn.className = "dock-thumb";
    if (idx === state.activeIndex) thumbBtn.classList.add("active");
    thumbBtn.title = `${card.num} · ${card.name}`;
    thumbBtn.innerHTML = `<img src="${card.image}" alt="${card.name}" />`;
    thumbBtn.addEventListener("click", () => {
      const stayInFocus = state.view !== "gallery";
      selectCard(idx, stayInFocus);
      sound.playPaperFlip();
    });
    el.dockThumbs.appendChild(thumbBtn);
  }
}

function toggleGalleryLayout() {
  state.galleryLayout = state.galleryLayout === "arc" ? "grid" : "arc";
  const isGrid = state.galleryLayout === "grid";
  el.shelfShowcase.classList.toggle("hidden", isGrid);
  el.gridStage.classList.toggle("hidden", !isGrid);
  el.btnToggleLayout.textContent = isGrid ? "◡ 返回陈列展架" : `⊞ 一览全部 ${CARDS.length} 款`;
}

function layoutFanCards() {
  const isMobile = window.innerWidth < 720;
  const fanCards = el.fanStage.querySelectorAll(".fan-card");
  const total = CARDS.length;
  const hovered = state.hoveredIndex;

  let hoveredOffset = null;
  if (!isMobile && hovered !== null) {
    hoveredOffset = hovered - state.activeIndex;
    if (hoveredOffset > total / 2) hoveredOffset -= total;
    if (hoveredOffset < -total / 2) hoveredOffset += total;
  }

  // 根据视口宽度自适应唱片架外侧间距，全部卡片 100% 不透明厚重站立在黄铜展架上
  const stageW = Math.min(window.innerWidth - 40, 1280);
  const maxSideCount = Math.ceil((total - 1) / 2);
  const firstStep = isMobile ? 112 : Math.min(182, stageW * 0.155);
  const outerStep = isMobile
    ? 54
    : Math.max(54, Math.min(88, (stageW * 0.43 - firstStep) / Math.max(1, maxSideCount - 1)));

  fanCards.forEach((node, idx) => {
    let offset = idx - state.activeIndex;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    const abs = Math.abs(offset);
    const sign = offset === 0 ? 0 : (offset > 0 ? 1 : -1);

    // 实体厚纸景深：用物理明暗衰减（brightness）+ 沉稳落地投影替代廉价半透明透视
    let tx = offset === 0 ? 0 : sign * (firstStep + (abs - 1) * outerStep);
    let ty = 0; // 全部稳稳立在黄铜展架同一水平基线上，充满实体重量感
    let tz = -abs * (isMobile ? 38 : 44);
    let rotY = offset === 0 ? 0 : -sign * Math.min(38, 16 + (abs - 1) * 6.5);
    let scale = offset === 0 ? 1.04 : Math.max(0.74, 0.92 - (abs - 1) * 0.055);
    let zIndex = 30 - abs * 2;
    const brightness = offset === 0 ? 1.0 : Math.max(0.78, 0.94 - (abs - 1) * 0.045);

    node.style.pointerEvents = "auto";
    const isHovered = !isMobile && hovered === idx;

    if (isHovered) {
      // 悬停时从黄铜展架上优雅抽起 28px，回正朝向你并随鼠标 3D 倾斜赏 24K 金光
      ty = -28;
      tz = 42;
      scale = 1.07;
      zIndex = 45;
      node.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${state.hoverTiltX.toFixed(1)}deg) rotateY(${state.hoverTiltY.toFixed(1)}deg) scale(${scale})`;
      node.style.filter = "brightness(1.02)";
    } else {
      if (hoveredOffset !== null) {
        if (offset < hoveredOffset) {
          tx -= 22;
        } else if (offset > hoveredOffset) {
          tx += 22;
        }
      }
      node.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${rotY}deg) scale(${scale})`;
      node.style.filter = `brightness(${brightness.toFixed(2)})`;
    }

    node.style.zIndex = String(zIndex);
    node.classList.toggle("is-center", offset === 0);
    node.classList.toggle("is-hovered", isHovered);
  });

  renderDockWindow();
}

/* ==========================================================================
   同步卡片正下方居中金箔刮刮乐显示（自动微调画布留白，绝不遮挡底部栏）
   ========================================================================== */
function syncInPageScratchPosition() {
  const shouldShow = state.view === "card" && state.isCardOpen && !state.isCardFlipped && state.enableScratch;
  el.scratchBox.classList.toggle("hidden", !shouldShow);
  el.cardStage.classList.toggle("has-scratch", shouldShow);
}

/** 实时同步贴纸原生 DOM 悬浮微控条位置（左转/右转/缩小/放大/删除） */
function syncStickerToolbar() {
  if (!curlBook || state.view !== "card") {
    el.stickerToolbar.classList.add("hidden");
    return;
  }
  const box = curlBook.getSelectedStickerScreenBox();
  if (!box) {
    el.stickerToolbar.classList.add("hidden");
    return;
  }
  const barH = 38;
  const preferTop = box.topY - barH - 10;
  const top = preferTop >= 8 ? preferTop : Math.min(box.viewH - barH - 8, box.bottomY + 10);
  const left = Math.max(96, Math.min(box.viewW - 96, box.cx));
  el.stickerToolbar.style.left = `${left}px`;
  el.stickerToolbar.style.top = `${top}px`;
  el.stickerToolbar.classList.remove("hidden");
}

// 翻页动画完成后定时同步一次刮刮乐与贴纸微控条精准坐标
setInterval(() => {
  if (state.view === "card") {
    syncInPageScratchPosition();
    syncStickerToolbar();
  }
}, 120);

window.addEventListener("resize", () => {
  layoutFanCards();
  syncInPageScratchPosition();
});

function syncFooterUI() {
  el.btnToggleOpen.textContent = state.isCardOpen ? "合上贺卡" : "翻开内页";
  el.btnToggleFlip.textContent = state.isCardFlipped ? "返回正面" : "查看背面";

    if (state.isCardFlipped) {
      el.whisperHint.textContent = "轻触背面任意处返回封面";
    } else if (state.isCardOpen) {
      el.whisperHint.textContent = state.isRecipientMode
        ? "轻触下方可回寄一封属于你的贺卡"
        : "点击左侧拍立得现拍胶片照 · 点击右下角署名可改写你的名字";
    } else {
      el.whisperHint.textContent = state.isRecipientMode
        ? "轻拖右下角纸页，翻开这封写给你的信"
        : "轻拖右下角纸页翻开 · 点右上角「纸艺工坊」自由更换印章与纸张";
    }

  if (state.isCardOpen && !state.isCardFlipped && state.enableScratch) {
    initScratchFoil();
  }
  syncInPageScratchPosition();
}

/* ==========================================================================
   切换卡片与内容烘焙（同步 3D 雕塑火漆、卡纸凹凸材质、署名与刮刮乐开关）
   ========================================================================== */
function selectCard(index, openFocusDirectly = false) {
  // 切换官方画作款式时，先恢复上一张展架原图并清除临时自定义封面
  if (state.customCoverDataUrl && state.activeIndex !== index) {
    const prevCard = CARDS[state.activeIndex];
    const prevRenderer = fanRenderers[state.activeIndex];
    state.customCoverDataUrl = null;
    if (prevCard && prevRenderer) {
      prevRenderer.updateConfig({
        imageUrl: prevCard.image,
        foilMode: prevCard.foilMode,
        foilBoost: prevCard.foilBoost,
        paperScale: prevCard.paperScale
      });
    }
  }
  state.activeIndex = index;
  const card = CARDS[index];
  // 切换卡片时，第 5 张情书默认打开刮刮乐，用户依然可随时在侧边工坊自由开关
  if (card.hasScratch) state.enableScratch = true;
  document.body.dataset.theme = card.id;
  particles.setMode(card.particleMode);

  el.placardName.textContent = `${card.num} · ${card.name}`;
  el.placardPaper.textContent = card.paperType;
  layoutFanCards();
  hydrateCardContent(card);

  if (openFocusDirectly) {
    if (state.view === "gallery") {
      enterFocusMode(index);
    } else {
      resetEnvelopeVisual();
      if (state.view === "card" && curlBook) {
        curlBook.animateOpen(false);
        curlBook.setFlipBack(false);
      }
    }
  }
}

function hydrateCardContent(card) {
  const to = state.customData.to || card.defaultTo;
  const body = state.customData.body || card.defaultBody;
  const rawFrom = (state.customData.from || card.defaultFrom).replace(/^——\s*/, "");
  const date = state.customData.date || card.defaultDate;
  const caption = state.customData.caption || card.defaultCaption;
  const secret = state.customData.secret || card.defaultSecret || "“其实今年所有的愿望，都和你有关。”";

  const seal = getCurrentSeal();
  const wax = getCurrentWaxColor();
  const paperStock = getCurrentPaperStock();
  const fallbackChar = rawFrom.trim().charAt(0) || card.monogram;

  // 更新信封外观、3D 雕塑立体火漆印章、信封右下角署名
  el.envelopeBody.className = `envelope-body ${card.envelopeStyle}`;
  el.waxSealMount.innerHTML = buildSculptedWaxSealSVG(seal, wax, fallbackChar, "env-main");

  el.envToName.textContent = to;
  el.envFromName.textContent = rawFrom;

  const activeCoverUrl = state.customCoverDataUrl || card.image;
  const effectiveCard = state.customCoverDataUrl
    ? { ...card, image: activeCoverUrl, foilBoost: 0.35 }
    : card;

  el.envelopePeekImg.src = activeCoverUrl;
  el.scratchSecretText.textContent = secret;
  el.btnResetCover.classList.toggle("hidden", !state.customCoverDataUrl);

  // 同步更新首页展架当前卡片的封面预览
  const activeFanRenderer = fanRenderers[state.activeIndex];
  if (activeFanRenderer) {
    activeFanRenderer.updateConfig({
      imageUrl: activeCoverUrl,
      foilMode: effectiveCard.foilMode,
      foilBoost: effectiveCard.foilBoost,
      paperScale: effectiveCard.paperScale
    });
  }

  if (curlBook) {
    curlBook.updateCard({
      card: effectiveCard,
      to,
      body,
      from: rawFrom,
      date,
      caption,
      polaroidImgEl: state.polaroidImgObj,
      paperStock,
      placedStickers: state.placedStickers,
      sleeveMode: 0,
      enableScratch: state.enableScratch
    });
  }
  syncFooterUI();
}

/* ==========================================================================
   单卡沉浸拆信流程
   ========================================================================== */
function enterRecipientMode(senderName) {
  state.isRecipientMode = true;
  document.body.classList.add("recipient-mode");
  el.arrivalSenderName.textContent = senderName || "远方";
  el.recipientArrivalBanner.classList.remove("hidden");
  el.stagePrompt.textContent = "轻触火漆印章 · 拆开这封专属于你的信";
  el.replySep.classList.remove("hidden");
  el.btnReplyLetter.classList.remove("hidden");
}

function exitRecipientMode() {
  state.isRecipientMode = false;
  document.body.classList.remove("recipient-mode");
  el.recipientArrivalBanner.classList.add("hidden");
  el.stagePrompt.textContent = "轻触火漆印章 · 或隔空张开手掌拆信";
  el.replySep.classList.add("hidden");
  el.btnReplyLetter.classList.add("hidden");
  // 清理地址栏 ?card 参数，方便收信人作为新创作者制作自己的回信
  try {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("card");
    window.history.replaceState({}, "", cleanUrl.toString());
  } catch {}
  returnToGallery();
  showToast("✨ 挑一张喜欢的贺卡，写一封回信寄给 TA 吧");
}

function enterFocusMode(index) {
  state.activeIndex = index;
  const card = CARDS[index];
  document.body.dataset.theme = card.id;
  particles.setMode(card.particleMode);
  particles.setAmbient(true);

  state.view = "envelope";
  state.isCardOpen = false;
  state.isCardFlipped = false;

  el.galleryView.classList.add("hidden");
  el.focusView.classList.remove("hidden");
  el.btnViewMode.classList.remove("hidden");

  resetEnvelopeVisual();
  el.envelopeStage.classList.remove("hidden");
  el.cardStage.classList.add("hidden");
  el.scratchBox.classList.add("hidden");

  if (curlBook) {
    curlBook.setFlipBack(false);
    curlBook.isOpen = false;
  }
  hydrateCardContent(card);
}

function returnToGallery() {
  state.view = "gallery";
  particles.setAmbient(false);
  el.focusView.classList.add("hidden");
  el.galleryView.classList.remove("hidden");
  el.btnViewMode.classList.add("hidden");
  el.scratchBox.classList.add("hidden");
  layoutFanCards();
}

function resetEnvelopeVisual() {
  el.envelopeBody.classList.remove("is-opening");
}

function openEnvelope() {
  if (state.view !== "envelope") return;
  if (el.envelopeBody.classList.contains("is-opening")) return;

  sound.playWaxBreak();
  el.envelopeBody.classList.add("is-opening");
  particles.triggerBurst();

  setTimeout(() => {
    state.view = "card";
    el.envelopeStage.classList.add("hidden");
    el.cardStage.classList.remove("hidden");
    if (curlBook) {
      curlBook.isOpen = false;
      curlBook.isBack = false;
      curlBook.flipProgress = 0;
      curlBook.targetFlip = 0;
      curlBook.anim = null;
      curlBook.resize();
      hydrateCardContent(CARDS[state.activeIndex]);
    }
  }, 820);
}

function toggleCardOpen() {
  if (!curlBook) return;
  curlBook.animateOpen(!state.isCardOpen);
  sound.playPaperFlip();
  if (state.isCardOpen) {
    particles.triggerBurst();
  }
}

function toggleCardFlip() {
  if (!curlBook) return;
  curlBook.setFlipBack(!state.isCardFlipped);
  sound.playPaperFlip();
}

function applyCardTilt(nx, ny) {
  const cx = Math.max(0, Math.min(1, nx));
  const cy = Math.max(0, Math.min(1, ny));

  if (state.view === "card" && curlBook) {
    curlBook.setLightFromNormalized(cx, cy);
  } else if (state.view === "gallery") {
    const activeRenderer = fanRenderers[state.activeIndex];
    if (activeRenderer) {
      activeRenderer.setLightFromNormalized(cx, cy);
    }
  }
}

/* ==========================================================================
   复古羊皮情书款：内页金箔刮刮乐
   ========================================================================== */
let scratchInitDone = false;
function initScratchFoil() {
  const canvas = el.scratchCanvas;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  ctx.globalCompositeOperation = "source-over";
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#d7b268");
  grad.addColorStop(0.5, "#ebd094");
  grad.addColorStop(1, "#b88e43");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(255,255,255,0.2)";
  for (let i = 0; i < 36; i++) {
    ctx.fillRect(Math.random() * w, Math.random() * h, 10, 1.2);
  }

  ctx.fillStyle = "#523614";
  ctx.font = '500 12px "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("✦ 刮开金箔 · 解锁隐藏告白 ✦", w / 2, h / 2 + 4);

  if (scratchInitDone) return;
  scratchInitDone = true;

  let scratching = false;
  const scratchAt = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  };

  canvas.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    scratching = true;
    scratchAt(e);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!scratching) return;
    e.stopPropagation();
    scratchAt(e);
  });
  window.addEventListener("pointerup", () => {
    scratching = false;
  });
}

/* ==========================================================================
   自定义封面 2:3 固定比例交互裁剪器（拖拽位置 + 缩放 + 无留白贴边约束）
   ========================================================================== */
const coverCrop = {
  img: null,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  dragging: false,
  startX: 0,
  startY: 0,
  startOffX: 0,
  startOffY: 0
};

function clampCoverCropOffset() {
  if (!coverCrop.img) return;
  const W = el.coverCropCanvas.width;
  const H = el.coverCropCanvas.height;
  const baseScale = Math.max(W / coverCrop.img.width, H / coverCrop.img.height);
  const drawW = coverCrop.img.width * baseScale * coverCrop.zoom;
  const drawH = coverCrop.img.height * baseScale * coverCrop.zoom;
  const maxX = Math.max(0, (drawW - W) / 2);
  const maxY = Math.max(0, (drawH - H) / 2);
  coverCrop.offsetX = Math.max(-maxX, Math.min(maxX, coverCrop.offsetX));
  coverCrop.offsetY = Math.max(-maxY, Math.min(maxY, coverCrop.offsetY));
}

function renderCoverCropPreview() {
  const canvas = el.coverCropCanvas;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#231d19";
  ctx.fillRect(0, 0, W, H);
  if (!coverCrop.img) return;

  clampCoverCropOffset();
  const baseScale = Math.max(W / coverCrop.img.width, H / coverCrop.img.height);
  const drawW = coverCrop.img.width * baseScale * coverCrop.zoom;
  const drawH = coverCrop.img.height * baseScale * coverCrop.zoom;
  const dx = (W - drawW) / 2 + coverCrop.offsetX;
  const dy = (H - drawH) / 2 + coverCrop.offsetY;
  ctx.drawImage(coverCrop.img, dx, dy, drawW, drawH);

  // 柔和三分构图辅助线与内边框
  ctx.save();
  ctx.strokeStyle = "rgba(255, 250, 240, 0.24)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 3, 0); ctx.lineTo(W / 3, H);
  ctx.moveTo((W * 2) / 3, 0); ctx.lineTo((W * 2) / 3, H);
  ctx.moveTo(0, H / 3); ctx.lineTo(W, H / 3);
  ctx.moveTo(0, (H * 2) / 3); ctx.lineTo(W, (H * 2) / 3);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232, 200, 140, 0.52)";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.restore();
}

function openCoverCropModal(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      coverCrop.img = img;
      coverCrop.zoom = 1;
      coverCrop.offsetX = 0;
      coverCrop.offsetY = 0;
      el.coverZoomSlider.value = "100";
      el.coverZoomVal.textContent = "100%";
      el.coverCropModal.classList.remove("hidden");
      renderCoverCropPreview();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function applyCroppedCover() {
  if (!coverCrop.img) return;
  const out = document.createElement("canvas");
  out.width = 720;
  out.height = 1080;
  const ctx = out.getContext("2d");
  const W = out.width;
  const H = out.height;
  const previewW = el.coverCropCanvas.width;
  const previewH = el.coverCropCanvas.height;

  clampCoverCropOffset();
  const baseScale = Math.max(W / coverCrop.img.width, H / coverCrop.img.height);
  const drawW = coverCrop.img.width * baseScale * coverCrop.zoom;
  const drawH = coverCrop.img.height * baseScale * coverCrop.zoom;
  const dx = (W - drawW) / 2 + (coverCrop.offsetX / previewW) * W;
  const dy = (H - drawH) / 2 + (coverCrop.offsetY / previewH) * H;
  ctx.drawImage(coverCrop.img, dx, dy, drawW, drawH);

  state.customCoverDataUrl = out.toDataURL("image/jpeg", 0.9);
  el.coverCropModal.classList.add("hidden");
  hydrateCardContent(CARDS[state.activeIndex]);
  showToast("✨ 已更换为自定义 2:3 贺卡封面");
}

/* ==========================================================================
   胶片柔焦拍立得
   ========================================================================== */
function applyPolaroidPhoto(dataUrl, { silentFail = false } = {}) {
  state.polaroidDataUrl = dataUrl;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    state.polaroidImgObj = img;
    hydrateCardContent(CARDS[state.activeIndex]);
  };
  img.onerror = () => {
    state.polaroidImgObj = null;
    state.polaroidDataUrl = null;
    hydrateCardContent(CARDS[state.activeIndex]);
    if (!silentFail) showToast("该拍立得照片已超过 30 天有效期或无法加载");
  };
  img.src = dataUrl;
}

async function openCameraModal() {
  if (gestureCtrl.active) {
    stopGestureMode();
    showToast("已暂时关闭隔空手势，以便开启胶片拍立得");
  }
  el.cameraModal.classList.remove("hidden");
  await filmCamera.open();
}

function closeCameraModal() {
  filmCamera.stopStream();
  el.cameraModal.classList.add("hidden");
}

/* ==========================================================================
   隔空手势控制 + 交互教程弹窗
   ========================================================================== */
async function toggleGestureMode() {
  if (gestureCtrl.active) {
    stopGestureMode();
    showToast("已关闭隔空手势");
    return;
  }
  if (!state.gestureGuideSeen) {
    el.gestureGuideModal.classList.remove("hidden");
    return;
  }
  await startGestureCamera();
}

async function startGestureCamera() {
  state.gestureGuideSeen = true;
  el.gestureGuideModal.classList.add("hidden");
  el.gestureHud.classList.remove("hidden");
  el.btnGesture.classList.add("active");
  const ok = await gestureCtrl.start();
  if (!ok) {
    el.btnGesture.classList.remove("active");
    showToast("摄像头不可用，请通过 localhost 或 HTTPS 访问");
  } else {
    showGestureLivePill("🖐️ 隔空手势已就绪：挥手切卡 · 移手赏金光 · 张掌拆封");
  }
}

function stopGestureMode() {
  gestureCtrl.stop();
  el.gestureHud.classList.add("hidden");
  el.gestureLivePill.classList.add("hidden");
  el.btnGesture.classList.remove("active");
}

/* ==========================================================================
   云端图床代理上传（通过 Netlify Function 隐藏 Key + 30 天自动过期）与 URL 分享编解码
   ========================================================================== */
async function uploadImageViaProxy(srcUrl, tag = "card") {
  if (!srcUrl) return null;
  if (/^https?:\/\//i.test(srcUrl)) return srcUrl; // 已是公网链接
  if (cloudUploadCache.has(srcUrl)) return cloudUploadCache.get(srcUrl);

  try {
    const res = await fetch("/.netlify/functions/upload-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: srcUrl, name: tag })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.ok && data.url) {
      cloudUploadCache.set(srcUrl, data.url);
      return data.url;
    }
  } catch {
    // 本地纯静态预览无 Netlify Function 时自动降级，不影响文字/内置贴纸分享
  }
  return null;
}

async function buildShareUrlWithCloud() {
  let cloudCover = null;
  let cloudPolaroid = null;
  const customStickerUrlMap = {};
  let hadLocalImage = false;
  let uploadFailed = false;

  if (state.customCoverDataUrl) {
    hadLocalImage = true;
    cloudCover = await uploadImageViaProxy(state.customCoverDataUrl, "cover");
    if (!cloudCover) uploadFailed = true;
  }

  if (state.polaroidDataUrl) {
    hadLocalImage = true;
    cloudPolaroid = await uploadImageViaProxy(state.polaroidDataUrl, "polaroid");
    if (!cloudPolaroid) uploadFailed = true;
  }

  // 上传所有用到了的用户自定义贴纸（内置贴纸无需上传）
  const usedCustomIds = new Set(
    state.placedStickers
      .filter((s) => String(s.typeId).startsWith("custom_"))
      .map((s) => s.typeId)
  );
  for (const cid of usedCustomIds) {
    const def = STICKER_LIBRARY.find((d) => d.id === cid);
    if (def && def.image) {
      hadLocalImage = true;
      const uploaded = await uploadImageViaProxy(def.image, "sticker");
      if (uploaded) {
        customStickerUrlMap[cid] = [uploaded, def.w, def.h];
      } else {
        uploadFailed = true;
      }
    }
  }

  const compactStickers = state.placedStickers
    .filter((s) => !String(s.typeId).startsWith("custom_") || customStickerUrlMap[s.typeId])
    .map((s) => [
      s.typeId,
      s.side === "left" ? 0 : 1,
      Math.round(s.x),
      Math.round(s.y),
      Number((s.scale || 1).toFixed(2)),
      Number((s.rotation || 0).toFixed(2))
    ]);

  const payload = {
    i: state.activeIndex,
    seal: state.sealId,
    wax: state.waxColorId,
    paper: state.paperId,
    stk: compactStickers,
    sc: state.enableScratch ? 1 : 0,
    ...state.customData
  };
  if (cloudCover) payload.cv = cloudCover;
  if (cloudPolaroid) payload.ph = cloudPolaroid;
  if (Object.keys(customStickerUrlMap).length > 0) payload.cs = customStickerUrlMap;

  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const url = new URL(window.location.href);
  url.searchParams.set("card", encoded);
  return { url: url.toString(), hadLocalImage, uploadFailed };
}

function loadFromUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("card");
  if (!raw) return false;
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
    const idx = Math.max(0, Math.min(CARDS.length - 1, Number(parsed.i) || 0));
    if (parsed.seal) state.sealId = parsed.seal;
    if (parsed.wax) state.waxColorId = parsed.wax;
    if (parsed.paper) state.paperId = parsed.paper;

    // 还原分享链接里的自定义云端贴纸
    if (parsed.cs && typeof parsed.cs === "object") {
      for (const [cid, meta] of Object.entries(parsed.cs)) {
        if (!Array.isArray(meta) || !meta[0]) continue;
        if (!STICKER_LIBRARY.some((d) => d.id === cid)) {
          STICKER_LIBRARY.unshift({
            id: cid,
            name: "好友贴纸",
            category: "custom",
            w: Number(meta[1]) || 120,
            h: Number(meta[2]) || 120,
            defaultRot: 0,
            image: meta[0]
          });
        }
      }
    }

    if (Array.isArray(parsed.stk)) {
      state.placedStickers = parsed.stk.map((row, sIdx) => ({
        uid: `st_url_${sIdx}`,
        typeId: row[0],
        side: row[1] === 0 ? "left" : "right",
        x: Number(row[2]) || 360,
        y: Number(row[3]) || 540,
        scale: Number(row[4]) || 1,
        rotation: Number(row[5]) || 0
      }));
    }
    if (parsed.sc !== undefined) state.enableScratch = Boolean(parsed.sc);
    state.customData = {
      to: parsed.to || "",
      from: parsed.from || "",
      body: parsed.body || "",
      date: parsed.date || "",
      caption: parsed.caption || "",
      secret: parsed.secret || ""
    };

    // 还原云端自定义封面（若超过 30 天已过期则静默回退默认插画）
    if (parsed.cv && /^https?:\/\//i.test(parsed.cv)) {
      const testCover = new Image();
      testCover.crossOrigin = "anonymous";
      testCover.onload = () => {
        state.customCoverDataUrl = parsed.cv;
        hydrateCardContent(CARDS[state.activeIndex]);
      };
      testCover.onerror = () => {
        state.customCoverDataUrl = null;
        showToast("对方自传封面已超过 30 天有效期，已为你展示默认插画");
      };
      testCover.src = parsed.cv;
    }

    // 还原云端拍立得照片
    if (parsed.ph && /^https?:\/\//i.test(parsed.ph)) {
      applyPolaroidPhoto(parsed.ph, { silentFail: true });
    }

    syncAtelierSelections();
    const senderRaw = (state.customData.from || CARDS[idx].defaultFrom).replace(/^——\s*/, "");
    enterRecipientMode(senderRaw);
    enterFocusMode(idx);
    return true;
  } catch {
    return false;
  }
}

/* ==========================================================================
   事件绑定
   ========================================================================== */
function bindEvents() {
  // 拦截浏览器原生“超级拖拽搜索文本”，防止拖翻贺卡/展架时误开搜索新标签页
  document.addEventListener("dragstart", (e) => {
    if (!e.target.closest || !e.target.closest("input, textarea")) {
      e.preventDefault();
    }
  });

  el.brandHome.addEventListener("click", () => {
    if (state.isRecipientMode) exitRecipientMode();
    else returnToGallery();
  });
  el.btnViewMode.addEventListener("click", returnToGallery);
  el.btnOpenSelected.addEventListener("click", () => enterFocusMode(state.activeIndex));
  el.btnToggleLayout.addEventListener("click", toggleGalleryLayout);

  el.btnPrevCard.addEventListener("click", () => {
    selectCard((state.activeIndex - 1 + CARDS.length) % CARDS.length, false);
    sound.playPaperFlip();
  });

  el.btnNextCard.addEventListener("click", () => {
    selectCard((state.activeIndex + 1) % CARDS.length, false);
    sound.playPaperFlip();
  });

  el.waxSealBtn.addEventListener("click", openEnvelope);
  // 点击信封右下角署名 -> 直接唤出侧边工坊并聚焦到署名栏！
  el.envFromBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openAtelierDrawer("signature");
  });

  el.btnToggleOpen.addEventListener("click", toggleCardOpen);
  el.btnToggleFlip.addEventListener("click", toggleCardFlip);
  el.btnReplayEnv.addEventListener("click", () => enterFocusMode(state.activeIndex));
  el.btnTriggerFx.addEventListener("click", () => {
    particles.triggerBurst();
    sound.playWaxBreak();
  });

  el.btnReplyLetter.addEventListener("click", exitRecipientMode);

  el.btnMusic.addEventListener("click", () => {
    const playing = sound.toggleMusic();
    el.btnMusic.classList.toggle("active", playing);
    showToast(playing ? "冬日八音盒已开启" : "已暂停八音盒");
  });

  el.btnGesture.addEventListener("click", toggleGestureMode);
  el.btnCloseGesture.addEventListener("click", stopGestureMode);
  el.closeGestureGuide.addEventListener("click", () => el.gestureGuideModal.classList.add("hidden"));
  el.btnStartGestureNow.addEventListener("click", startGestureCamera);
  el.btnOpenGestureGuide.addEventListener("click", () => el.gestureGuideModal.classList.remove("hidden"));

  el.closeCameraModal.addEventListener("click", closeCameraModal);
  el.btnShutter.addEventListener("click", () => filmCamera.capture());
  el.btnSwitchCam.addEventListener("click", () => filmCamera.switchCamera());

  el.filmPresets.addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-chip");
    if (!btn) return;
    el.filmPresets.querySelectorAll(".preset-chip").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filmCamera.setFilter(btn.dataset.filter);
  });

  el.hazeSlider.addEventListener("input", (e) => {
    filmCamera.setHaze(Number(e.target.value));
  });

  el.inputUploadPhoto.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const processedUrl = await filmCamera.processUploadedFile(file);
      sound.playShutter();
      applyPolaroidPhoto(processedUrl);
      closeCameraModal();
      showToast("已套用胶片柔焦并贴入内页拍立得");
    } catch {
      showToast("照片读取失败，请换一张图片试试");
    }
    e.target.value = "";
  });

  // 自定义封面上传、拖拽定位、滚轮/滑杆缩放与恢复原封面
  el.inputUploadCover.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    openCoverCropModal(file);
    e.target.value = "";
  });

  el.btnResetCover.addEventListener("click", () => {
    state.customCoverDataUrl = null;
    hydrateCardContent(CARDS[state.activeIndex]);
    showToast("已恢复当前款式的默认插画封面");
  });

  el.closeCoverCropModal.addEventListener("click", () => {
    el.coverCropModal.classList.add("hidden");
  });

  el.coverZoomSlider.addEventListener("input", () => {
    coverCrop.zoom = Number(el.coverZoomSlider.value) / 100;
    el.coverZoomVal.textContent = `${el.coverZoomSlider.value}%`;
    renderCoverCropPreview();
  });

  el.btnCoverCenter.addEventListener("click", () => {
    coverCrop.zoom = 1;
    coverCrop.offsetX = 0;
    coverCrop.offsetY = 0;
    el.coverZoomSlider.value = "100";
    el.coverZoomVal.textContent = "100%";
    renderCoverCropPreview();
  });

  el.btnCoverApply.addEventListener("click", applyCroppedCover);

  el.coverCropCanvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    coverCrop.dragging = true;
    coverCrop.startX = e.clientX;
    coverCrop.startY = e.clientY;
    coverCrop.startOffX = coverCrop.offsetX;
    coverCrop.startOffY = coverCrop.offsetY;
    try { el.coverCropCanvas.setPointerCapture(e.pointerId); } catch {}
  });

  el.coverCropCanvas.addEventListener("pointermove", (e) => {
    if (!coverCrop.dragging) return;
    e.preventDefault();
    const rect = el.coverCropCanvas.getBoundingClientRect();
    const ratioX = el.coverCropCanvas.width / Math.max(1, rect.width);
    const ratioY = el.coverCropCanvas.height / Math.max(1, rect.height);
    coverCrop.offsetX = coverCrop.startOffX + (e.clientX - coverCrop.startX) * ratioX;
    coverCrop.offsetY = coverCrop.startOffY + (e.clientY - coverCrop.startY) * ratioY;
    renderCoverCropPreview();
  });

  const endCoverDrag = () => { coverCrop.dragging = false; };
  el.coverCropCanvas.addEventListener("pointerup", endCoverDrag);
  el.coverCropCanvas.addEventListener("pointercancel", endCoverDrag);

  el.coverCropCanvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const next = Math.max(100, Math.min(300, Math.round(coverCrop.zoom * 100 - e.deltaY * 0.12)));
    coverCrop.zoom = next / 100;
    el.coverZoomSlider.value = String(next);
    el.coverZoomVal.textContent = `${next}%`;
    renderCoverCropPreview();
  }, { passive: false });

  // 侧边纸艺工坊抽屉开关与实时输入同步
  const toggleDrawer = () => {
    if (el.atelierDrawer.classList.contains("hidden")) {
      openAtelierDrawer();
    } else {
      closeAtelierDrawer();
    }
  };
  el.btnOpenAtelier.addEventListener("click", toggleDrawer);
  el.btnCustomize.addEventListener("click", toggleDrawer);
  el.closeCustomModal.addEventListener("click", closeAtelierDrawer);

  el.inputUploadSticker.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    handleUploadStickerFile(file);
    e.target.value = "";
  });

  el.btnClearStickers.addEventListener("click", () => {
    state.placedStickers = [];
    if (curlBook) {
      curlBook.placedStickers = state.placedStickers;
      curlBook.setSelectedSticker(null);
    }
    syncAtelierSelections();
    syncStickerToolbar();
    showToast("已清空内页贴纸");
  });

  // 贴纸原生悬浮微控条点击事件（左转 / 右转 / 缩小 / 放大 / 删除）
  el.stickerToolbar.addEventListener("pointerdown", (e) => e.stopPropagation());
  el.stickerToolbar.addEventListener("click", (e) => {
    e.stopPropagation();
    const btn = e.target.closest("button[data-act]");
    if (!btn || !curlBook) return;
    curlBook.mutateSelectedSticker(btn.dataset.act);
    syncStickerToolbar();
  });

  el.inpTheme.addEventListener("change", () => {
    const idx = Number(el.inpTheme.value) || 0;
    selectCard(idx, state.view !== "gallery");
  });

  [el.inpTo, el.inpFrom, el.inpBody, el.inpDate, el.inpCaption, el.inpSecret].forEach((inputEl) => {
    inputEl.addEventListener("input", applyLiveFormInput);
  });

  // 自由开关：任意卡片都可随时开启/关闭「金箔刮刮乐隐藏惊喜」
  el.chkEnableScratch.addEventListener("change", () => {
    state.enableScratch = el.chkEnableScratch.checked;
    el.secretInputWrap.classList.toggle("hidden", !state.enableScratch);
    hydrateCardContent(CARDS[state.activeIndex]);
    if (state.enableScratch) {
      initScratchFoil();
      showToast("✨ 已为当前贺卡开启金箔刮刮乐惊喜");
    }
  });

  el.btnCopyLink.addEventListener("click", async () => {
    const origText = el.btnCopyLink.textContent;
    el.btnCopyLink.disabled = true;
    el.btnCopyLink.textContent = "⏳ 正在生成专属分享链接…";
    try {
      const { url, hadLocalImage, uploadFailed } = await buildShareUrlWithCloud();
      // 后台静默写入剪贴板（绝不在界面吐出长网址）
      let copied = false;
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        try {
          const ta = document.createElement("textarea");
          ta.value = url;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          copied = document.execCommand("copy");
          document.body.removeChild(ta);
        } catch {}
      }
      el.shareTip.textContent = "";
      if (hadLocalImage && uploadFailed) {
        showToast("已复制链接（自传图片上传失败，文字与内置贴纸已保留）");
      } else {
        showToast(copied ? "已复制专属分享链接，直接发给好友即可" : "已生成专属分享链接");
      }
    } finally {
      el.btnCopyLink.disabled = false;
      el.btnCopyLink.textContent = origText;
    }
  });

  window.addEventListener("keydown", (e) => {
    if (!el.atelierDrawer.classList.contains("hidden") || !el.cameraModal.classList.contains("hidden")) return;
    if (e.key === "ArrowLeft") {
      selectCard((state.activeIndex - 1 + CARDS.length) % CARDS.length, state.view !== "gallery");
      sound.playPaperFlip();
    } else if (e.key === "ArrowRight") {
      selectCard((state.activeIndex + 1) % CARDS.length, state.view !== "gallery");
      sound.playPaperFlip();
    } else if (e.key === " ") {
      e.preventDefault();
      if (state.view === "gallery") enterFocusMode(state.activeIndex);
      else if (state.view === "envelope") openEnvelope();
      else toggleCardOpen();
    }
  });
}

/* ==========================================================================
   初始化
   ========================================================================== */
buildAtelierCatalog();
buildGallery();
bindEvents();
if (!loadFromUrlParams()) {
  selectCard(0, false);
}
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    hydrateCardContent(CARDS[state.activeIndex]);
  });
}

let assetRefreshTimer = null;
onAtelierAssetsLoaded(() => {
  clearTimeout(assetRefreshTimer);
  assetRefreshTimer = setTimeout(() => {
    hydrateCardContent(CARDS[state.activeIndex]);
  }, 60);
});
