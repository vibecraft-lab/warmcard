/**
 * Netlify Serverless 服务端代理：安全隐藏 ImgBB API Key + 强制 30 天自动过期清理
 *
 * 部署后请在 Netlify 后台添加环境变量：
 *   Key:   IMGBB_API_KEY
 *   Value: 你在 https://api.imgbb.com/ 获取的免费 API Key
 */

const EXPIRE_30_DAYS_SEC = 30 * 24 * 60 * 60; // 2,592,000 秒 = 30 天
const MAX_BASE64_LEN = 2_600_000; // 约 1.9MB 原始图片上限，防止恶意大图刷接口

exports.handler = async function (event) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: "Method Not Allowed" })
    };
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({ ok: false, error: "服务端尚未配置 IMGBB_API_KEY 环境变量" })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: "请求体格式无效" })
    };
  }

  const rawImage = typeof payload.image === "string" ? payload.image.trim() : "";
  const base64 = rawImage.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");
  if (!base64 || base64.length > MAX_BASE64_LEN) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: "图片数据为空或超过大小限制" })
    };
  }

  const safeName = String(payload.name || "winter-card")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 32) || "winter-card";

  try {
    const form = new URLSearchParams();
    form.set("key", apiKey);
    form.set("image", base64);
    form.set("name", safeName);
    form.set("expiration", String(EXPIRE_30_DAYS_SEC));

    const res = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString()
    });

    const data = await res.json();
    if (!res.ok || !data || !data.success || !data.data) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({ ok: false, error: "图床上传失败，请稍后重试" })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        url: data.data.display_url || data.data.url,
        expiresDays: 30
      })
    };
  } catch {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ ok: false, error: "云端图床网络异常" })
    };
  }
};
