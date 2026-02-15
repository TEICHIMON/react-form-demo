import axios from "axios";
import { mockGetSettings, mockUpdateSettings } from "./mock";

/**
 * Axios 实例
 * 实际项目中移除 mock adapter，直接请求真实后端即可
 */
const http = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

// ─── 使用 Axios 拦截器接入 Mock ────────────────────────────
// 请求拦截器：拦截请求并返回 mock 数据，绕过真实网络
http.interceptors.request.use((config) => {
  // 标记为 mock，由响应拦截器处理
  config._mock = true;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // 仅对标记了 _mock 的请求进行 mock 处理
    if (!config?._mock) return Promise.reject(error);

    const { url, method, data } = config;

    // Mock: GET /settings/get
    if (url === "/settings/get" && method === "get") {
      const mockRes = await mockGetSettings();
      return { data: mockRes, status: 200, config };
    }

    // Mock: POST /settings/update
    if (url === "/settings/update" && method === "post") {
      // data 是 axios 序列化后的字符串，需要解析
      const parsed = typeof data === "string" ? JSON.parse(data) : data;
      const mockRes = await mockUpdateSettings(parsed);
      return { data: mockRes, status: 200, config };
    }

    return Promise.reject(error);
  }
);

// ─── 对外暴露的 API 函数 ──────────────────────────────────

/**
 * 获取用户设置
 * @returns {Promise<{ nickname: string, notifyEnabled: string }>}
 */
export async function fetchSettings() {
  const res = await http.get("/settings/get");
  if (res.data.code !== 200) {
    throw new Error(res.data.message || "获取设置失败");
  }
  return res.data.data;
}

/**
 * 更新用户设置
 * @param {{ nickname: string, notifyEnabled: string }} payload
 * @returns {Promise<{ code: number, message: string }>}
 */
export async function updateSettings(payload) {
  const res = await http.post("/settings/update", payload);
  return res.data;
}
