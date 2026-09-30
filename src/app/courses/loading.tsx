import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function CourseLoading() {
  return (
    <LoadingScreen
      title="Đang Chuẩn Bị Bài Giảng Chuyên Sâu"
      subtitle="Đang tải sơ đồ tư duy, công thức KaTeX & mô hình hình học trực quan..."
      mode="general"
      fullScreen={true}
    />
  );
}
