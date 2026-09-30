"use client";

import { useState, useEffect } from "react";
import { 
  Bot, 
  Play, 
  Pause, 
  RotateCcw, 
  XCircle, 
  Activity, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Key, 
  ShieldCheck, 
  Clock, 
  Layers, 
  Flame, 
  FileText,
  RefreshCw,
  Eye,
  Server
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AIJob {
  id: string;
  taskType: string;
  filename?: string;
  model: string;
  status: "queued" | "running" | "completed" | "failed" | "paused";
  progress: number;
  tokensUsed: number;
  latencyMs: number;
  error?: string;
  createdAt: string;
}

interface AIWorker {
  id: string;
  name: string;
  model: string;
  concurrency: number;
  activeJobs: number;
  status: "active" | "idle" | "cooldown" | "paused";
  rpm: number;
  rpmLimit: number;
  lastActive: string;
}

interface AITelemetry {
  queueDepth: number;
  runningCount: number;
  completedCount: number;
  failedCount: number;
  successRate: number;
  error429Rate: number;
  p95LatencySec: number;
  isQueuePaused: boolean;
  isCooldownActive: boolean;
  cooldownRemainingSeconds: number;
  maskedKeys: { provider: string; keyMasked: string; status: "active" | "cooldown" | "exhausted" }[];
}

export default function AdminAIOpsPage() {
  const [telemetry, setTelemetry] = useState<AITelemetry | null>(null);
  const [workers, setWorkers] = useState<AIWorker[]>([]);
  const [jobs, setJobs] = useState<AIJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedError, setSelectedError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/ai-ops");
      const data = await res.json();
      if (data.success) {
        setTelemetry(data.telemetry);
        setWorkers(data.workers);
        setJobs(data.jobs);
      }
    } catch (e) {
      console.error("Failed to load AI ops data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleQueueToggle = async () => {
    if (!telemetry) return;
    setActionLoading(true);
    try {
      const action = telemetry.isQueuePaused ? "RESUME_QUEUE" : "PAUSE_QUEUE";
      await fetch("/api/admin/ai-ops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      await fetchData();
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    setActionLoading(true);
    try {
      await fetch("/api/admin/ai-ops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RETRY_JOB", jobId }),
      });
      await fetchData();
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    setActionLoading(true);
    try {
      await fetch("/api/admin/ai-ops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CANCEL_JOB", jobId }),
      });
      await fetchData();
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-white shadow-xs">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">AI Operations Center</h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full border border-purple-200">
                Worker Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Quản lý hàng đợi trích xuất tài liệu, điều phối worker LLM/Vision, giám sát tỷ lệ lỗi 429 và quản trị quota
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2.5">
          <Button
            onClick={fetchData}
            variant="outline"
            size="sm"
            className="text-xs font-bold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Làm mới
          </Button>

          <Button
            onClick={handleQueueToggle}
            disabled={actionLoading}
            variant={telemetry?.isQueuePaused ? "default" : "outline"}
            size="sm"
            className={`text-xs font-bold rounded-xl gap-1.5 ${
              telemetry?.isQueuePaused
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "border-amber-300 text-amber-700 hover:bg-amber-50"
            }`}
          >
            {telemetry?.isQueuePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {telemetry?.isQueuePaused ? "Tiếp tục Queue" : "Tạm dừng Queue"}
          </Button>
        </div>
      </div>

      {/* Telemetry Metric Cards */}
      {telemetry && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Queue Chờ</span>
            <span className="text-xl font-black text-slate-900 mt-1 block">{telemetry.queueDepth}</span>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-blue-500 block">Đang Chạy</span>
            <span className="text-xl font-black text-blue-600 mt-1 block flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
              {telemetry.runningCount}
            </span>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-emerald-500 block">Hoàn Tất</span>
            <span className="text-xl font-black text-emerald-600 mt-1 block">{telemetry.completedCount.toLocaleString()}</span>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-rose-500 block">Thất Bại</span>
            <span className="text-xl font-black text-rose-600 mt-1 block">{telemetry.failedCount}</span>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Success Rate</span>
            <span className="text-xl font-black text-slate-900 mt-1 block">{telemetry.successRate}%</span>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-amber-500 block">429 Rate</span>
            <span className="text-xl font-black text-amber-600 mt-1 block">{telemetry.error429Rate}%</span>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-purple-500 block">P95 Latency</span>
            <span className="text-xl font-black text-purple-600 mt-1 block">{telemetry.p95LatencySec}s</span>
          </div>
        </div>
      )}

      {/* Workers Pool Grid */}
      <div className="space-y-4">
        <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
          <Server className="w-4 h-4 text-purple-600" />
          Hồ Worker Điều Phối (Active Workers Pool)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {workers.map((worker) => (
            <div key={worker.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{worker.name}</h3>
                  <span className="text-[11px] font-mono text-purple-600">{worker.model}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {worker.status}
                </span>
              </div>

              {/* Concurrency & RPM */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Concurrency:</span>
                  <span>{worker.activeJobs} / {worker.concurrency}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${(worker.activeJobs / worker.concurrency) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] font-semibold text-slate-600 pt-1">
                  <span>RPM (Requests/min):</span>
                  <span>{worker.rpm} / {worker.rpmLimit}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full transition-all"
                    style={{ width: `${(worker.rpm / worker.rpmLimit) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Jobs Queue Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-600" />
            <h2 className="text-sm font-black text-slate-900">Danh Sách Tác Vụ AI Gần Đây</h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">Tự động đồng bộ mỗi 8 giây</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Mã Job / Tác Vụ</th>
                <th className="px-6 py-3">Tài Liệu / File</th>
                <th className="px-6 py-3">Mô Hình</th>
                <th className="px-6 py-3 text-center">Tiến Độ</th>
                <th className="px-6 py-3 text-center">Trạng Thái</th>
                <th className="px-6 py-3 text-right">Tokens / Độ Trễ</th>
                <th className="px-6 py-3 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-3">
                    <span className="font-mono text-[11px] text-slate-500 block">{job.id}</span>
                    <span className="text-[11px] font-bold text-slate-900">{job.taskType}</span>
                  </td>
                  <td className="px-6 py-3 font-medium text-slate-800 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate max-w-xs">{job.filename || "Dữ liệu nhập trực tiếp"}</span>
                  </td>
                  <td className="px-6 py-3 font-mono text-[11px] text-purple-700">{job.model}</td>
                  <td className="px-6 py-3 text-center">
                    <div className="w-24 mx-auto space-y-1">
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            job.status === "completed" ? "bg-emerald-500" : job.status === "failed" ? "bg-rose-500" : "bg-blue-500"
                          }`}
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">{job.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        job.status === "completed"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : job.status === "running"
                          ? "bg-blue-50 text-blue-700 border border-blue-200 animate-pulse"
                          : job.status === "failed"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span className="font-bold text-slate-900 block">{job.tokensUsed ? job.tokensUsed.toLocaleString() + " tk" : "-"}</span>
                    <span className="text-[10px] text-slate-400 block">{job.latencyMs ? (job.latencyMs / 1000).toFixed(1) + "s" : "-"}</span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {job.error && (
                        <button
                          onClick={() => setSelectedError(job.error || "Chi tiết lỗi không xác định")}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xem chi tiết lỗi"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {job.status === "failed" && (
                        <button
                          onClick={() => handleRetryJob(job.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Thử lại (Retry)"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {job.status === "running" && (
                        <button
                          onClick={() => handleCancelJob(job.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Hủy tác vụ"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Error Details Modal */}
      {selectedError && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-sm font-black">Chi Tiết Lỗi Tác Vụ AI</h3>
              </div>
              <button 
                onClick={() => setSelectedError(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Đóng
              </button>
            </div>
            <div className="p-4 bg-slate-900 rounded-2xl text-emerald-400 font-mono text-xs leading-relaxed overflow-x-auto">
              {selectedError}
            </div>
            <div className="text-xs text-slate-500">
              Hệ thống đã kích hoạt cơ chế <strong>Exponential Backoff Cooldown</strong> để tránh cạn kiệt RPM quota của Google Cloud.
            </div>
          </div>
        </div>
      )}

      {/* API Key Security Governance */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-purple-600" />
            <h2 className="text-sm font-black text-slate-900">Bảo Mật API Key & Quota Trích Xuất</h2>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" /> Zero Plaintext Leak
          </span>
        </div>

        <p className="text-xs text-slate-500">
          Tuân thủ nguyên tắc bảo mật Control Plane: Toàn bộ API key kết nối mô hình Gemini và Vision được che phủ (masked) và lưu trữ trong Vault an toàn.
        </p>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Nhà Cung Cấp</th>
                <th className="px-4 py-2.5">Khóa Bí Mật (Masked)</th>
                <th className="px-4 py-2.5 text-right">Trạng Thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {telemetry?.maskedKeys.map((k, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{k.provider}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-500">{k.keyMasked}</td>
                  <td className="px-4 py-2.5 text-right">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                      {k.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
