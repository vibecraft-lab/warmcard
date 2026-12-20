/**
 * 隔空手势控制引擎（双引擎自适应：MediaPipe Hands 21点手部追踪 + 离线光流兜底引擎）
 * 手势能力：
 *  1. 手部移动 -> 隔空控制 3D 贺卡倾斜与烫金反光流动
 *  2. 左右挥手 -> 隔空切换上/下一张贺卡
 *  3. 张开手掌 / 举手触发 -> 隔空拆开火漆信封 或 翻开/合上贺卡
 */

export class GestureController {
  constructor({ videoEl, canvasEl, badgeEl, statusEl, onTilt, onSwipe, onAction, onFeedback }) {
    this.video = videoEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d");
    this.badgeEl = badgeEl;
    this.statusEl = statusEl;
    this.onTilt = onTilt;
    this.onSwipe = onSwipe;
    this.onAction = onAction;
    this.onFeedback = onFeedback;

    this.active = false;
    this.stream = null;
    this.rafId = null;
    this.mode = "optical"; // "mediapipe" | "optical"
    this.hands = null;
    this.processingMP = false;

    // 挥手与动作防抖冷却
    this.lastSwipeTime = 0;
    this.lastActionTime = 0;
    this.xHistory = [];
    this.openPalmFrames = 0;

    // 离线光流引擎缓冲
    this.flowCanvas = document.createElement("canvas");
    this.flowCanvas.width = 64;
    this.flowCanvas.height = 48;
    this.flowCtx = this.flowCanvas.getContext("2d", { willReadFrequently: true });
    this.prevFrame = null;
    this.smoothX = 0.5;
    this.smoothY = 0.5;
    this.trail = [];
  }

  async start() {
    if (this.active) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.statusEl.textContent = "当前环境不支持摄像头（请用 localhost 或 HTTPS）";
      return false;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } },
        audio: false
      });
      this.video.srcObject = this.stream;
      await this.video.play();
      this.active = true;
      this.prevFrame = null;
      this.xHistory = [];
      this.trail = [];

      // 先以零延迟离线光流引擎启动，同时后台尝试加载 MediaPipe 精准骨骼引擎
      this.mode = "optical";
      this.badgeEl.textContent = "🖐️ 隔空光流追踪中";
      this.statusEl.textContent = "左右挥手切卡 · 移动控光 · 上举触发拆封";
      this.loop();
      this.tryUpgradeToMediaPipe();
      return true;
    } catch (err) {
      console.warn("Gesture camera failed:", err);
      this.statusEl.textContent = "未获得摄像头权限，无法开启隔空手势";
      return false;
    }
  }

  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /** 尝试动态加载 MediaPipe Hands（若网络畅通则无缝升级为 21 点精准手势） */
  async tryUpgradeToMediaPipe() {
    try {
      if (!window.Hands) {
        await this.loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js", 4500);
      }
      if (!window.Hands || !this.active) return;

      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.62,
        minTrackingConfidence: 0.55
      });
      hands.onResults((res) => this.handleMediaPipeResults(res));
      this.hands = hands;
      this.mode = "mediapipe";
      this.badgeEl.textContent = "✨ AI 手部骨骼追踪中";
      this.statusEl.textContent = "挥手切卡 · 移动控烫金 · 张开手掌拆封/翻页";
    } catch {
      // 网络受限时安静保持离线光流引擎，不影响任何演示效果
      this.mode = "optical";
    }
  }

  loadScript(src, timeoutMs) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      const timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
      script.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      script.onerror = () => {
        clearTimeout(timer);
        reject(new Error("script error"));
      };
      document.head.appendChild(script);
    });
  }

  loop() {
    if (!this.active) return;
    if (this.video.readyState >= 2) {
      if (this.mode === "mediapipe" && this.hands) {
        if (!this.processingMP) {
          this.processingMP = true;
          this.hands.send({ image: this.video }).finally(() => {
            this.processingMP = false;
          });
        }
      } else {
        this.processOpticalFlow();
      }
    }
    this.rafId = requestAnimationFrame(() => this.loop());
  }

  /** 引擎 A：MediaPipe 21 点精准手势处理 */
  handleMediaPipeResults(results) {
    if (!this.active) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    // 绘制镜像暗调监控画面
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(this.video, 0, 0, w, h);
    ctx.restore();

    const lm = results.multiHandLandmarks && results.multiHandLandmarks[0];
    if (!lm) {
      this.openPalmFrames = 0;
      return;
    }

    // 绘制香槟金色手部骨骼关键点
    ctx.save();
    ctx.fillStyle = "#ffe5a0";
    ctx.shadowColor = "#f3c766";
    ctx.shadowBlur = 8;
    for (let i = 0; i < lm.length; i++) {
      const px = (1 - lm[i].x) * w;
      const py = lm[i].y * h;
      ctx.beginPath();
      ctx.arc(px, py, i === 8 || i === 9 ? 3.5 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 使用手掌中心（landmark 9）控制 3D 倾斜与烫金反光
    const palmX = 1 - lm[9].x; // 镜像后的 0~1
    const palmY = lm[9].y;
    this.smoothX += (palmX - this.smoothX) * 0.28;
    this.smoothY += (palmY - this.smoothY) * 0.28;
    if (this.onTilt) this.onTilt(this.smoothX, this.smoothY);

    // 挥手切卡检测
    this.detectSwipe(this.smoothX);

    // 判断是否为“张开五指手掌” -> 触发拆封/翻页
    const extendedFingers =
      (lm[8].y < lm[6].y ? 1 : 0) +
      (lm[12].y < lm[10].y ? 1 : 0) +
      (lm[16].y < lm[14].y ? 1 : 0) +
      (lm[20].y < lm[18].y ? 1 : 0);

    if (extendedFingers >= 4) {
      this.openPalmFrames++;
      if (this.openPalmFrames === 14) {
        this.triggerAction("✋ 识别到张开手掌");
      }
    } else {
      this.openPalmFrames = 0;
    }
  }

  /** 引擎 B：零依赖离线光流运动追踪（永不掉线） */
  processOpticalFlow() {
    const fw = this.flowCanvas.width;
    const fh = this.flowCanvas.height;

    // 镜像绘制到低分辨率画布做帧差
    this.flowCtx.save();
    this.flowCtx.translate(fw, 0);
    this.flowCtx.scale(-1, 1);
    this.flowCtx.drawImage(this.video, 0, 0, fw, fh);
    this.flowCtx.restore();

    const curr = this.flowCtx.getImageData(0, 0, fw, fh).data;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    // 绘制 HUD 镜像视频底图
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.globalAlpha = 0.52;
    ctx.drawImage(this.video, 0, 0, w, h);
    ctx.restore();

    if (this.prevFrame) {
      let sumX = 0;
      let sumY = 0;
      let count = 0;

      for (let y = 2; y < fh - 2; y += 2) {
        for (let x = 2; x < fw - 2; x += 2) {
          const idx = (y * fw + x) * 4;
          const diff =
            Math.abs(curr[idx] - this.prevFrame[idx]) +
            Math.abs(curr[idx + 1] - this.prevFrame[idx + 1]) +
            Math.abs(curr[idx + 2] - this.prevFrame[idx + 2]);
          if (diff > 72) {
            sumX += x;
            sumY += y;
            count++;
          }
        }
      }

      if (count > 16) {
        const nx = sumX / count / fw;
        const ny = sumY / count / fh;
        this.smoothX += (nx - this.smoothX) * 0.3;
        this.smoothY += (ny - this.smoothY) * 0.3;

        if (this.onTilt) this.onTilt(this.smoothX, this.smoothY);
        this.detectSwipe(this.smoothX);

        // 手掌举到画面上方区域并有明显动作 -> 触发拆信/翻页
        if (this.smoothY < 0.26 && count > 40) {
          this.openPalmFrames++;
          if (this.openPalmFrames >= 7) {
            this.triggerAction("🙌 隔空手势触发");
            this.openPalmFrames = 0;
          }
        } else {
          this.openPalmFrames = Math.max(0, this.openPalmFrames - 1);
        }

        this.trail.push({ x: this.smoothX * w, y: this.smoothY * h, life: 1 });
        if (this.trail.length > 14) this.trail.shift();
      }
    }

    // 绘制金色光点轨迹
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const pt = this.trail[i];
      pt.life -= 0.08;
      if (pt.life <= 0) {
        this.trail.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = pt.life;
      ctx.fillStyle = "#ffe8a3";
      ctx.shadowColor = "#f3c766";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5 * pt.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    this.prevFrame = new Uint8ClampedArray(curr);
  }

  detectSwipe(normX) {
    const now = performance.now();
    this.xHistory.push({ x: normX, t: now });
    // 只保留最近 320ms 轨迹
    while (this.xHistory.length && now - this.xHistory[0].t > 320) {
      this.xHistory.shift();
    }
    if (this.xHistory.length < 4) return;
    if (now - this.lastSwipeTime < 950) return;

    const dx = this.xHistory[this.xHistory.length - 1].x - this.xHistory[0].x;
    if (Math.abs(dx) > 0.28) {
      this.lastSwipeTime = now;
      this.xHistory = [];
      const dir = dx > 0 ? 1 : -1;
      const label = dir > 0 ? "👋 隔空右挥 · 切换贺卡" : "👋 隔空左挥 · 切换贺卡";
      this.statusEl.textContent = label;
      if (this.onFeedback) this.onFeedback(label);
      if (this.onSwipe) this.onSwipe(dir);
    }
  }

  triggerAction(label) {
    const now = performance.now();
    if (now - this.lastActionTime < 1500) return;
    this.lastActionTime = now;
    const msg = `${label} · 拆封 / 翻页`;
    this.statusEl.textContent = msg;
    if (this.onFeedback) this.onFeedback(msg);
    if (this.onAction) this.onAction();
  }
}
