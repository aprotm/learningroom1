# CASIO TAG SPEC — Hướng dẫn cho Ban Biên Tập

> **Phiên bản:** 1.0 — Áp dụng từ L3 trở đi  
> **Người thực thi:** Ban biên tập viết tag → Agent tự sinh hình → Web render

---

## TẠI SAO CÓ TAG CASIO?

Học sinh thi HSA được dùng máy Casio fx-580VN X. Việc thấy **màn hình máy tính cụ thể** + **đồ thị tương ứng** giúp não liên kết nhanh hơn đọc lý thuyết suông. Agent tự sinh cả hai hình từ công thức — biên tập không cần vẽ tay.

---

## HAI LOẠI TAG

### Tag 1 — `[add_img_pair:]` *(khuyên dùng)*

Sinh **cặp hình**: màn hình TABLE Casio (trái) + đồ thị (phải) tự động từ biểu thức toán học.

```
[add_img_pair: STATUS | mục đích | biểu_thức | x_đầu | x_cuối | bước_x | y_ngang | tên_cột]
```

| Field | Bắt buộc | Ví dụ | Ghi chú |
|---|---|---|---|
| `STATUS` | ✅ | `VERIFIED` | Xem bảng trạng thái bên dưới |
| `mục đích` | ✅ | `Bảng giá trị u(x) = x² – 1` | Caption hiển thị dưới hình |
| `biểu_thức` | ✅ | `x*x - 1` | JS expression, dùng `x` là biến |
| `x_đầu` | ✅ | `-3` | Số nguyên hoặc thập phân |
| `x_cuối` | ✅ | `3` | Phải > x_đầu |
| `bước_x` | ✅ | `1` | Thường là 1, có thể `0.5` |
| `y_ngang` | ✗ | `0` | Đường ngang đỏ nét đứt trên đồ thị (bỏ trống = không vẽ) |
| `tên_cột` | ✗ | `u(x)` | Header cột phải trong TABLE, mặc định `f(X)` |

**Ví dụ cụ thể:**

```
[add_img_pair: VERIFIED | Bảng giá trị u(x) = x² – 1 và dáng đồ thị | x*x-1 | -3 | 3 | 1 | 0 | u(x)]
```

→ Agent sinh: màn hình Casio TABLE với X từ −3 đến 3, cột `u(x)`, đường ngang t=0 màu đỏ.

**Thêm ví dụ (u bậc 3):**

```
[add_img_pair: VERIFIED | u(x) = x³ – 3x — cực trị tại ±1 | x*x*x - 3*x | -2.5 | 2.5 | 0.5 | -2 | u(x)]
```

---

### Tag 2 — `[casio_steps:]` *(cho hướng dẫn bấm máy từng bước)*

Hiển thị **danh sách bước bấm phím** (không sinh hình).

```
[casio_steps: STATUS | mục đích | bước 1 | bước 2 | bước 3 | ...]
```

**Ví dụ:**

```
[casio_steps: VERIFIED | Kiểm tra số cực trị bằng TABLE | Nhấn MENU → chọn 7 (Table) | Nhập f(X) = X^2 - 1 → EXE | Đặt Start: -3, End: 3, Step: 1 → EXE | Đọc bảng: đếm số lần f(X) đổi dấu]
```

---

## TRẠNG THÁI (STATUS)

| Giá trị | Nghĩa | Web render |
|---|---|---|
| `VERIFIED` | Lead Editor đã bấm máy thật, kiểm chứng kết quả | ✅ Hiện đầy đủ |
| `EDITOR_CHECK` | Đang soát, chờ duyệt | ⚠️ Ẩn hoàn toàn — chỉ thấy placeholder |
| `UNVERIFIED` | Chưa kiểm chứng | ⚠️ Ẩn hoàn toàn — chỉ thấy placeholder |

> **QUAN TRỌNG:** Chỉ đặt `VERIFIED` sau khi **tự bấm trên máy Casio thật** và đối chiếu kết quả với bảng do agent sinh. Nếu lệch → sửa biểu thức trước khi chuyển sang VERIFIED.

---

## BIỂU THỨC JS — QUY ĐỔI TỪ TOÁN

| Toán | JS expression |
|---|---|
| $x^2 - 1$ | `x*x - 1` |
| $x^3 - 3x$ | `x*x*x - 3*x` |
| $2x^2 + x - 6$ | `2*x*x + x - 6` |
| $\|x\|$ | `Math.abs(x)` |
| $\sqrt{x}$ | `Math.sqrt(x)` |
| $e^x$ | `Math.exp(x)` |
| $\ln x$ | `Math.log(x)` |

---

## QUY TRÌNH BIÊN TẬP

```
1. Viết tag [add_img_pair:] với STATUS = UNVERIFIED
2. Mở bài trên staging → thấy placeholder màu vàng (không render hình)
3. Tự bấm Casio thật → đối chiếu với biểu thức
4. Nếu khớp → đổi STATUS = VERIFIED
5. Refresh staging → hình render, kiểm tra cặp máy tính / đồ thị
6. Nếu ổn → merge vào main
```

---

## LƯU Ý KỸ THUẬT

- Tối đa **8 dòng** hiển thị trong TABLE. Nếu range lớn, tăng `bước_x`.
- Cột trái luôn nhãn "X", cột phải nhãn theo `tên_cột` (mặc định `f(X)`).
- Trục đứng đồ thị nhãn **t** (theo convention bài học — t là biến đầu vào của f).
- `y_ngang` vẽ đường đứt nét đỏ kèm label `t=<giá trị>` — dùng để minh họa "kẻ đường ngang cắt đồ thị".
- Biểu thức được eval client-side bằng `new Function()` trong sandbox — **không** truyền code tùy ý.
