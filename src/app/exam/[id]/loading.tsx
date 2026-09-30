import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function ExamRoomLoading() {
  return (
    <LoadingScreen
      title="Đang Chuẩn Bị Phòng Thi Chuẩn HSA"
      subtitle="Hệ thống đang cấu hình môi trường khảo thí tiêu chuẩn ĐHQGHN"
      mode="exam"
      fullScreen={true}
    />
  );
}
