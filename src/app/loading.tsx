import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function GlobalLoading() {
  return (
    <LoadingScreen
      title="Đang Tải Dữ Liệu HSARoom"
      subtitle="Vui lòng chờ trong giây lát..."
      mode="general"
      fullScreen={true}
    />
  );
}
