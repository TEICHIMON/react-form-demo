/**
 * Mock 后端接口
 * 用简单的 Promise + setTimeout 模拟网络延迟
 */

// 模拟数据库中的用户设置
let mockDB = {
  nickname: "sudami",
  notifyEnabled: "1",
};

/**
 * GET /api/settings/get
 * 模拟获取用户设置
 */
export function mockGetSettings() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: { ...mockDB },
      });
    }, 800);
  });
}

/**
 * POST /api/settings/update
 * 模拟更新用户设置
 * - 当昵称为 "taken" 时模拟后端业务校验失败
 */
export function mockUpdateSettings(data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (data.nickname === "taken") {
        resolve({
          code: 400,
          message: "该昵称已被占用，请更换",
        });
      } else {
        // 更新模拟数据库
        mockDB = {
          nickname: data.nickname,
          notifyEnabled: data.notifyEnabled,
        };
        resolve({
          code: 200,
          message: "保存成功",
        });
      }
    }, 1000);
  });
}
