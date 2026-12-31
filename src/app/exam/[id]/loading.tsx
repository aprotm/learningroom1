import { LoadingScreen } from "@/components/ui/LoadingScreen";

export default function ExamRoomLoading() {
  return (
    <LoadingScreen
      title="Đang chuẩn bị phòng thi HSA"
      subtitle="Cấu hình đồng hồ đếm ngược, đề thi và môi trường hiển thị chuẩn ĐHQGHN."
      mode="exam"
      fullScreen={true}
    />
  );
}
