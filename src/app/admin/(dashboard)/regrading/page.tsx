"use client";

import { useState } from "react";
import { 
  RefreshCw, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  History, 
  Sparkles, 
  RotateCcw,
  Users,
  FileSpreadsheet,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DiffRecord {
  attemptId: string;
  studentId: string;
  studentName?: string;
  examId: string;
  oldScore: number;
  newScore: number;
  delta: number;
  studentAnswer: string;
  oldIsCorrect: boolean;
  newIsCorrect: boolean;
}

interface AnalysisReport {
  analysisId: string;
  questionId: string;
  oldCorrectAnswerId: string;
  newCorrectAnswerId: string;
  createdAt: string;
  totalAffectedAttempts: number;
  scoreChangedCount: number;
  scoreIncreasedCount: number;
  scoreDecreasedCount: number;
  averageDelta: number;
  sampleDiffs: DiffRecord[];
}

export default function AdminRegradingPage() {
  const [questionId, setQuestionId] = useState("q_math_101");
  const [newKey, setNewKey] = useState("opt-C");
  const [oldKey, setOldKey] = useState("opt-A");
  
  const [analyzing, setAnalyzing] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [rollingBack, setRollingBack] = useState(false);

  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [reason, setReason] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [recentSnapshotId, setRecentSnapshotId] = useState<string | null>(null);

  const handleSimulate = async () => {
    setAnalyzing(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/regrading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SIMULATE_IMPACT",
          questionId,
          newCorrectAnswerId: newKey,
          oldCorrectAnswerId: oldKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: "error", text: data.error || "Mô phỏng thất bại" });
      } else {
        setReport(data.report);
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message || "Lỗi mạng khi kết nối" });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleExecute = async () => {
    if (!report) return;
    if (reason.trim().length < 15) {
      setStatusMessage({ type: "error", text: "Lý do phúc khảo / sửa đáp án bắt buộc phải có ít nhất 15 ký tự." });
      return;
    }

    setExecuting(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/regrading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "EXECUTE_REGRADE",
          analysisId: report.analysisId,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: "error", text: data.error || "Thực hiện chấm lại thất bại" });
      } else {
        setStatusMessage({
          type: "success",
          text: `Đã hoàn tất chấm lại cho ${data.data.regradedCount} bài thi! Bản sao lưu mã ${data.data.snapshotId} đã sẵn sàng nếu cần hoàn tác.`,
        });
        setRecentSnapshotId(data.data.snapshotId);
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message || "Lỗi mạng khi kích hoạt" });
    } finally {
      setExecuting(false);
    }
  };

  const handleRollback = async () => {
    if (!recentSnapshotId) return;
    setRollingBack(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/regrading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ROLLBACK_REGRADE",
          snapshotId: recentSnapshotId,
          reason: "Hoàn tác chấm lại theo yêu cầu của Quản trị viên",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: "error", text: data.error || "Hoàn tác thất bại" });
      } else {
        setStatusMessage({
          type: "success",
          text: `Đã khôi phục thành công điểm gốc cho ${data.data.restoredCount} bài thi!`,
        });
        setRecentSnapshotId(null);
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message || "Lỗi mạng khi rollback" });
    } finally {
      setRollingBack(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 flex items-center justify-center text-white shadow-xs">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">Batch Re-grading Engine</h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full border border-rose-200">
                High-Risk Operation
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Công cụ chấm lại điểm hàng loạt có kiểm soát: Mô phỏng phân tích ảnh hưởng &rarr; Xem trước biến động &rarr; Rollback an toàn
            </p>
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 space-y-1">
          <p className="font-bold">Nguyên tắc bảo toàn dữ liệu (Data Integrity Invariant):</p>
          <p>
            Hệ thống <strong>không bao giờ ghi đè trực tiếp</strong> điểm số của học sinh mà không có bản xem trước. Mỗi lần chạy Re-grading đều tự động lưu trữ <strong>Rollback Snapshot</strong> để phục hồi trong trường hợp khiếu nại.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Step 1: Configuration Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
        <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">1</span>
          Cấu hình câu hỏi & Đáp án cần phúc khảo
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Mã Câu Hỏi (Question ID)</label>
            <input
              type="text"
              value={questionId}
              onChange={(e) => setQuestionId(e.target.value)}
              placeholder="VD: q_math_101 hoặc q-dinh-luong-02"
              className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Đáp án đúng cũ</label>
            <select
              value={oldKey}
              onChange={(e) => setOldKey(e.target.value)}
              className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            >
              <option value="opt-A">Phương án A (opt-A)</option>
              <option value="opt-B">Phương án B (opt-B)</option>
              <option value="opt-C">Phương án C (opt-C)</option>
              <option value="opt-D">Phương án D (opt-D)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Đáp án đúng mới (Sau đính chính)</label>
            <select
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              className="w-full text-xs font-bold text-emerald-700 px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl focus:outline-none focus:border-emerald-500"
            >
              <option value="opt-A">Phương án A (opt-A)</option>
              <option value="opt-B">Phương án B (opt-B)</option>
              <option value="opt-C">Phương án C (opt-C)</option>
              <option value="opt-D">Phương án D (opt-D)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            onClick={handleSimulate}
            disabled={analyzing || !questionId}
            className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 gap-2"
          >
            {analyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            {analyzing ? "Đang phân tích dữ liệu..." : "Chạy Mô Phỏng Ảnh Hưởng (Simulate Impact)"}
          </Button>
        </div>
      </div>

      {/* Step 2: Impact Analysis Dashboard */}
      {report && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">2</span>
                Báo cáo tác động mô phỏng (Impact Analysis Report)
              </h2>
              <span className="text-[11px] font-mono text-slate-400">ID: {report.analysisId}</span>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Tổng bài thi có câu hỏi</span>
                <span className="text-2xl font-black text-slate-900 mt-1 block">{report.totalAffectedAttempts}</span>
              </div>
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                <span className="text-[11px] font-bold text-rose-600 uppercase block">Bài thi biến động điểm</span>
                <span className="text-2xl font-black text-rose-700 mt-1 block">{report.scoreChangedCount}</span>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[11px] font-bold text-emerald-600 uppercase block">Tăng điểm (+1đ)</span>
                <span className="text-2xl font-black text-emerald-700 mt-1 block">+{report.scoreIncreasedCount}</span>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[11px] font-bold text-amber-600 uppercase block">Giảm điểm (-1đ)</span>
                <span className="text-2xl font-black text-amber-700 mt-1 block">-{report.scoreDecreasedCount}</span>
              </div>
            </div>

            {/* Diff Preview Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 text-xs font-black uppercase text-slate-600 flex items-center justify-between">
                <span>Mẫu biến động điểm thi thí sinh (Top {report.sampleDiffs.length} bài thi)</span>
                <span className="text-[11px] font-normal lowercase text-slate-500">Mô phỏng chính xác theo thời gian thực</span>
              </div>
              <div className="max-h-72 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="px-4 py-2.5">Mã bài thi</th>
                      <th className="px-4 py-2.5">Thí sinh</th>
                      <th className="px-4 py-2.5 text-center">Đáp án đã chọn</th>
                      <th className="px-4 py-2.5 text-center">Kết quả cũ &rarr; Mới</th>
                      <th className="px-4 py-2.5 text-right">Điểm cũ &rarr; Mới</th>
                      <th className="px-4 py-2.5 text-right">Độ lệch</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                    {report.sampleDiffs.map((diff) => (
                      <tr key={diff.attemptId} className="hover:bg-slate-50">
                        <td className="px-4 py-2 font-mono text-[11px] text-slate-500">{diff.attemptId}</td>
                        <td className="px-4 py-2 font-semibold text-slate-900">{diff.studentName || diff.studentId}</td>
                        <td className="px-4 py-2 text-center font-bold text-blue-600">{diff.studentAnswer}</td>
                        <td className="px-4 py-2 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${diff.oldIsCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                            {diff.oldIsCorrect ? "Đúng" : "Sai"}
                          </span>
                          {" → "}
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${diff.newIsCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                            {diff.newIsCorrect ? "Đúng" : "Sai"}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right">
                          <span className="text-slate-400 line-through mr-1.5">{diff.oldScore}</span>
                          <span className="font-bold text-slate-900">{diff.newScore}</span>
                        </td>
                        <td className="px-4 py-2 text-right">
                          <span className={`font-black ${diff.delta > 0 ? "text-emerald-600" : "text-rose-600"}`}>
                            {diff.delta > 0 ? `+${diff.delta}` : diff.delta}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Step 3: Confirmation and Execution */}
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-black text-rose-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              Xác nhận thực thi Chấm lại Toàn Hệ Thống
            </h2>

            <p className="text-xs text-rose-700 leading-relaxed">
              Bạn đang chuẩn bị cập nhật điểm cho <strong>{report.scoreChangedCount}</strong> bài thi. Một bản sao lưu (Rollback Snapshot) sẽ được tạo trước khi dữ liệu được ghi đè. Mọi hành động đều được lưu vào Nhật Ký Kiểm Toán (Audit Logs).
            </p>

            <div>
              <label className="block text-xs font-bold text-rose-900 mb-1.5">
                Lý do can thiệp / Biên bản phúc khảo (Bắt buộc tối thiểu 15 ký tự):
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="VD: Sửa key câu hỏi do phát hiện in sai đề bài trong đề thi số 01..."
                className="w-full text-xs font-medium p-3 bg-white border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 h-20"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {recentSnapshotId ? (
                <Button
                  onClick={handleRollback}
                  disabled={rollingBack}
                  variant="outline"
                  className="text-xs font-bold text-rose-700 border-rose-300 hover:bg-rose-100 rounded-xl gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {rollingBack ? "Đang hoàn tác..." : `Khôi phục điểm gốc (${recentSnapshotId})`}
                </Button>
              ) : <div />}

              <Button
                onClick={handleExecute}
                disabled={executing || reason.trim().length < 15}
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-5 gap-2"
              >
                {executing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                {executing ? "Đang áp dụng chấm lại..." : "Kích Hoạt Chấm Lại Toàn Hệ Thống"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
