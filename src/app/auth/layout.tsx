import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tài khoản thí sinh — HSARoom",
  description:
    "Đăng nhập hoặc đăng ký tài khoản thí sinh để lưu lịch sử luyện đề HSA, biểu đồ năng lực và sổ lỗi sai.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
