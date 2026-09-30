import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function DashboardLoading() {
  return (
    <LoadingScreen
      title="Đang Phân Tích Dữ Liệu Năng Lực"
      subtitle="Đang tính toán ma trận điểm số và định vị Next-Best-Action tối ưu..."
      mode="dashboard"
      fullScreen={true}
    />
  );
}
