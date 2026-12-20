/**
 * 胶片柔焦拍立得相机与照片滤镜引擎
 * 支持：实时摄像头朦胧柔焦/胶片颗粒/漏光/暗角预览、前后镜头切换、本地图片一键套用同款胶片感
 */

export class FilmCamera {
  constructor({ videoEl, canvasEl, errorBoxEl, flashEl, onCapture }) {
    this.video = videoEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d");
    this.errorBox = errorBoxEl;
    this.flashEl = flashEl;
    this.onCapture = onCapture;

    this.stream = null;
    this.rafId = null;
    this.facingMode = "user";
    this.filterType = "warm-film";
    this.hazeAmount = 0.55; // 0 ~ 1

    // 预生成胶片颗粒纹理，保证手机端 60fps 流畅渲染
    this.grainCanvas = this.createGrainTexture(240, 240);
    // 柔焦高光离屏画布
    this.bloomCanvas = document.createElement("canvas");
    this.bloomCanvas.width = 240;
    this.bloomCanvas.height = 240;
    this.bloomCtx = this.bloomCanvas.getContext("2d");
  }

  createGrainTexture(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const gctx = c.getContext("2d");
    const img = gctx.createImageData(w, h);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = 110 + Math.floor(Math.random() * 55);
      data[i] = v;
      data[i + 1] = v - 2;
      data[i + 2] = v - 5;
      data[i + 3] = 28;
    }
    gctx.putImageData(img, 0, 0);
    return c;
  }

  setFilter(filterType) {
    this.filterType = filterType;
  }

  setHaze(val0to100) {
    this.hazeAmount = Math.max(0, Math.min(1, val0to100 / 100));
  }

  async open() {
    this.errorBox.classList.add("hidden");
    this.stopStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.errorBox.classList.remove("hidden");
      return false;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: this.facingMode,
          width: { ideal: 720 },
          height: { ideal: 720 }
        },
        audio: false
      });
      this.video.srcObject = this.stream;
      await this.video.play();
      this.startPreviewLoop();
      return true;
    } catch (err) {
      console.warn("Camera access unavailable:", err);
      this.errorBox.classList.remove("hidden");
      return false;
    }
  }

  async switchCamera() {
    this.facingMode = this.facingMode === "user" ? "environment" : "user";
    await this.open();
  }

  stopStream() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }

  startPreviewLoop() {
    const loop = () => {
      if (!this.stream) return;
      if (this.video.readyState >= 2) {
        this.renderFilmFrame(this.video, this.canvas, this.facingMode === "user");
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  /**
   * 核心胶片柔焦渲染管线（同时用于实时视频帧与上传的静态照片）
   */
  renderFilmFrame(source, targetCanvas, mirror = false) {
    const ctx = targetCanvas.getContext("2d");
    const size = targetCanvas.width;
    const sw = source.videoWidth || source.naturalWidth || source.width;
    const sh = source.videoHeight || source.naturalHeight || source.height;
    if (!sw || !sh) return;

    // 居中裁切正方形
    const minSide = Math.min(sw, sh);
    const sx = (sw - minSide) / 2;
    const sy = (sh - minSide) / 2;

    const baseBlur = (0.35 + this.hazeAmount * 1.45).toFixed(2);
    const filterCss = this.getCssFilterString(baseBlur);

    ctx.save();
    ctx.clearRect(0, 0, size, size);
    if (mirror) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter = filterCss;
    ctx.drawImage(source, sx, sy, minSide, minSide, 0, 0, size, size);
    ctx.restore();

    // 1. 朦胧柔焦高光晕染（Orton Glow，拍出电影胶片的空气感）
    const bloomOpacity = 0.2 + this.hazeAmount * 0.34;
    this.bloomCtx.save();
    this.bloomCtx.clearRect(0, 0, 240, 240);
    if (mirror) {
      this.bloomCtx.translate(240, 0);
      this.bloomCtx.scale(-1, 1);
    }
    this.bloomCtx.filter = `blur(${(4 + this.hazeAmount * 7).toFixed(1)}px) brightness(1.12) contrast(1.08)`;
    this.bloomCtx.drawImage(source, sx, sy, minSide, minSide, 0, 0, 240, 240);
    this.bloomCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = bloomOpacity;
    ctx.drawImage(this.bloomCanvas, 0, 0, size, size);
    ctx.restore();

    // 2. 色彩氛围叠层与角落胶片漏光
    this.applyColorGradeAndLeak(ctx, size);

    // 3. 动态胶片颗粒（每帧微移噪点，还原真实胶片呼吸感）
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.35 + this.hazeAmount * 0.22;
    const ox = Math.floor(Math.random() * 40);
    const oy = Math.floor(Math.random() * 40);
    ctx.drawImage(this.grainCanvas, -ox, -oy, size + 60, size + 60);
    ctx.restore();

    // 4. 光学暗角（Vignette）
    const vig = ctx.createRadialGradient(
      size * 0.5, size * 0.5, size * 0.28,
      size * 0.5, size * 0.5, size * 0.72
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(18,10,8,0.46)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, size, size);

    // 5. 极淡的复古胶片日期水印（右下角）
    ctx.save();
    ctx.font = `600 ${Math.round(size * 0.036)}px "Courier New", monospace`;
    ctx.fillStyle = "rgba(255, 168, 92, 0.72)";
    ctx.shadowColor = "rgba(255, 110, 40, 0.65)";
    ctx.shadowBlur = 4;
    const now = new Date();
    const stamp = `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, "0")} ${String(now.getDate()).padStart(2, "0")}`;
    ctx.fillText(stamp, size - Math.round(size * 0.24), size - Math.round(size * 0.048));
    ctx.restore();
  }

  getCssFilterString(blurPx) {
    switch (this.filterType) {
      case "dreamy-haze":
        return `blur(${blurPx}px) contrast(0.9) brightness(1.06) saturate(0.88) sepia(0.18)`;
      case "retro-ccd":
        return `blur(${(blurPx * 0.75).toFixed(2)}px) contrast(1.06) brightness(0.98) saturate(0.92) hue-rotate(-8deg)`;
      case "vintage-bw":
        return `blur(${(blurPx * 0.85).toFixed(2)}px) grayscale(1) contrast(1.16) brightness(1.02)`;
      case "warm-film":
      default:
        return `blur(${blurPx}px) contrast(0.94) brightness(1.03) saturate(0.92) sepia(0.24)`;
    }
  }

  applyColorGradeAndLeak(ctx, size) {
    ctx.save();
    if (this.filterType === "warm-film") {
      // 暗部轻微泛暖灰（胶片褪色感）
      ctx.globalCompositeOperation = "lighten";
      ctx.fillStyle = "rgba(38, 24, 18, 0.22)";
      ctx.fillRect(0, 0, size, size);

      // 左上角温暖胶片漏光
      ctx.globalCompositeOperation = "screen";
      const leak = ctx.createRadialGradient(size * 0.12, size * 0.14, 0, size * 0.12, size * 0.14, size * 0.6);
      leak.addColorStop(0, "rgba(255, 152, 76, 0.28)");
      leak.addColorStop(0.5, "rgba(255, 198, 130, 0.08)");
      leak.addColorStop(1, "rgba(255, 152, 76, 0)");
      ctx.fillStyle = leak;
      ctx.fillRect(0, 0, size, size);
    } else if (this.filterType === "dreamy-haze") {
      ctx.globalCompositeOperation = "screen";
      const pink = ctx.createLinearGradient(0, 0, size, size);
      pink.addColorStop(0, "rgba(255, 210, 196, 0.2)");
      pink.addColorStop(1, "rgba(232, 200, 255, 0.14)");
      ctx.fillStyle = pink;
      ctx.fillRect(0, 0, size, size);
    } else if (this.filterType === "retro-ccd") {
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(70, 128, 210, 0.26)";
      ctx.fillRect(0, 0, size, size);
    }
    ctx.restore();
  }

  /** 咔嚓快门：输出拍立得成品 DataURL */
  capture() {
    if (!this.stream) return null;
    if (this.flashEl) {
      this.flashEl.classList.add("flash");
      setTimeout(() => this.flashEl.classList.remove("flash"), 80);
    }
    const dataUrl = this.canvas.toDataURL("image/jpeg", 0.9);
    if (this.onCapture) this.onCapture(dataUrl);
    return dataUrl;
  }

  /** 将用户上传的本地图片也处理成同款胶片柔焦拍立得 */
  processUploadedFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const tempCanvas = document.createElement("canvas");
          tempCanvas.width = 480;
          tempCanvas.height = 480;
          this.renderFilmFrame(img, tempCanvas, false);
          resolve(tempCanvas.toDataURL("image/jpeg", 0.9));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}
