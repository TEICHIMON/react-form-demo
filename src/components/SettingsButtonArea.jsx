/**
 * 第三层 - 子组件 B：跨组件按钮区 (ButtonArea)
 *
 * 职责：只负责渲染一个独立的 <button>，通过 HTML5 的 form 属性遥控表单
 *
 * 关键规范：
 * 1. <button type="submit" form="shared-form"> → 通过 HTML5 原生属性
 *    关联到 id="shared-form" 的 <form>，实现跨组件提交
 * 2. disabled={isPending} → 提交中禁用按钮，防止重复提交
 * 3. 根据 isPending 切换按钮文本和样式
 */
export default function SettingsButtonArea({ isPending }) {
  return (
    <div className="w-full space-y-3">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        操作
      </h3>

      {/* ━━━ 核心：跨组件提交按钮 ━━━
           type="submit" → 触发表单提交
           form="shared-form" → HTML5 属性，关联到 FormArea 中的 <form id="shared-form">
           即使按钮不在 <form> 标签内部，也能触发该表单的 onSubmit */}
      <button
        type="submit"
        form="shared-form"
        disabled={isPending}
        className={`
          w-full rounded-lg px-4 py-2.5 text-sm font-medium
          transition-all duration-200 cursor-pointer
          ${
            isPending
              ? "bg-slate-300 text-slate-500 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-sm hover:shadow"
          }
        `}
      >
        {isPending ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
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
            提交中...
          </span>
        ) : (
          "保存设置"
        )}
      </button>

      <p className="text-xs text-slate-400 leading-relaxed">
        点击保存后将提交到服务端。可尝试输入昵称 "taken" 测试后端校验。
      </p>
    </div>
  );
}
