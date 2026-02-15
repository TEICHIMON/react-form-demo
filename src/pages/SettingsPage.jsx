import { Suspense, useState, startTransition } from "react";
import { fetchSettings } from "../api/settingsApi";
import SettingsController from "../containers/SettingsController";

/**
 * 第一层：数据层 (Page Wrapper - 爷爷组件)
 *
 * 职责：
 * 1. 使用 useState 的初始化函数存储 fetchSettings() 返回的 Promise
 * 2. 用 <Suspense> 包裹内部逻辑，提供全局 Loading
 * 3. 暴露 onRefresh，使用 startTransition 实现无闪烁的静默刷新
 */
export default function SettingsPage() {
  // ━━━ 核心：用 useState 的 lazy initializer 存储 Promise ━━━
  // 注意：传入的是一个返回 Promise 的函数引用，而不是立即调用
  // useState 只在首次渲染时执行该初始化函数
  const [dataPromise, setDataPromise] = useState(() => fetchSettings());

  // ━━━ 静默刷新：使用 startTransition 更新 Promise ━━━
  // startTransition 让 React 知道这是一个"过渡"更新
  // → 旧 UI 保持可见，不会回退到 Suspense fallback（无闪烁）
  // → 直到新 Promise resolve 后才切换到新数据
  const onRefresh = () => {
    startTransition(() => {
      setDataPromise(fetchSettings());
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* 页面标题 */}
        <h1 className="text-2xl font-bold text-slate-800 mb-8">用户设置</h1>

        {/* ━━━ Suspense 边界：首次加载时展示 fallback ━━━ */}
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20">
              <div className="flex items-center gap-3 text-slate-500">
                <svg
                  className="animate-spin h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span>加载设置中...</span>
              </div>
            </div>
          }
        >
          {/* 将 Promise 和刷新回调传入逻辑控制层 */}
          <SettingsController
            dataPromise={dataPromise}
            onRefresh={onRefresh}
          />
        </Suspense>
      </div>
    </div>
  );
}
