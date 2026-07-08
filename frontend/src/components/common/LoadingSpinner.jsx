import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

export default function LoadingSpinner({ fullscreen = false, tip = "Loading..." }) {
  const icon = <LoadingOutlined style={{ fontSize: 32 }} spin />;

  if (fullscreen) {
    return (
      <div className="flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-3">
        <Spin indicator={icon} />
        <span className="text-sm text-slate-500 dark:text-slate-400">{tip}</span>
      </div>
    );
  }

  return <Spin indicator={icon} tip={tip} />;
}
