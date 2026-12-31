import { VnuExamDemoClient } from "@/components/demo/VnuExamDemoClient";

export const metadata = {
  title: "Demo Phòng thi chuẩn VNU-CET | HSARoom",
  description:
    "Bản demo bố cục phòng thi VNU-CET / iTest: Đề trái – Hình/Chart phải, đồ thị không lưới caro, biểu đồ ghi số trên đỉnh cột và so sánh nền Trắng VNU / Warm Ivory.",
};

export default function VnuExamDemoPage() {
  return <VnuExamDemoClient />;
}
