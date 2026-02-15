/**
 * 第三层 - 子组件 A：受控表单区 (FormArea)
 *
 * 职责：只负责渲染原生 <form> 和受控输入框
 *
 * 关键规范：
 * 1. 必须渲染 <form id="shared-form" onSubmit={handleSubmit}>
 * 2. <input> 必须绑定 value 和 onChange（受控组件）
 * 3. 渲染前端实时校验错误 (frontErrors) 和后端业务错误 (serverState.error)
 * 4. 内部不包含提交按钮 —— 按钮在 ButtonArea 中通过 form="shared-form" 遥控
 */
export default function SettingsFormArea({
  formData,
  frontErrors,
  serverState,
  handleChange,
  handleSubmit,
}) {
  return (
    <>
      {/* ━━━ 后端业务错误提示 ━━━ */}
      {serverState?.error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
              clipRule="evenodd"
            />
          </svg>
          <span>{serverState.error}</span>
        </div>
      )}

      {/* ━━━ 后端成功提示 ━━━ */}
      {serverState?.success && (
        <div className="mb-5 flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
              clipRule="evenodd"
            />
          </svg>
          <span>{serverState.message || "保存成功"}</span>
        </div>
      )}

      {/* ━━━ 核心：原生 <form> 标签 ━━━
           id="shared-form" → 供外部 ButtonArea 的 <button form="shared-form"> 遥控提交
           onSubmit={handleSubmit} → 由逻辑控制层拦截，阻止默认行为后手动派发 */}
      <form id="shared-form" onSubmit={handleSubmit}>
        {/* ── 昵称输入框 ────────────────────────── */}
        <div className="mb-6">
          <label
            htmlFor="nickname"
            className="block text-sm font-medium text-slate-700 mb-2"
          >
            昵称
          </label>
          <input
            id="nickname"
            name="nickname"
            type="text"
            placeholder="请输入昵称（至少 3 个字符）"
            // ━━━ 受控组件：value 绑定 formData，onChange 绑定 handleChange ━━━
            value={formData.nickname}
            onChange={handleChange}
            className={`
              w-full rounded-lg border px-4 py-2.5 text-sm text-slate-800
              placeholder:text-slate-400 outline-none transition-colors
              ${
                frontErrors.nickname
                  ? "border-red-400 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  : "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              }
            `}
          />
          {/* ━━━ 前端实时校验错误 ━━━ */}
          {frontErrors.nickname && (
            <p className="mt-1.5 text-xs text-red-600">{frontErrors.nickname}</p>
          )}
        </div>

        {/* ── 开启通知 Checkbox ────────────────── */}
        <div className="mb-2">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              name="notifyEnabled"
              type="checkbox"
              // ━━━ 受控 Checkbox：checked 由 formData 驱动 ━━━
              // formData.notifyEnabled 存的是 "1" / "0"
              // checked 需要布尔值，所以这里做转换
              checked={formData.notifyEnabled === "1"}
              onChange={handleChange}
              className="
                h-4 w-4 rounded border-slate-300 text-blue-600
                focus:ring-2 focus:ring-blue-100 focus:ring-offset-0
                cursor-pointer
              "
            />
            <span className="text-sm text-slate-700 group-hover:text-slate-900 select-none">
              开启通知推送
            </span>
          </label>
          <p className="mt-1.5 ml-7 text-xs text-slate-400">
            开启后将接收系统通知和提醒消息
          </p>
        </div>
      </form>
    </>
  );
}
