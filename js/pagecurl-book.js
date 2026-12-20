/**
 * 真实纸张几何卷角翻页物理引擎（方案 1 · Page Curl Physics）
 * 核心物理特性：
 *  1. 书脊半径硬约束（纸张锚定在书脊上，绝不拉伸脱节）；
 *  2. 悬停纸角微翘（鼠标靠近右下角时，纸角轻轻翘起邀请翻开）；
 *  3. 跟手拖拽卷页 + 单击抛物线弧度自动翻页 + 重力惯性落平；
 *  4. 真实三层绘制 + 折痕圆柱高光 + 投射在右侧信纸上的动态柔和阴影，数学级 100% 零穿模；
 *  5. 封面接入独立离屏 WebGL 24K 局部烫金着色器，静止与微翘时依然流淌细腻金光；
 *  6. 翻开后直接点击左侧拍立得相纸区域即可调起胶片相机/上传，彻底消灭外部杂乱按钮。
 */

import { FoilCardRenderer } from "./foil-renderer.js";
import {
  PAPER_STOCKS,
  STICKER_LIBRARY,
  paintPaperTexture,
  paintPlacedStickers
} from "./atelier-catalog.js";

export class PageCurlBook {
  constructor(canvas, { onPolaroidClick, onSignatureClick, onStateChange, onStickersChange } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onPolaroidClick = onPolaroidClick;
    this.onSignatureClick = onSignatureClick;
    this.onStateChange = onStateChange;
    this.onStickersChange = onStickersChange;
    this.paperStock = PAPER_STOCKS[0];
    this.placedStickers = [];
    this.selectedStickerUid = null;
    this.stickerDragMode = null; // null | "move" | "transform"
    this.stickerDragOffset = { x: 0, y: 0 };
    this.stickerTransformStart = null;
    this.polaroidZoneBlocked = false;
    this.sleeveMode = 0;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = 900;
    this.viewH = 600;
    this.pageW = 300;
    this.pageH = 450;
    this.topY = 40;

    // 状态：openProgress 0(合上) -> 1(完全翻开)
    this.isOpen = false;
    this.isBack = false;
    this.openProgress = 0;

    // 翻页角点 P（相对于当前书脊坐标系：x ∈ [-pageW, +pageW], y ∈ [0, pageH]）
    // 合上时 P = (+pageW, pageH)；完全翻开时 P = (-pageW, pageH)
    this.px = 300;
    this.py = 450;
    this.targetPx = 300;
    this.targetPy = 450;

    // 拖拽与悬停状态
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStartClientX = 0;
    this.dragStartClientY = 0;
    this.dragStartPx = 300;
    this.dragStartPy = 450;
    this.dragDownMx = 0;
    this.dragDownMy = 0;
    this.hoverCorner = false;
    this.hoverPolaroid = false;

    // 自动翻页动画轨迹
    this.anim = null; // { fromX, fromY, toX, toY, start, duration, targetOpen }

    // 背面 3D 翻转进度 (0 = 正面, 1 = 背面)
    this.flipProgress = 0;
    this.targetFlip = 0;

    // 封面离屏 WebGL 局部烫金渲染器
    this.foilCanvas = document.createElement("canvas");
    this.foilCanvas.width = 720;
    this.foilCanvas.height = 1080;
    this.foilRenderer = null;

    // 高清离屏内页左（底图 + 贴纸合成）、内页右底纸与动态手写落墨画布、背面（邮戳）
    this.offLeftBase = document.createElement("canvas");
    this.offLeftBase.width = 720;
    this.offLeftBase.height = 1080;

    this.offLeft = document.createElement("canvas");
    this.offLeft.width = 720;
    this.offLeft.height = 1080;

    this.offRight = document.createElement("canvas");
    this.offRight.width = 720;
    this.offRight.height = 1080;

    this.offRightBg = document.createElement("canvas");
    this.offRightBg.width = 720;
    this.offRightBg.height = 1080;

    this.offBack = document.createElement("canvas");
    this.offBack.width = 720;
    this.offBack.height = 1080;

    // 手写逐笔显现动画数据
    this.writeTokens = []; // [{ ch, x, y, w, font, color, startMs, durMs }]
    this.writeStartTime = 0;
    this.writeTotalMs = 0;
    this.writeActive = false;
    this.writeCompleted = false;
    this.lastRightTextMeta = null;

    // 拍立得点击热区 + 右下角署名点击热区（屏幕 CSS 坐标）
    this.polaroidHitRect = null;
    this.signatureHitRect = null;
    this.hoverSignature = false;

    this.bindPointerEvents();
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.startLoop();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = rect.width;
    this.viewH = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);

    // 主角大画幅比例：占满视口高度的 ~82%（单页 2:3），双页展开时也不超宽
    const maxPageH = this.viewH * 0.84;
    const maxPageWByHalf = (this.viewW * 0.90) / 2;
    this.pageH = Math.min(maxPageH, maxPageWByHalf * 1.5);
    this.pageW = this.pageH / 1.5;
    this.topY = (this.viewH - this.pageH) * 0.5;

    // 按比例重置当前角点
    if (!this.isDragging && !this.anim) {
      this.px = this.isOpen ? -this.pageW : this.pageW;
      this.py = this.pageH;
      this.targetPx = this.px;
      this.targetPy = this.py;
    }
  }

  /** 当前书脊 X 坐标：合上时书脊靠左使单页居中，翻开时书脊平滑滑到画布正中 */
  getSpineX() {
    const closedSpine = (this.viewW - this.pageW) * 0.5;
    const openSpine = this.viewW * 0.5;
    return closedSpine + (openSpine - closedSpine) * this.openProgress;
  }

  /** 物理约束：纸页锚定在书脊上，角点 P 不能超出书脊半径 */
  constrainCorner(x, y) {
    const W = this.pageW;
    const H = this.pageH;

    // 约束 1：距书脊底端 (0, H) 距离 <= W
    let dx = x;
    let dy = y - H;
    let dist = Math.hypot(dx, dy);
    if (dist > W) {
      dx = (dx / dist) * W;
      dy = (dy / dist) * W;
      x = dx;
      y = H + dy;
    }

    // 约束 2：距书脊顶端 (0, 0) 距离 <= 对角线长度 sqrt(W^2 + H^2)
    const diag = Math.hypot(W, H);
    const distTop = Math.hypot(x, y);
    if (distTop > diag) {
      x = (x / distTop) * diag;
      y = (y / distTop) * diag;
    }

    return { x, y };
  }

  /** 更新贺卡内容与纹理（支持 14 种信笺花纹 + 自由拼贴贴纸 + 刮刮乐开关） */
  updateCard({ card, to, body, from, date, caption, polaroidImgEl, paperStock, placedStickers, sleeveMode, enableScratch }) {
    if (paperStock) this.paperStock = paperStock;
    if (Array.isArray(placedStickers)) this.placedStickers = placedStickers;
    if (sleeveMode !== undefined) this.sleeveMode = sleeveMode;
    if (!this.foilRenderer) {
      this.foilRenderer = new FoilCardRenderer(this.foilCanvas, {
        imageUrl: card.image,
        foilMode: card.foilMode,
        foilBoost: card.foilBoost,
        paperScale: card.paperScale,
        sleeveMode: this.sleeveMode
      });
    } else {
      this.foilRenderer.updateConfig({
        imageUrl: card.image,
        foilMode: card.foilMode,
        foilBoost: card.foilBoost,
        paperScale: card.paperScale,
        sleeveMode: this.sleeveMode
      });
    }

    this.bakeInsideLeft({ caption, polaroidImgEl });
    this.bakeInsideRight({ card, to, body, from, date, enableScratch });
    this.bakeBackFace({ card });
  }

  /** 将贴纸重新合成到左右内页（拖拽贴纸时 60fps 极速刷新，无需重排文字） */
  compositeStickers() {
    const draggingUid = this.stickerDragMode === "move" ? this.selectedStickerUid : null;
    // 左页：底图 + 左页贴纸
    const lCtx = this.offLeft.getContext("2d");
    lCtx.clearRect(0, 0, this.offLeft.width, this.offLeft.height);
    lCtx.drawImage(this.offLeftBase, 0, 0);
    paintPlacedStickers(lCtx, this.placedStickers, "left", draggingUid);

    // 右页：若已写完或静止，立刻重绘当前进度帧（内部自动叠画右页贴纸）
    if (!this.writeActive) {
      this.renderInkFrame(this.writeCompleted ? this.writeTotalMs + 500 : 0);
    }
  }

  setSelectedSticker(uid) {
    this.selectedStickerUid = uid;
    this.compositeStickers();
  }

  /** 把画布 CSS 坐标转换为指定页面内的 720×1080 逻辑坐标 */
  screenToPageCoords(mx, my) {
    const spineX = this.getSpineX();
    const isLeft = mx < spineX;
    const localX = isLeft ? (mx - (spineX - this.pageW)) : (mx - spineX);
    const localY = my - this.topY;
    return {
      side: isLeft ? "left" : "right",
      x: (localX / this.pageW) * 720,
      y: (localY / this.pageH) * 1080
    };
  }

  /** 把页面内 720×1080 逻辑坐标转换为当前画布 CSS 坐标 */
  pageToScreenCoords(side, px, py) {
    const spineX = this.getSpineX();
    const baseX = side === "left" ? (spineX - this.pageW) : spineX;
    return {
      sx: baseX + (px / 720) * this.pageW,
      sy: this.topY + (py / 1080) * this.pageH
    };
  }

  /** 获取选中贴纸在屏幕上的控制手柄坐标（右上角删除 ×、右下角旋转缩放 ↻） */
  getStickerHandles(st) {
    const def = STICKER_LIBRARY.find((d) => d.id === st.typeId);
    if (!def) return null;
    const { sx, sy } = this.pageToScreenCoords(st.side, st.x, st.y);
    const scaleX = this.pageW / 720;
    const hw = (def.w * (st.scale || 1) * scaleX) / 2 + 8;
    const hh = (def.h * (st.scale || 1) * scaleX) / 2 + 8;
    const rot = st.rotation || 0;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const toScreen = (lx, ly) => ({
      x: sx + lx * cos - ly * sin,
      y: sy + lx * sin + ly * cos
    });
    return {
      center: { x: sx, y: sy },
      hw,
      hh,
      rot,
      del: toScreen(hw, -hh),
      transform: toScreen(hw, hh)
    };
  }

  /** 返回当前选中贴纸在画布 CSS 坐标系下的边界，用于定位原生 DOM 悬浮微控条 */
  getSelectedStickerScreenBox() {
    if (!this.selectedStickerUid || !this.isOpen || this.openProgress < 0.99 || this.anim || this.isDragging || this.stickerDragMode) {
      return null;
    }
    const sel = this.placedStickers.find((s) => s.uid === this.selectedStickerUid);
    if (!sel) return null;
    const h = this.getStickerHandles(sel);
    if (!h) return null;
    // 计算旋转后的外接矩形上下边界
    const absCos = Math.abs(Math.cos(h.rot));
    const absSin = Math.abs(Math.sin(h.rot));
    const halfSpanY = h.hw * absSin + h.hh * absCos;
    return {
      cx: h.center.x,
      topY: h.center.y - halfSpanY,
      bottomY: h.center.y + halfSpanY,
      viewW: this.viewW,
      viewH: this.viewH
    };
  }

  /** 约束贴纸不得落入左页拍立得相框禁贴区（自动沿相框外缘滑出） */
  clampStickerPosition(side, x, y, typeId, scale = 1) {
    let cx = Math.max(48, Math.min(672, x));
    let cy = Math.max(48, Math.min(1032, y));
    if (side !== "left") {
      return { side, x: cx, y: cy, blocked: false };
    }
    const def = STICKER_LIBRARY.find((d) => d.id === typeId) || { w: 100, h: 100 };
    const padX = Math.min(72, (def.w * scale) * 0.42);
    const padY = Math.min(72, (def.h * scale) * 0.42);
    // 左页拍立得相框区域：x ∈ [106, 614], y ∈ [234, 846]
    const minX = 102 - padX;
    const maxX = 618 + padX;
    const minY = 230 - padY;
    const maxY = 850 + padY;

    if (cx > minX && cx < maxX && cy > minY && cy < maxY) {
      const distTop = cy - minY;
      const distBot = maxY - cy;
      if (distTop <= distBot) {
        cy = Math.max(48, minY);
      } else {
        cy = Math.min(1032, maxY);
      }
      return { side: "left", x: cx, y: cy, blocked: true };
    }
    return { side: "left", x: cx, y: cy, blocked: false };
  }

  /** 对当前选中的贴纸执行旋转、缩放或删除操作 */
  mutateSelectedSticker(action) {
    if (!this.selectedStickerUid) return false;
    const idx = this.placedStickers.findIndex((s) => s.uid === this.selectedStickerUid);
    if (idx < 0) return false;
    const sel = this.placedStickers[idx];
    if (action === "rot-l") {
      sel.rotation = (sel.rotation || 0) - Math.PI / 12;
    } else if (action === "rot-r") {
      sel.rotation = (sel.rotation || 0) + Math.PI / 12;
    } else if (action === "scale-d") {
      sel.scale = Math.max(0.45, (sel.scale || 1) - 0.16);
    } else if (action === "scale-u") {
      sel.scale = Math.min(2.2, (sel.scale || 1) + 0.16);
    } else if (action === "del") {
      this.placedStickers.splice(idx, 1);
      this.selectedStickerUid = null;
    }
    this.compositeStickers();
    if (this.onStickersChange) this.onStickersChange(this.placedStickers);
    return true;
  }

  /** 命中测试：按绘制逆序（最上层优先）检测点中哪张贴纸 */
  hitTestSticker(mx, my) {
    for (let i = this.placedStickers.length - 1; i >= 0; i--) {
      const st = this.placedStickers[i];
      const def = STICKER_LIBRARY.find((d) => d.id === st.typeId);
      if (!def) continue;
      const { sx, sy } = this.pageToScreenCoords(st.side, st.x, st.y);
      const dx = mx - sx;
      const dy = my - sy;
      const rot = -(st.rotation || 0);
      const lx = dx * Math.cos(rot) - dy * Math.sin(rot);
      const ly = dx * Math.sin(rot) + dy * Math.cos(rot);
      const scaleToScreen = (this.pageW / 720) * (st.scale || 1);
      const hw = Math.max(24, (def.w * scaleToScreen) / 2 + 12);
      const hh = Math.max(24, (def.h * scaleToScreen) / 2 + 12);
      if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) {
        return st;
      }
    }
    return null;
  }

  /** 重置并启动“活人感”逐笔手写显现（翻开内页瞬间触发） */
  startInkReveal() {
    this.writeStartTime = performance.now() + 180; // 略微等纸页掀开一点再落笔
    this.writeActive = true;
    this.writeCompleted = false;
    this.renderInkFrame(0);
  }

  /** 若已在合上状态，保持空白底纸待落笔；若正在改字预览则立即显示完整文字 */
  renderAllInkImmediately() {
    this.writeActive = false;
    this.writeCompleted = true;
    this.renderInkFrame(this.writeTotalMs + 500);
  }

  setLightFromNormalized(nx, ny) {
    if (this.foilRenderer) {
      this.foilRenderer.setLightFromNormalized(nx, ny);
    }
  }

  /** 丝滑抛物线弧度翻开或合上（双向完整卷角效果） */
  animateOpen(open) {
    if (this.isBack) {
      this.isBack = false;
      this.targetFlip = 0;
    }
    this.isOpen = open;
    const endX = open ? -this.pageW : this.pageW;
    // 确保合上起步立即脱离静止阈值，第一帧即进入完整几何卷角
    const startX = (!open && this.px <= -this.pageW + 2) ? (-this.pageW + 6) : this.px;
    const startY = (!open && this.py >= this.pageH - 2) ? (this.pageH - 18) : this.py;
    this.px = startX;
    this.py = startY;
    this.anim = {
      fromX: startX,
      fromY: startY,
      toX: endX,
      toY: this.pageH,
      start: performance.now(),
      duration: 840,
      arcLift: this.pageH * 0.28 // 双向翻页中段纸角优雅抬起，弧度饱满清晰
    };
    if (open) {
      this.startInkReveal();
    }
    if (this.onStateChange) this.onStateChange({ isOpen: this.isOpen, isBack: this.isBack });
  }

  setFlipBack(back) {
    if (back && this.isOpen) {
      this.isOpen = false;
      this.px = this.pageW;
      this.py = this.pageH;
      this.targetPx = this.pageW;
      this.targetPy = this.pageH;
      this.openProgress = 0;
      this.anim = null;
    }
    this.isBack = back;
    this.targetFlip = back ? 1 : 0;
    if (this.onStateChange) this.onStateChange({ isOpen: this.isOpen, isBack: this.isBack });
  }

  /* ==========================================================================
     指针交互：纸角微翘 + 双向跟手拖拽卷页 + 松手单击触发拍立得/署名
     ========================================================================== */
  bindPointerEvents() {
    // 彻底拦截浏览器原生拖拽与文本划词（防止触发国产浏览器“松开鼠标以搜索文本”打开新标签页）
    this.canvas.addEventListener("dragstart", (e) => e.preventDefault());
    this.canvas.addEventListener("selectstart", (e) => e.preventDefault());
    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) e.preventDefault();
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      if (window.getSelection) {
        try { window.getSelection().removeAllRanges(); } catch {}
      }

      if (this.isBack) {
        this.setFlipBack(false);
        return;
      }
      const { mx, my } = this.getLocalPointer(e);

      // 翻开静止态：优先处理已贴入内页的手账贴纸（点击选中 + 自由拖拽移动，旋转/缩放/删除交由悬浮原生工具条）
      if (this.isOpen && this.openProgress > 0.94 && !this.anim) {
        const hitSt = this.hitTestSticker(mx, my);
        if (hitSt) {
          // 置顶当前点击的贴纸
          const idx = this.placedStickers.findIndex((s) => s.uid === hitSt.uid);
          if (idx >= 0 && idx < this.placedStickers.length - 1) {
            this.placedStickers.splice(idx, 1);
            this.placedStickers.push(hitSt);
          }
          this.selectedStickerUid = hitSt.uid;
          this.stickerDragMode = "move";
          const { sx, sy } = this.pageToScreenCoords(hitSt.side, hitSt.x, hitSt.y);
          this.stickerDragOffset = { x: mx - sx, y: my - sy };
          this.compositeStickers();
          if (this.onStickersChange) this.onStickersChange(this.placedStickers);
          this.canvas.style.cursor = "grabbing";
          try { this.canvas.setPointerCapture(e.pointerId); } catch {}
          return;
        }

        // 若当前有选中的贴纸，点空白处仅取消选中框并立即 return，绝不误触发合页！
        if (this.selectedStickerUid) {
          this.selectedStickerUid = null;
          this.compositeStickers();
          if (this.onStickersChange) this.onStickersChange(this.placedStickers);
          return;
        }
      }

      const spineX = this.getSpineX();
      const relX = mx - spineX;
      const relY = my - this.topY;

      // 放宽边缘 28px 命中容错，方便随手按住纸页边缘拖拽翻页
      const pad = 28;
      const onRight = relX >= -pad && relX <= this.pageW + pad && relY >= -pad && relY <= this.pageH + pad;
      const onLeft = relX >= -this.pageW - pad && relX <= pad && relY >= -pad && relY <= this.pageH + pad;

      if ((!this.isOpen && onRight) || (this.isOpen && (onLeft || onRight))) {
        this.anim = null;
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartClientX = e.clientX;
        this.dragStartClientY = e.clientY;
        this.dragDownMx = mx;
        this.dragDownMy = my;
        this.dragStartPx = this.isOpen ? -this.pageW : this.pageW;
        this.dragStartPy = this.pageH;
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {}
      }
    });

    this.canvas.addEventListener("pointermove", (e) => {
      if (this.isDragging || this.stickerDragMode) e.preventDefault();
      const { mx, my } = this.getLocalPointer(e);

      // 处理贴纸拖拽移动 / 旋转缩放
      if (this.stickerDragMode && this.selectedStickerUid) {
        const sel = this.placedStickers.find((s) => s.uid === this.selectedStickerUid);
        if (sel) {
          if (this.stickerDragMode === "move") {
            const targetSx = mx - this.stickerDragOffset.x;
            const targetSy = my - this.stickerDragOffset.y;
            const mapped = this.screenToPageCoords(targetSx, targetSy);
            const clamped = this.clampStickerPosition(mapped.side, mapped.x, mapped.y, sel.typeId, sel.scale || 1);
            sel.side = clamped.side;
            sel.x = clamped.x;
            sel.y = clamped.y;
            this.polaroidZoneBlocked = clamped.blocked;
            this.compositeStickers();
            this.canvas.style.cursor = clamped.blocked ? "not-allowed" : "grabbing";
          } else if (this.stickerDragMode === "transform" && this.stickerTransformStart) {
            const st = this.stickerTransformStart;
            const dx = mx - st.centerX;
            const dy = my - st.centerY;
            const dist = Math.max(12, Math.hypot(dx, dy));
            const ang = Math.atan2(dy, dx);
            sel.scale = Math.max(0.45, Math.min(2.1, st.origScale * (dist / st.startDist)));
            sel.rotation = st.origRot + (ang - st.startAngle);
            this.compositeStickers();
            this.canvas.style.cursor = "nwse-resize";
          }
        }
        return;
      }

      // 实时驱动封面 24K 局部烫金反光
      this.setLightFromNormalized(mx / Math.max(1, this.viewW), my / Math.max(1, this.viewH));

      if (this.isBack) {
        this.canvas.style.cursor = "pointer";
        return;
      }

      const spineX = this.getSpineX();
      const relX = mx - spineX;
      const relY = my - this.topY;

      if (this.isDragging) {
        const dx = e.clientX - this.dragStartClientX;
        const dy = e.clientY - this.dragStartClientY;
        if (Math.hypot(dx, dy) > 6) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          // 相对位移驱动页角：按住纸面任意位置拖动都能丝滑掀起卷角（不再死磕精确右下角点）
          const nextRawX = this.dragStartPx + dx * 1.15;
          // 拖动时自然微抬页角，营造真实掀纸手感
          const liftBias = Math.min(this.pageH * 0.25, Math.abs(dx) * 0.22);
          const nextRawY = this.dragStartPy + dy * 0.55 - liftBias;
          const constrained = this.constrainCorner(nextRawX, nextRawY);
          this.targetPx = constrained.x;
          this.targetPy = constrained.y;
          this.canvas.style.cursor = "grabbing";
        }
        return;
      }

      // 翻开态：检测是否悬停在贴纸、拍立得相纸或右下角署名上
      if (this.isOpen && this.openProgress > 0.94) {
        if (this.hitTestSticker(mx, my)) {
          this.canvas.style.cursor = "move";
          return;
        }
        this.hoverPolaroid = this.isInsideRect(mx, my, this.polaroidHitRect);
        this.hoverSignature = this.isInsideRect(mx, my, this.signatureHitRect);
        this.canvas.style.cursor = (this.hoverPolaroid || this.hoverSignature) ? "pointer" : "grab";
        return;
      }

      // 合上态：检测是否悬停在右下角附近 -> 触发“纸角轻轻翘起”效果！
      this.hoverPolaroid = false;
      const distToCorner = Math.hypot(relX - this.pageW, relY - this.pageH);
      if (!this.isOpen && !this.anim && distToCorner < this.pageW * 0.48 && relX > this.pageW * 0.45 && relY > this.pageH * 0.45) {
        this.hoverCorner = true;
        const peek = this.constrainCorner(this.pageW - 46, this.pageH - 26);
        this.targetPx = peek.x;
        this.targetPy = peek.y;
        this.canvas.style.cursor = "grab";
      } else if (!this.isOpen && !this.anim) {
        this.hoverCorner = false;
        this.targetPx = this.pageW;
        this.targetPy = this.pageH;
        this.canvas.style.cursor = (relX >= 0 && relX <= this.pageW && relY >= 0 && relY <= this.pageH) ? "pointer" : "default";
      }
    });

    const finishDrag = (e) => {
      if (this.stickerDragMode) {
        this.stickerDragMode = null;
        this.stickerTransformStart = null;
        this.polaroidZoneBlocked = false;
        this.canvas.style.cursor = "default";
        try {
          if (e && e.pointerId !== undefined) this.canvas.releasePointerCapture(e.pointerId);
        } catch {}
        this.compositeStickers();
        if (this.onStickersChange) this.onStickersChange(this.placedStickers);
        return;
      }
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.style.cursor = "default";
      try {
        if (e && e.pointerId !== undefined) this.canvas.releasePointerCapture(e.pointerId);
      } catch {}

      if (!this.dragMoved) {
        // 未拖动（纯单击）：若点在拍立得或署名上则触发对应功能
        if (this.isOpen && this.openProgress > 0.94) {
          if (this.isInsideRect(this.dragDownMx, this.dragDownMy, this.polaroidHitRect)) {
            if (this.onPolaroidClick) this.onPolaroidClick();
            return;
          }
          if (this.isInsideRect(this.dragDownMx, this.dragDownMy, this.signatureHitRect)) {
            if (this.onSignatureClick) this.onSignatureClick();
            return;
          }
          // 内页贴有贴纸时，单击内页空白处绝不误触发合页（合页请拖动翻回或点下方「合上贺卡」）
          if (this.placedStickers.length > 0) {
            return;
          }
        }
        this.animateOpen(!this.isOpen);
      } else {
        // 拖动松手：合上态向左拉过 25% 即顺势翻开；翻开态向右拉过 25% 即顺势合上
        const shouldOpen = this.isOpen
          ? (this.px < -this.pageW * 0.45)
          : (this.px < this.pageW * 0.55);
        this.animateOpen(shouldOpen);
      }
    };

    this.canvas.addEventListener("pointerup", finishDrag);
    this.canvas.addEventListener("pointercancel", finishDrag);
    this.canvas.addEventListener("pointerleave", () => {
      if (!this.isDragging && !this.isOpen && !this.anim) {
        this.hoverCorner = false;
        this.targetPx = this.pageW;
        this.targetPy = this.pageH;
      }
    });
  }

  getLocalPointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      mx: e.clientX - rect.left,
      my: e.clientY - rect.top
    };
  }

  isInsideRect(mx, my, r) {
    if (!r) return false;
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  }

  /* ==========================================================================
     高分 2D Canvas 烘焙内页与背面（支持 8 种世界手工名纸材质）
     ========================================================================== */
  drawPaperBase(ctx, w, h) {
    paintPaperTexture(ctx, w, h, this.paperStock);
  }

  bakeInsideLeft({ caption, polaroidImgEl }) {
    const ctx = this.offLeftBase.getContext("2d");
    const w = this.offLeftBase.width;
    const h = this.offLeftBase.height;
    const stock = this.paperStock;
    this.drawPaperBase(ctx, w, h);

    ctx.strokeStyle = stock.borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.save();
    ctx.translate(w / 2, h * 0.5);
    ctx.rotate(-0.022);

    // 高定暖象牙档案级相纸底托（告别刺眼廉价纯白，融入信纸纸艺氛围）
    const pw = 508;
    const ph = 612;
    ctx.shadowColor = "rgba(38, 26, 15, 0.22)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 14;

    const frameGrad = ctx.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
    frameGrad.addColorStop(0, "#f7f1e5");
    frameGrad.addColorStop(0.55, "#f0e7d6");
    frameGrad.addColorStop(1, "#e6dac4");
    ctx.fillStyle = frameGrad;
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.shadowColor = "transparent";

    // 相纸外沿极细压印边 + 内框烫金细线
    ctx.strokeStyle = "rgba(136, 108, 72, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-pw / 2 + 1, -ph / 2 + 1, pw - 2, ph - 2);
    ctx.strokeStyle = "rgba(166, 124, 60, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-pw / 2 + 12, -ph / 2 + 12, pw - 24, ph - 24);

    // 照片内凹压痕槽（Debossed Photo Well）
    const imgSize = 442;
    const imgX = -imgSize / 2;
    const imgY = -ph / 2 + 34;

    ctx.fillStyle = "#221d1a";
    ctx.fillRect(imgX, imgY, imgSize, imgSize);

    if (polaroidImgEl && polaroidImgEl.complete && polaroidImgEl.naturalWidth > 0) {
      ctx.drawImage(polaroidImgEl, imgX, imgY, imgSize, imgSize);
    } else {
      ctx.fillStyle = "rgba(246, 238, 224, 0.8)";
      ctx.font = '34px "Noto Serif SC", serif';
      ctx.textAlign = "center";
      ctx.fillText("◎", 0, imgY + imgSize * 0.42);
      ctx.font = '25px "Noto Serif SC", serif';
      ctx.fillText("轻触此处 · 胶片现拍", 0, imgY + imgSize * 0.55);
      ctx.fillStyle = "rgba(246, 238, 224, 0.52)";
      ctx.font = '20px "Noto Serif SC", serif';
      ctx.fillText("或贴入一张珍藏照片", 0, imgY + imgSize * 0.64);
    }

    // 照片四边微妙内阴影（模拟真实相片嵌进厚卡纸槽的立体感，保持极简纯净）
    ctx.strokeStyle = "rgba(32, 22, 14, 0.24)";
    ctx.lineWidth = 2;
    ctx.strokeRect(imgX + 0.5, imgY + 0.5, imgSize - 1, imgSize - 1);

    // 底部配文
    ctx.fillStyle = "#5a4636";
    ctx.font = '34px "Ma Shan Zheng", "Noto Serif SC", serif';
    ctx.textAlign = "center";
    ctx.fillText(caption || "Winter Memory · 2026", 0, ph / 2 - 48);
    ctx.restore();

    // 合成左页可移动手账贴纸
    const outCtx = this.offLeft.getContext("2d");
    outCtx.clearRect(0, 0, w, h);
    outCtx.drawImage(this.offLeftBase, 0, 0);
    paintPlacedStickers(outCtx, this.placedStickers, "left", this.stickerDragMode === "move" ? this.selectedStickerUid : null);
  }

  bakeInsideRight({ card, to, body, from, date }) {
    const bgCtx = this.offRightBg.getContext("2d");
    const w = this.offRightBg.width;
    const h = this.offRightBg.height;
    const stock = this.paperStock;

    // 1. 烘焙纯净底纸（含纸纹、双细线框、顶部印记）
    this.drawPaperBase(bgCtx, w, h);
    bgCtx.strokeStyle = stock.borderColor;
    bgCtx.lineWidth = 2;
    bgCtx.strokeRect(28, 28, w - 56, h - 56);
    bgCtx.strokeStyle = stock.borderColor;
    bgCtx.globalAlpha = 0.45;
    bgCtx.lineWidth = 1;
    bgCtx.strokeRect(38, 38, w - 76, h - 76);
    bgCtx.globalAlpha = 1;

    bgCtx.fillStyle = stock.accent;
    bgCtx.font = '500 22px "Cormorant Garamond", Georgia, serif';
    bgCtx.textAlign = "center";
    bgCtx.fillText(card.ornament || "✦ WINTER ATELIER ✦", w / 2, 108);

    // 2. 拆解每个字符坐标与自然手写节奏（消除单字孤行，总时长约 2.3~2.8 秒利落写完）
    const bodyFont = '37px "Ma Shan Zheng", "Noto Serif SC", serif';
    const salFont = '45px "Ma Shan Zheng", "Noto Serif SC", serif';
    const signFont = '37px "Ma Shan Zheng", "Noto Serif SC", serif';
    const dateFont = '23px "Cormorant Garamond", Georgia, serif';

    bgCtx.font = bodyFont;
    const maxLineW = w - 116; // 放宽行宽避免“光，”类单字孤行
    const paragraphs = (body || "").split("\n");
    const wrappedLines = [];
    for (const para of paragraphs) {
      let line = "";
      for (const ch of para) {
        const test = line + ch;
        if (bgCtx.measureText(test).width > maxLineW && line.length > 0) {
          wrappedLines.push(line);
          line = ch;
        } else {
          line = test;
        }
      }
      if (line) wrappedLines.push(line);
    }

    const lineH = 66;
    const salutationGap = 86;
    const totalBlockH = salutationGap + wrappedLines.length * lineH;
    const usableCenterY = (140 + (h - 200)) * 0.5;
    const startY = Math.max(210, usableCenterY - totalBlockH * 0.5 + 24);

    const tokens = [];
    let cursorMs = 0;

    const pushLineTokens = (text, centerX, baselineY, font, fontSize, color, align = "center", charMs = 46) => {
      bgCtx.font = font;
      const totalW = bgCtx.measureText(text).width;
      let startX = align === "center" ? (centerX - totalW / 2) : (align === "right" ? (centerX - totalW) : centerX);
      for (const ch of text) {
        const cw = bgCtx.measureText(ch).width;
        const isPause = /[，。！？、：；,.!?:;]/.test(ch);
        const dur = ch.trim() === "" ? 16 : (isPause ? charMs * 1.15 : charMs * (0.9 + (tokens.length % 3) * 0.1));
        tokens.push({
          ch,
          x: startX,
          y: baselineY,
          w: Math.max(cw, 8),
          h: fontSize * 1.25,
          font,
          color,
          startMs: cursorMs,
          durMs: dur * 1.8 // 运笔扫过更从容自然，清晰呈现一笔一笔落墨的活人感
        });
        cursorMs += isPause ? dur * 1.85 : dur;
        startX += cw;
      }
    };

    // 称呼
    pushLineTokens(`Dear ${to}：`, w / 2, startY, salFont, 45, stock.textMain, "center", 68);
    cursorMs += 170;

    // 正文每行（放慢约 1.5 倍，全程约 3.6~4 秒，从容清晰不拖沓）
    const totalChars = Math.max(12, wrappedLines.join("").length);
    const bodyCharMs = Math.max(46, Math.min(78, 2850 / totalChars));
    let y = startY + salutationGap;
    for (const line of wrappedLines) {
      pushLineTokens(line, w / 2, y, bodyFont, 37, stock.textBody, "center", bodyCharMs);
      cursorMs += 120;
      y += lineH;
    }

    // 落款与日期
    cursorMs += 150;
    const sign = from.startsWith("——") ? from : `—— ${from}`;
    pushLineTokens(sign, w - 74, h - 122, signFont, 37, stock.textMain, "right", 56);
    cursorMs += 85;
    pushLineTokens(date || "DEC 25, 2026", w - 74, h - 78, dateFont, 23, stock.textMuted, "right", 32);

    this.writeTokens = tokens;
    this.writeTotalMs = cursorMs + 160;

    // 如果当前已经翻开（例如用户在侧边工坊实时改字/换纸），立即完整显示最新文字；否则等翻开时逐笔落墨
    if (this.isOpen && !this.writeActive) {
      this.renderAllInkImmediately();
    } else {
      this.renderInkFrame(this.writeCompleted ? this.writeTotalMs + 500 : 0);
    }
  }

  /**
   * 按当前时间 elapsedMs 渲染“一笔一笔斜向落墨”的活人感手写帧
   */
  renderInkFrame(elapsedMs) {
    const ctx = this.offRight.getContext("2d");
    const w = this.offRight.width;
    const h = this.offRight.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.offRightBg, 0, 0);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    for (let i = 0; i < this.writeTokens.length; i++) {
      const tk = this.writeTokens[i];
      if (elapsedMs <= tk.startMs) break;

      const p = Math.min(1, (elapsedMs - tk.startMs) / tk.durMs);
      ctx.font = tk.font;
      ctx.fillStyle = tk.color;

      if (p >= 1) {
        ctx.fillText(tk.ch, tk.x, tk.y);
      } else {
        // 模拟汉字书写习惯：从左上到右下（兼顾横折撇捺方向）斜向运笔渐显 + 润墨透明度
        const ease = 1 - Math.pow(1 - p, 2);
        ctx.save();
        const left = tk.x - 4;
        const top = tk.y - tk.h * 0.88;
        const boxW = tk.w + 10;
        const boxH = tk.h * 1.18;

        // 45° 斜向落笔裁剪多边形（随进度从左上扫向右下，呈现一笔一笔写出的活人感）
        const sweep = ease * (boxW + boxH);
        ctx.beginPath();
        ctx.moveTo(left, top);
        ctx.lineTo(left + Math.min(boxW, sweep), top);
        if (sweep > boxW) {
          ctx.lineTo(left + boxW, top + Math.min(boxH, sweep - boxW));
        }
        if (sweep > boxH) {
          ctx.lineTo(left + Math.min(boxW, sweep - boxH), top + boxH);
        }
        ctx.lineTo(left, top + Math.min(boxH, sweep));
        ctx.closePath();
        ctx.clip();

        ctx.globalAlpha = 0.25 + 0.75 * ease;
        ctx.fillText(tk.ch, tk.x, tk.y);
        ctx.restore();
      }
    }

    // 叠画右页用户自由拼贴的贴纸（实时随拖拽/缩放刷新，且随卷页自然弯曲）
    paintPlacedStickers(ctx, this.placedStickers, "right", this.stickerDragMode === "move" ? this.selectedStickerUid : null);
  }

  bakeBackFace({ card }) {
    const ctx = this.offBack.getContext("2d");
    const w = this.offBack.width;
    const h = this.offBack.height;
    const stock = this.paperStock;
    this.drawPaperBase(ctx, w, h);

    ctx.strokeStyle = stock.borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    ctx.save();
    ctx.translate(w / 2, h * 0.36);
    ctx.rotate(-0.14);
    ctx.strokeStyle = stock.accent;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = stock.accent;
    ctx.textAlign = "center";
    ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("WINTER ATELIER", 0, -32);
    ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("2026–2027", 0, 12);
    ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("PAR AVION", 0, 48);
    ctx.restore();

    ctx.fillStyle = stock.textBody;
    ctx.font = '28px "Noto Serif SC", serif';
    ctx.textAlign = "center";
    const quote = card.quote || "";
    const mid = Math.ceil(quote.length / 2);
    if (quote.length > 14) {
      ctx.fillText(quote.slice(0, mid), w / 2, h * 0.62);
      ctx.fillText(quote.slice(mid), w / 2, h * 0.67);
    } else {
      ctx.fillText(quote, w / 2, h * 0.64);
    }

    ctx.fillStyle = stock.textMuted;
    ctx.font = '22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${stock.name} · NO. ${card.num}`, w / 2, h * 0.84);
  }

  /* ==========================================================================
     渲染主循环：真实几何卷角翻页 + 动态投影 + 折痕高光
     ========================================================================== */
  startLoop() {
    const tick = (now) => {
      this.updatePhysics(now);
      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  updatePhysics(now) {
    // 1. 背面翻转平滑插值
    this.flipProgress += (this.targetFlip - this.flipProgress) * 0.12;

    // 2. 自动翻页抛物线动画（带真实起势与温柔落平）
    if (this.anim) {
      const t = Math.min(1, (now - this.anim.start) / this.anim.duration);
      // Cubic ease-in-out
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const rawX = this.anim.fromX + (this.anim.toX - this.anim.fromX) * ease;
      const rawY = this.anim.fromY + (this.anim.toY - this.anim.fromY) * ease - Math.sin(ease * Math.PI) * this.anim.arcLift;
      const c = this.constrainCorner(rawX, rawY);
      this.px = c.x;
      this.py = c.y;
      this.targetPx = c.x;
      this.targetPy = c.y;
      if (t >= 1) {
        this.anim = null;
      }
    } else {
      // 拖拽或悬停纸角微翘的阻尼跟随
      this.px += (this.targetPx - this.px) * 0.2;
      this.py += (this.targetPy - this.py) * 0.2;
    }

    // 计算展开进度 0..1
    this.openProgress = Math.max(0, Math.min(1, (this.pageW - this.px) / (2 * this.pageW)));

    // 拖拽翻开过半时若尚未启动手写落墨，也自动触发逐笔显现！
    if (this.openProgress > 0.35 && !this.writeActive && !this.writeCompleted) {
      this.startInkReveal();
    }
    if (this.openProgress < 0.04 && !this.isOpen) {
      this.writeActive = false;
      this.writeCompleted = false;
    }

    // 逐帧推进“活人感”手写落墨动画
    if (this.writeActive) {
      const elapsed = Math.max(0, now - this.writeStartTime);
      this.renderInkFrame(elapsed);
      if (elapsed >= this.writeTotalMs) {
        this.writeActive = false;
        this.writeCompleted = true;
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    // 背面翻转态（简洁物理水平翻转，无穿模）
    if (this.flipProgress > 0.01) {
      this.renderBackFlip(ctx);
      ctx.restore();
      return;
    }

    const spineX = this.getSpineX();
    const topY = this.topY;
    const W = this.pageW;
    const H = this.pageH;

    // 更新拍立得热区 + 右下角署名点击热区
    if (this.openProgress > 0.94) {
      this.polaroidHitRect = {
        x: spineX - W + W * 0.14,
        y: topY + H * 0.16,
        w: W * 0.72,
        h: H * 0.58
      };
      this.signatureHitRect = {
        x: spineX + W * 0.32,
        y: topY + H * 0.82,
        w: W * 0.62,
        h: H * 0.14
      };
    } else {
      this.polaroidHitRect = null;
      this.signatureHitRect = null;
    }

    // 桌面主体柔和投影（类似 bubbbly 的左上自然光 -> 右下柔和投影）
    ctx.save();
    ctx.shadowColor = "rgba(42, 30, 18, 0.22)";
    ctx.shadowBlur = 42;
    ctx.shadowOffsetX = 10;
    ctx.shadowOffsetY = 22;
    ctx.fillStyle = "#f5efe3";
    if (this.openProgress > 0.992) {
      ctx.fillRect(spineX - W, topY, W * 2, H);
    } else {
      ctx.fillRect(spineX, topY, W, H);
    }
    ctx.restore();

    // 情况 A：完全合上（零折痕，纯享高分 24K 局部烫金封面）
    const distFromCorner = Math.hypot(this.px - W, this.py - H);
    if (distFromCorner < 0.8) {
      ctx.drawImage(this.foilCanvas, spineX, topY, W, H);
      this.drawCardEdge(ctx, spineX, topY, W, H);
      ctx.restore();
      return;
    }

    // 情况 B：完全翻开（仅在静止且完全贴平到 -W 时才切平展双页，彻底去掉歪斜虚线框）
    if (!this.anim && !this.isDragging && this.openProgress > 0.996) {
      ctx.drawImage(this.offLeft, spineX - W, topY, W, H);
      ctx.drawImage(this.offRight, spineX, topY, W, H);
      this.drawSpineCrease(ctx, spineX, topY, H);
      this.drawCardEdge(ctx, spineX - W, topY, W * 2, H);
      this.drawSelectedStickerOverlay(ctx);
      ctx.restore();
      return;
    }

    // 情况 C：真实几何卷角翻页中！（零穿模 3 层物理合成）
    const Cx = spineX + W;
    const Cy = topY + H;
    const Px = spineX + this.px;
    const Py = topY + this.py;

    const Mx = (Cx + Px) * 0.5;
    const My = (Cy + Py) * 0.5;
    let nx = Cx - Px;
    let ny = Cy - Py;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    const theta = Math.atan2(ny, nx);
    const BIG = Math.max(this.viewW, this.viewH) * 3;

    // 1. 被掀开露出的右侧内页（insideRight）+ 封面投下的真实动态阴影
    ctx.save();
    ctx.beginPath();
    ctx.rect(spineX, topY, W, H);
    ctx.clip();

    ctx.save();
    ctx.translate(Mx, My);
    ctx.rotate(theta);
    ctx.beginPath();
    ctx.rect(0, -BIG, BIG, BIG * 2); // (Q - M)·N > 0 半平面
    ctx.clip();
    ctx.rotate(-theta);
    ctx.translate(-Mx, -My);

    ctx.drawImage(this.offRight, spineX, topY, W, H);

    // 封面掀开时投射在右侧信纸上的真实阴影（紧贴折痕线向外柔化）
    ctx.save();
    ctx.translate(Mx, My);
    ctx.rotate(theta);
    const castW = Math.min(72, len * 0.35);
    const castGrad = ctx.createLinearGradient(0, 0, castW, 0);
    castGrad.addColorStop(0, "rgba(32, 22, 14, 0.32)");
    castGrad.addColorStop(0.45, "rgba(32, 22, 14, 0.12)");
    castGrad.addColorStop(1, "rgba(32, 22, 14, 0)");
    ctx.fillStyle = castGrad;
    ctx.fillRect(0, -BIG, castW, BIG * 2);
    ctx.restore();

    ctx.restore();
    ctx.restore();

    // 2. 尚未翻过去的封面正面（24K 烫金 coverFront）
    ctx.save();
    ctx.beginPath();
    ctx.rect(spineX, topY, W, H);
    ctx.clip();

    ctx.save();
    ctx.translate(Mx, My);
    ctx.rotate(theta);
    ctx.beginPath();
    ctx.rect(-BIG, -BIG, BIG, BIG * 2); // (Q - M)·N <= 0 半平面
    ctx.clip();
    ctx.rotate(-theta);
    ctx.translate(-Mx, -My);

    ctx.drawImage(this.foilCanvas, spineX, topY, W, H);
    ctx.restore();
    ctx.restore();

    // 3. 卷起并翻折到左侧的封面背面（insideLeft 拍立得页）+ 折痕圆柱光影 + 底部投影
    ctx.save();
    // 先裁切到折痕线左侧半平面 (Q - M)·N <= 0
    ctx.translate(Mx, My);
    ctx.rotate(theta);
    ctx.beginPath();
    ctx.rect(-BIG, -BIG, BIG, BIG * 2);
    ctx.clip();

    // 关于折痕线做镜像反射，把右侧矩形映射到卷折过来的位置
    ctx.scale(-1, 1);
    ctx.rotate(-theta);
    ctx.translate(-Mx, -My);

    // 限制在原右侧矩形范围内（镜像后即为精准的卷折纸页多边形）
    ctx.beginPath();
    ctx.rect(spineX, topY, W, H);
    ctx.clip();

    // 镜像抵消：把 insideLeft 水平翻转绘入，使拍立得和文字翻过来后 100% 正向可读！
    ctx.save();
    ctx.translate(spineX + W, topY);
    ctx.scale(-1, 1);
    ctx.drawImage(this.offLeft, 0, 0, W, H);
    ctx.restore();

    // 卷曲纸背的圆柱受光高光 + 折痕阴影（让纸页看起来真正有立体弧度）
    ctx.save();
    ctx.translate(Mx, My);
    ctx.rotate(theta);
    const curlW = Math.min(58, Math.max(22, len * 0.22));
    const curlGrad = ctx.createLinearGradient(0, 0, curlW, 0);
    curlGrad.addColorStop(0, "rgba(38, 26, 16, 0.22)");
    curlGrad.addColorStop(0.28, "rgba(255, 252, 245, 0.34)");
    curlGrad.addColorStop(0.75, "rgba(255, 252, 245, 0.06)");
    curlGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = curlGrad;
    ctx.fillRect(0, -BIG, curlW, BIG * 2);
    ctx.restore();

    ctx.restore();

    ctx.restore();
  }

  renderBackFlip(ctx) {
    const cx = this.viewW * 0.5;
    const W = this.pageW;
    const H = this.pageH;
    const angle = this.flipProgress * Math.PI;
    const scaleX = Math.cos(angle);
    const showBack = scaleX < 0;

    ctx.save();
    ctx.translate(cx, this.topY + H * 0.5);
    ctx.scale(Math.max(0.01, Math.abs(scaleX)), 1);

    ctx.shadowColor = "rgba(42, 30, 18, 0.24)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 18;
    ctx.drawImage(showBack ? this.offBack : this.foilCanvas, -W * 0.5, -H * 0.5, W, H);
    ctx.restore();
  }

  drawSelectedStickerOverlay(ctx) {
    if (!this.selectedStickerUid) return;
    const sel = this.placedStickers.find((s) => s.uid === this.selectedStickerUid);
    if (!sel) return;
    const h = this.getStickerHandles(sel);
    if (!h) return;

    ctx.save();
    // 贴纸外围极细暖金虚线框（旋转/缩放/删除使用清晰可靠的原生 DOM 悬浮微控条）
    ctx.translate(h.center.x, h.center.y);
    ctx.rotate(h.rot);
    ctx.strokeStyle = "rgba(166, 124, 60, 0.88)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(-h.hw, -h.hh, h.hw * 2, h.hh * 2);
    ctx.setLineDash([]);
    ctx.restore();

    // 当拖拽贴纸触及拍立得相框禁贴区时，显示优雅的相框保护提示框
    if (this.polaroidZoneBlocked) {
      const spineX = this.getSpineX();
      const px = spineX - this.pageW + (102 / 720) * this.pageW;
      const py = this.topY + (230 / 1080) * this.pageH;
      const pw = (516 / 720) * this.pageW;
      const ph = (620 / 1080) * this.pageH;
      ctx.save();
      ctx.strokeStyle = "rgba(182, 72, 72, 0.72)";
      ctx.fillStyle = "rgba(182, 72, 72, 0.06)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(154, 48, 52, 0.9)";
      ctx.font = '500 12px "Noto Serif SC", serif';
      ctx.textAlign = "center";
      ctx.fillText("相框区域保留给照片", px + pw / 2, py + 22);
      ctx.restore();
    }
  }

  drawSpineCrease(ctx, spineX, topY, H) {
    const g = ctx.createLinearGradient(spineX - 24, 0, spineX + 24, 0);
    g.addColorStop(0, "rgba(42, 30, 18, 0)");
    g.addColorStop(0.45, "rgba(42, 30, 18, 0.11)");
    g.addColorStop(0.5, "rgba(42, 30, 18, 0.18)");
    g.addColorStop(0.55, "rgba(42, 30, 18, 0.09)");
    g.addColorStop(1, "rgba(42, 30, 18, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(spineX - 24, topY, 48, H);
  }

  drawCardEdge(ctx, x, y, w, h) {
    ctx.save();
    ctx.strokeStyle = "rgba(68, 52, 34, 0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.restore();
  }
}
