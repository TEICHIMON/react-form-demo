import { use, useState, useEffect, useActionState } from "react";
import { updateSettings } from "../api/settingsApi";
import SettingsFormArea from "../components/SettingsFormArea";
import SettingsButtonArea from "../components/SettingsButtonArea";

// ─── Server Action：处理向后端的提交 ─────────────────────
// useActionState 要求的 action 签名：(prevState, formData) => newState
async function submitAxiosAction(_prevState, formData) {
  // 从 FormData 中提取受控数据
  const payload = {
    nickname: formData.get("nickname"),
    notifyEnabled: formData.get("notifyEnabled"),
  };

  try {
    const res = await updateSettings(payload);
    if (res.code === 200) {
      return { success: true, error: null, message: res.message };
    } else {
      return { success: false, error: res.message, message: null };
    }
  } catch (err) {
    return { success: false, error: err.message || "网络请求失败", message: null };
  }
}

/**
 * 第二层：逻辑控制层 (Logic Controller - 父组件)
 *
 * 职责：
 * 1. 用 use() 解析异步 Promise，拿到同步的 initialData
 * 2. 管理受控状态 (formData) 和前端实时校验错误 (frontErrors)
 * 3. 数据回显闭环：useEffect 监听 initialData 变化 → 同步到 formData
 * 4. 实时校验交互：handleChange 接管输入变化
 * 5. 表单拦截器：handleSubmit 阻止默认行为 → 校验 → 手动构造 FormData → 派发
 * 6. 刷新监听：提交成功后调用 onRefresh
 */
export default function SettingsController({ dataPromise, onRefresh }) {
  // ━━━ 1. 使用 React 19 的 use() 解析 Promise ━━━
  // 在 Suspense 边界内，use() 会挂起组件直到 Promise resolve
  // resolve 后返回同步数据
  const initialData = use(dataPromise);

  // ━━━ 2. 受控状态管理 ━━━
  const [formData, setFormData] = useState({
    nickname: "",
    notifyEnabled: "0",
  });

  // 前端实时校验错误
  const [frontErrors, setFrontErrors] = useState({});

  // ━━━ 3. 数据回显闭环 ━━━
  // 监听 initialData 变化（包括首次加载和 onRefresh 后的静默刷新）
  // 将服务端数据同步到受控状态，确保表单始终反映最新数据
  useEffect(() => {
    if (initialData) {
      setFormData({
        nickname: initialData.nickname ?? "",
        notifyEnabled: initialData.notifyEnabled ?? "0",
      });
      // 数据回显时清空之前的前端校验错误
      setFrontErrors({});
    }
  }, [initialData]);

  // ━━━ 4. 实时校验交互：handleChange ━━━
  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;

    // Checkbox 特殊处理：勾选 → "1"，取消 → "0"
    const newValue = type === "checkbox" ? (checked ? "1" : "0") : value;

    // 更新受控数据
    setFormData((prev) => ({ ...prev, [name]: newValue }));

    // 实时格式校验
    const newErrors = { ...frontErrors };

    if (name === "nickname") {
      if (newValue.trim().length === 0) {
        newErrors.nickname = "昵称不能为空";
      } else if (newValue.trim().length < 3) {
        newErrors.nickname = "昵称至少需要 3 个字符";
      } else {
        delete newErrors.nickname;
      }
    }

    setFrontErrors(newErrors);
  };

  // ━━━ 5. useActionState：处理向后端的提交 ━━━
  const [serverState, serverDispatch, isPending] = useActionState(
    submitAxiosAction,
    null // 初始状态为 null
  );

  // ━━━ 6. 表单拦截器 (极其重要) ━━━
  const handleSubmit = (e) => {
    // 第一步：阻止浏览器默认的表单提交刷新
    e.preventDefault();

    // 第二步：执行最终的前端校验
    const finalErrors = {};
    if (formData.nickname.trim().length === 0) {
      finalErrors.nickname = "昵称不能为空";
    } else if (formData.nickname.trim().length < 3) {
      finalErrors.nickname = "昵称至少需要 3 个字符";
    }

    // 若有前端错误，更新 frontErrors 并中止提交
    if (Object.keys(finalErrors).length > 0) {
      setFrontErrors(finalErrors);
      return;
    }

    // 第三步：手动构造 FormData，将受控数据 append 进去
    // 不使用 new FormData(e.target)，而是手动构造以确保数据一致性
    const fd = new FormData();
    fd.append("nickname", formData.nickname.trim());
    fd.append("notifyEnabled", formData.notifyEnabled);

    // 第四步：手动调用 serverDispatch 派发 Action
    serverDispatch(fd);
  };

  // ━━━ 7. 刷新监听：提交成功后调用 onRefresh ━━━
  useEffect(() => {
    if (serverState?.success) {
      onRefresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverState]);

  // ━━━ 渲染：将数据和回调下发给平级的视图子组件 ━━━
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex flex-col md:flex-row">
        {/* 子组件 A：受控表单区（左侧） */}
        <div className="flex-1 p-6 md:p-8">
          <SettingsFormArea
            formData={formData}
            frontErrors={frontErrors}
            serverState={serverState}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
          />
        </div>

        {/* 分隔线 */}
        <div className="hidden md:block w-px bg-slate-200" />
        <div className="block md:hidden h-px bg-slate-200" />

        {/* 子组件 B：跨组件按钮区（右侧独立侧边栏） */}
        <div className="w-full md:w-56 p-6 md:p-8 bg-slate-50 flex items-start justify-center">
          <SettingsButtonArea isPending={isPending} />
        </div>
      </div>
    </div>
  );
}
