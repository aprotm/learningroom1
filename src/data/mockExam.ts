import { Exam } from "@/types/exam";

export const mockExam: Exam = {
  id: "hsa-mock-01",
  title: "ĐỀ THI THAM KHẢO ĐÁNH GIÁ NĂNG LỰC ĐHQGHN",
  durationMinutes: 195,
  sections: [
    {
      id: "sec-1",
      title: "Phần 1: Tư duy định lượng",
      description: "Toán học, 50 câu hỏi, 75 phút.",
      durationMinutes: 75,
      questions: [
        {
          id: "q-1",
          questionNumber: 1,
          subject: "Toán học",
          text: "Cho hàm số $y = f(x)$ có bảng biến thiên như hình vẽ. Hàm số đồng biến trên khoảng nào dưới đây?",
          options: [
            { id: "opt-1-a", text: "$(0; 2)$" },
            { id: "opt-1-b", text: "$(-2; 0)$" },
            { id: "opt-1-c", text: "$(-\\infty; 0)$" },
            { id: "opt-1-d", text: "$(2; +\\infty)$" }
          ],
          correctAnswerId: "opt-1-a",
          explanation: "Dựa vào bảng biến thiên, ta thấy đạo hàm $f'(x) > 0$ trên khoảng $(0; 2)$, do đó hàm số đồng biến trên khoảng này."
        },
        {
          id: "q-2",
          questionNumber: 2,
          subject: "Toán học",
          text: "Tính tích phân $I = \\int_0^1 x e^x dx$.",
          options: [
            { id: "opt-2-a", text: "$1$" },
            { id: "opt-2-b", text: "$e$" },
            { id: "opt-2-c", text: "$e - 1$" },
            { id: "opt-2-d", text: "$e + 1$" }
          ],
          correctAnswerId: "opt-2-a",
          explanation: "Sử dụng phương pháp tích phân từng phần: Đặt $u = x \\Rightarrow du = dx$; $dv = e^x dx \\Rightarrow v = e^x$. Suy ra $I = x e^x |_0^1 - \\int_0^1 e^x dx = e - (e - 1) = 1$."
        },
        {
          id: "q-3",
          questionNumber: 3,
          subject: "Toán học",
          type: "fill-in-the-blank",
          text: "Nghiệm của phương trình $\\log_2(x-1) = 3$ là:",
          correctAnswerId: "9",
          explanation: "Điều kiện $x > 1$. Phương trình tương đương $x - 1 = 2^3 \\Leftrightarrow x - 1 = 8 \\Leftrightarrow x = 9$."
        }
      ]
    },
    {
      id: "sec-2",
      title: "Phần 2: Tư duy định tính",
      description: "Văn học - Ngôn ngữ, 50 câu hỏi, 60 phút.",
      durationMinutes: 60,
      contexts: [
        {
          id: "ctx-1",
          text: "**Đọc đoạn trích sau và trả lời các câu hỏi từ 51 đến 52:**\n\n\"Làm sao được! Hỡi ôi lão Hạc! Thì ra đến lúc cùng lão cũng có thể làm liều như ai hết... Một người như thế ấy!... Một người đã khóc vì trót lừa một con chó!... Một người nhịn ăn để tiền lại làm ma, bởi không muốn liên lụy đến hàng xóm, láng giềng... Con người đáng kính ấy bây giờ cũng theo gót Binh Tư để có ăn ư? Cuộc đời quả thật cứ mỗi ngày một thêm đáng buồn...\"\n\n*(Trích Lão Hạc - Nam Cao)*"
        }
      ],
      questions: [
        {
          id: "q-51",
          questionNumber: 51,
          subject: "Văn học",
          contextId: "ctx-1",
          text: "Đoạn trích trên thể hiện tâm trạng gì của nhân vật \"tôi\" (ông giáo)?",
          options: [
            { id: "opt-51-a", text: "Tức giận và oán trách lão Hạc." },
            { id: "opt-51-b", text: "Thất vọng, xót xa và mất niềm tin vào con người." },
            { id: "opt-51-c", text: "Cảm thông và muốn giúp đỡ lão Hạc." },
            { id: "opt-51-d", text: "Bàng quan, thờ ơ trước sự thay đổi của lão Hạc." }
          ],
          correctAnswerId: "opt-51-b",
          explanation: "Những câu cảm thán liên tiếp thể hiện sự bàng hoàng, thất vọng và xót xa khôn tả của ông giáo khi hiểu lầm lão Hạc đã tha hóa."
        },
        {
          id: "q-52",
          questionNumber: 52,
          subject: "Văn học",
          contextId: "ctx-1",
          text: "Biện pháp tu từ nổi bật nhất được sử dụng trong đoạn trích là gì?",
          options: [
            { id: "opt-52-a", text: "So sánh" },
            { id: "opt-52-b", text: "Điệp cấu trúc" },
            { id: "opt-52-c", text: "Nhân hóa" },
            { id: "opt-52-d", text: "Nói quá" }
          ],
          correctAnswerId: "opt-52-b",
          explanation: "Điệp cấu trúc \"Một người...\" được lặp lại 3 lần để nhấn mạnh nhân cách cao đẹp của lão Hạc trước đó, đối lập gay gắt với hành động \"làm liều\" hiện tại (theo hiểu lầm của ông giáo)."
        }
      ]
    }
  ]
};
