import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function DashboardLoading() {
  return (
    <LoadingScreen
      title="Đang tổng hợp dữ liệu luyện thi"
      subtitle="Tính toán tiến độ bài làm và gợi ý ôn tập theo từng phần thi."
      mode="dashboard"
      fullScreen={true}
    />
  );
}
