/**
 * WebGL PBR 物理局部烫金与棉纸/羊皮纸法线渲染器
 * 核心原理：
 *  1. 利用过程式纤维噪声生成纸面微法线（Normal Map），让纸张保留温润哑光与手工棉纸凹凸感；
 *  2. 逐像素提取画面中的金色/香槟金/暖金高光区域作为局部烫金遮罩（Foil Mask）；
 *  3. 仅在烫金遮罩区域启用高金属度、低粗糙度的锐利各向异性高光 + ACES Filmic 色调映射，
 *     纸面区域保持哑光漫反射，彻底消除“整面塑料膜反光”的廉价感。
 */

const VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTex;
  uniform vec2 uLight;       // 光源方向 (-1..1)
  uniform float uFoilMode;   // 0: 经典红金/黑金/羊皮暖金  1: 雪夜银金星辰  2: 暖冬绘本细腻微金
  uniform float uFoilBoost;  // 烫金强度微调
  uniform float uPaperScale; // 纸纹频率
  uniform float uSleeveMode; // 0: 原卡烫金  1: 满天星闪膜  2: 碎玻璃镭射膜  3: 微光爱心膜
  varying vec2 vUv;

  // 轻量 2D 值噪声，用于生成手工棉纸/羊皮纸微凹凸法线
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float paperHeight(vec2 uv) {
    float n1 = noise(uv * uPaperScale);
    float n2 = noise(uv * uPaperScale * 2.3 + 17.3) * 0.5;
    // 轻微横向亚麻/棉纸纤维感
    float fiber = noise(vec2(uv.x * uPaperScale * 0.45, uv.y * uPaperScale * 1.9)) * 0.35;
    return (n1 + n2 + fiber) / 1.85;
  }

  // ACES Filmic 色调映射，让金属高光呈现温润金泽而非惨白死爆
  vec3 acesToneMap(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec4 tex = texture2D(uTex, vUv);
    vec3 col = tex.rgb;

    // 1. 计算棉纸/羊皮纸微法线
    float eps = 0.0022;
    float hC = paperHeight(vUv);
    float hX = paperHeight(vUv + vec2(eps, 0.0));
    float hY = paperHeight(vUv + vec2(0.0, eps));
    vec3 paperNormal = normalize(vec3((hC - hX) * 2.6, (hC - hY) * 2.6, 1.0));

    // 2. 逐像素高精度提取“真正烫金区域”遮罩（严格排除浅色羊皮纸/棉纸底色与红色玫瑰花瓣）
    float maxC = max(col.r, max(col.g, col.b));
    float minC = min(col.r, min(col.g, col.b));
    float sat = (maxC > 0.001) ? (maxC - minC) / maxC : 0.0;

    // 真实烫金的色相特征：
    // ① 暖金偏黄（R 显著高于 B，且 G 也明显高于 B）
    // ② 不是红色/玫红花瓣（R - G 不能过大）
    // ③ 绝对不是浅米/羊皮纸/白纸底色（蓝色通道 B 必须低于 0.62，且饱和度足够）
    float warmYellow = smoothstep(0.14, 0.30, col.r - col.b) *
                       smoothstep(0.06, 0.20, col.g - col.b);
    float notRedPetal = 1.0 - smoothstep(0.16, 0.34, col.r - col.g);
    float notLightPaper = 1.0 - smoothstep(0.54, 0.68, col.b);
    float hasGoldSat = smoothstep(0.24, 0.44, sat);

    // 仅用于加强细金线的锐度，不糊大片底纸
    vec3 avgNeighbor = (
      texture2D(uTex, vUv + vec2(0.003, 0.0)).rgb +
      texture2D(uTex, vUv - vec2(0.003, 0.0)).rgb +
      texture2D(uTex, vUv + vec2(0.0, 0.003)).rgb +
      texture2D(uTex, vUv - vec2(0.0, 0.003)).rgb
    ) * 0.25;
    float edgeHighlight = clamp(length(col - avgNeighbor) * 2.2, 0.0, 1.0);

    float foilMask = 0.0;
    if (uFoilMode < 0.5) {
      // 模式 0：红酒圣诞树 / 黑金烟花 / 复古羊皮玫瑰
      foilMask = warmYellow * notRedPetal * notLightPaper * hasGoldSat;
      foilMask = clamp(foilMask * (1.0 + edgeHighlight * 0.85), 0.0, 1.0);
    } else {
      // 模式 2：奶油水彩（送信小兔 / 烛光小猫）——只点亮金线框、小金星与烛光，浅色棉纸 100% 保持原色清晰
      float strictNotCream = 1.0 - smoothstep(0.50, 0.62, col.b);
      foilMask = warmYellow * notRedPetal * strictNotCream * smoothstep(0.28, 0.48, sat);
      foilMask = clamp(foilMask * (0.95 + edgeHighlight * 1.0), 0.0, 1.0);
    }

    // 3. 光照向量与视角向量（随鼠标/隔空手势动态偏移）
    vec3 V = normalize(vec3((0.5 - vUv.x) * 0.38, (0.5 - vUv.y) * 0.38, 1.0));
    vec3 L = normalize(vec3(uLight.x * 1.45, -uLight.y * 1.45, 1.05));
    vec3 H = normalize(L + V);

    // 纸面保持 100% 原始画作清晰度与饱和度，仅叠加极其微弱的纸纹受光起伏
    float ndlPaper = max(dot(paperNormal, L), 0.0);
    float paperShade = 0.96 + 0.06 * ndlPaper + (hC - 0.5) * 0.025;
    vec3 mattePaperCol = col * paperShade;

    // 烫金法线：平滑锐利，折射清晰的 24K 金属高光
    vec3 foilNormal = normalize(mix(paperNormal, vec3(0.0, 0.0, 1.0), 0.82));
    float ndhFoil = max(dot(foilNormal, H), 0.0);

    // 清晰可见的斜向流动金属扫光带（严格限制在 foilMask 烫金像素上）
    float sweepCoord = dot(vUv - 0.5, normalize(vec2(1.0, 0.62))) - (uLight.x * 0.72 - uLight.y * 0.45);
    float sweepBand = exp(-sweepCoord * sweepCoord * 18.0);
    float sweepCore = exp(-sweepCoord * sweepCoord * 58.0);

    float specSharp = pow(ndhFoil, 32.0) * 1.35;
    float specBroad = pow(ndhFoil, 8.0) * 0.42;
    float metallicGlint = (specSharp + specBroad + sweepBand * 0.9 + sweepCore * 0.85) * foilMask * uFoilBoost;

    // 24K 香槟金高光色泽
    vec3 foilTint = vec3(1.0, 0.87, 0.45);

    // 合成最终画面：原画 100% 锐利不褪色 + 局部纯正金属高光
    vec3 finalCol = mattePaperCol + foilTint * metallicGlint;

    // 收集卡本镭射冷裱闪膜叠层（随鼠标/手势角度真实变幻虹彩光斑）
    if (uSleeveMode > 0.5) {
      float anglePhase = dot(vUv - 0.5, normalize(vec2(0.85, 0.52))) * 4.5 + uLight.x * 2.2 - uLight.y * 1.4;
      vec3 holoRainbow = 0.58 + 0.42 * cos(anglePhase + vec3(0.0, 2.094, 4.188));
      float tiltFactor = clamp(0.45 + 0.55 * length(uLight), 0.35, 1.0);

      if (uSleeveMode < 1.5) {
        // 模式 1：满天星闪膜（细腻闪烁星点）
        vec2 grid = vUv * vec2(14.0, 21.0);
        vec2 cell = floor(grid);
        vec2 f = fract(grid) - 0.5;
        float rnd = hash(cell);
        vec2 offset = vec2(hash(cell + 3.1) - 0.5, hash(cell + 7.7) - 0.5) * 0.45;
        vec2 d = f - offset;
        float star = exp(-length(d) * 16.0) + exp(-(abs(d.x) * 28.0 + abs(d.y) * 5.0)) * 0.45 + exp(-(abs(d.y) * 28.0 + abs(d.x) * 5.0)) * 0.45;
        float twinkle = smoothstep(0.52, 0.96, sin(rnd * 24.0 + uLight.x * 5.0 + uLight.y * 4.0) * 0.5 + 0.5);
        finalCol += holoRainbow * star * twinkle * 0.52 * tiltFactor;
      } else if (uSleeveMode < 2.5) {
        // 模式 2：碎玻璃镭射膜（几何棱面折光）
        vec2 p = vUv * vec2(7.5, 11.2);
        vec2 ip = floor(p);
        vec2 fp = fract(p);
        float minDist = 10.0;
        float facetId = 0.0;
        for (int dy = -1; dy <= 1; dy++) {
          for (int dx = -1; dx <= 1; dx++) {
            vec2 nb = vec2(float(dx), float(dy));
            vec2 pt = vec2(hash(ip + nb + 1.3), hash(ip + nb + 5.7));
            float dist = length(nb + pt - fp);
            if (dist < minDist) {
              minDist = dist;
              facetId = hash(ip + nb + 9.2);
            }
          }
        }
        float facetFlash = smoothstep(0.62, 0.98, sin(facetId * 18.0 + uLight.x * 4.5 - uLight.y * 3.5) * 0.5 + 0.5);
        float edgeShard = smoothstep(0.38, 0.52, minDist);
        finalCol += holoRainbow * (facetFlash * 0.28 + edgeShard * facetFlash * 0.22) * tiltFactor;
      } else {
        // 模式 3：微光爱心膜（柔和香槟粉金小爱心闪斑）
        vec2 grid = vUv * vec2(8.0, 12.0);
        vec2 cell = floor(grid);
        vec2 q = (fract(grid) - 0.5) * 2.4;
        q.y = -q.y - 0.15;
        float a = q.x * q.x + q.y * q.y - 0.36;
        float heartShape = a * a * a - q.x * q.x * q.y * q.y * q.y;
        float heartMask = smoothstep(0.02, -0.02, heartShape);
        float rnd = hash(cell + 4.2);
        float shimmer = smoothstep(0.45, 0.95, sin(rnd * 20.0 + uLight.x * 4.2 + uLight.y * 3.6) * 0.5 + 0.5);
        vec3 warmRoseHolo = mix(vec3(1.0, 0.84, 0.78), holoRainbow, 0.45);
        finalCol += warmRoseHolo * heartMask * shimmer * 0.32 * tiltFactor;
      }
    }

    // 柔和限制极亮高光，不动原画暗部与中间调，保证绝不发灰、不褪色
    finalCol = min(finalCol, vec3(1.0));
    gl_FragColor = vec4(finalCol, tex.a);
  }
`;

export class FoilCardRenderer {
  constructor(canvas, { imageUrl, foilMode = 0, foilBoost = 1.15, paperScale = 150, sleeveMode = 0 }) {
    this.canvas = canvas;
    this.foilMode = foilMode;
    this.foilBoost = foilBoost;
    this.paperScale = paperScale;
    this.sleeveMode = sleeveMode;
    this.lightX = 0.25;
    this.lightY = -0.25;
    this.targetLightX = 0.25;
    this.targetLightY = -0.25;
    this.ready = false;
    this.gl = null;
    this.destroyed = false;

    this.initWebGL(imageUrl);
  }

  initWebGL(imageUrl) {
    const gl = this.canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false
    });

    if (!gl) {
      // 极少数无 WebGL 环境降级为普通高清图片绘制
      this.fallback2D(imageUrl);
      return;
    }

    this.gl = gl;
    const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      this.fallback2D(imageUrl);
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);
    this.program = program;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    this.uLight = gl.getUniformLocation(program, "uLight");
    this.uFoilMode = gl.getUniformLocation(program, "uFoilMode");
    this.uFoilBoost = gl.getUniformLocation(program, "uFoilBoost");
    this.uPaperScale = gl.getUniformLocation(program, "uPaperScale");
    this.uSleeveMode = gl.getUniformLocation(program, "uSleeveMode");

    this.texture = gl.createTexture();
    this.loadImage(imageUrl);
  }

  compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn("Shader compile error:", gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  }

  loadImage(imageUrl) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (this.destroyed || !this.gl) return;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      this.ready = true;
      this.render();
    };
    img.src = imageUrl;
  }

  updateConfig({ imageUrl, foilMode, foilBoost, paperScale, sleeveMode }) {
    if (foilMode !== undefined) this.foilMode = foilMode;
    if (foilBoost !== undefined) this.foilBoost = foilBoost;
    if (paperScale !== undefined) this.paperScale = paperScale;
    if (sleeveMode !== undefined) this.sleeveMode = sleeveMode;
    if (imageUrl && this.gl) {
      this.loadImage(imageUrl);
    } else if (imageUrl) {
      this.fallback2D(imageUrl);
    } else {
      this.render();
    }
  }

  /** 更新光照入射方向（nx, ny 为 0..1 的归一化手势/鼠标坐标） */
  setLightFromNormalized(nx, ny) {
    this.targetLightX = (nx - 0.5) * 2.0;
    this.targetLightY = (ny - 0.5) * 2.0;
    this.lightX += (this.targetLightX - this.lightX) * 0.24;
    this.lightY += (this.targetLightY - this.lightY) * 0.24;
    this.render();
  }

  render() {
    if (!this.ready || !this.gl || this.destroyed) return;
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform2f(this.uLight, this.lightX, this.lightY);
    gl.uniform1f(this.uFoilMode, this.foilMode);
    gl.uniform1f(this.uFoilBoost, this.foilBoost);
    gl.uniform1f(this.uPaperScale, this.paperScale);
    gl.uniform1f(this.uSleeveMode, this.sleeveMode);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  fallback2D(imageUrl) {
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
    };
    img.src = imageUrl;
  }

  destroy() {
    this.destroyed = true;
  }
}
