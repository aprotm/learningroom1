import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function CourseLoading() {
  return (
    <LoadingScreen
      title="Đang chuẩn bị bài giảng chuyên sâu"
      subtitle="Tải cấu trúc chuyên đề, công thức KaTeX và mô hình minh họa trực quan."
      mode="general"
      fullScreen={true}
    />
  );
}
