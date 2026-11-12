const { solveQuestionWithAI } = require('./engine/pedagogical_solver_engine');

async function testSolver() {
  console.log("Đang gọi solveQuestionWithAI với chuỗi model mới (3.5 Flash Lite ưu tiên hàng đầu)...");
  const sampleQ = {
    id: "sample-test",
    text: "Cho hàm số $y = x^3 - 3x^2 + 2$. Điểm cực đại của đồ thị hàm số có tọa độ là bao nhiêu?",
    type: "mcq",
    options: [
      { id: "A", text: "$(0; 2)$" },
      { id: "B", text: "$(2; -2)$" },
      { id: "C", text: "$(0; -2)$" },
      { id: "D", text: "$(2; 2)$" }
    ],
    correctAnswerId: "A"
  };

  const start = Date.now();
  const res = await solveQuestionWithAI(sampleQ);
  const dur = Date.now() - start;

  console.log(`\nThời gian xử lý: ${dur}ms`);
  console.log(`Đáp án suy luận được: ${res.inferredKey}`);
  console.log(`\nLời giải sinh ra:\n${res.explanation}`);
}

testSolver();
