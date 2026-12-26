# HỆ THỐNG SỔ TAY CÔNG THỨC & TỪ VỰNG CHUẨN HSA

Hệ thống tài liệu tổng hợp và biên soạn trực tiếp từ kho đề thi Đánh giá Năng lực ĐHQGHN (HSA), được thiết kế tối ưu cho việc tích hợp lên giao diện Web hoặc ứng dụng học tập.

---

## 1. DANH MỤC TÀI LIỆU
1. **Sổ tay Tư duy Định lượng (Toán học & Xử lí số liệu):**
   - File: [`SO_TAY_DINH_LUONG_HSA.md`](./SO_TAY_DINH_LUONG_HSA.md)
   - Phạm vi: Cấu trúc 3 thành phần thực chiến (Công thức KaTeX bản chất, Mẹo bấm máy Casio fx-580VN X trong 30s, Ví dụ điển hình trích từ kho đề và cảnh báo bẫy thi).
   - Bao gồm 9 chuyên đề: Thống kê số liệu ghép nhóm (Tứ phân vị, trung vị), Cấp số cộng/nhân, Hàm số & Đạo hàm, Tích phân & Diện tích hình phẳng, Mũ - Logarit, Hình không gian Oxyz & 3 nét kẻ, Tổ hợp - Xác suất có điều kiện, Lượng giác tam giác, Bảng phím tắt Casio.

2. **Sổ tay Từ vựng & Ngữ pháp VIP Tiếng Anh (Tuyến B2):**
   - File: [`SO_TAY_TIENG_ANH_HSA.md`](./SO_TAY_TIENG_ANH_HSA.md)
   - Phạm vi: Phân loại điểm 8+ đến 10, trích xuất trực tiếp từ 10 đề thi tiếng Anh thực tế trong kho đề.
   - Bao gồm 5 phần: Đảo ngữ & Cấu trúc ngữ pháp nâng cao, 15+ Collocations tần suất xuất hiện cao nhất, Phrasal Verbs then chốt, 40+ Từ vựng Academic theo 4 chủ đề đọc hiểu kinh điển, Bảng các cặp từ dễ gây nhầm lẫn (Distractors).

---

## 2. HƯỚNG DẪN TÍCH HỢP LÊN GIAO DIỆN WEB (`/handbook`)

### Kiến trúc component đề xuất:
- **Tầng 1 (Tabs navigation):** 
  - Tab 1: `Tư duy Định lượng (Toán học)`
  - Tab 2: `Tiếng Anh (Tuyến B2)`
- **Tầng 2 (Quick Filter & Search):**
  - Thanh tìm kiếm nhanh theo từ khóa (ví dụ: `tứ phân vị`, `inversion`, `casio`, `collocation`).
  - Menu mục lục ghim bên hông (Sticky Table of Contents).
- **Tầng 3 (Math & Markdown Renderer):**
  - Sử dụng thư viện `react-markdown` kết hợp plugin `rehype-katex` và `remark-math` để hiển thị mượt mà các khối công thức toán KaTeX.
  - Áp dụng class `.katex-display { overflow-x: auto; overflow-y: hidden !important; }` để triệt tiêu hoàn toàn thanh scroll dọc.
