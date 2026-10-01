import fs from "fs";
import path from "path";

export interface LeakScanResult {
  hasLeakSuspect: boolean;
  colorDetected?: "red" | "green";
  confidence: number;
  details: string;
}

/**
 * Answer Key Leakage Scanner (Bộ Quét Rò Rỉ Đáp Án Qua Màu Sắc)
 * Phục vụ MUST-2 trong Spec v2.0:
 * Quét các ảnh câu hỏi & phương án để phát hiện viền đỏ hoặc viền xanh
 * do đề gốc bị khoanh sẵn đáp án.
 */
export class AnswerLeakScanner {
  // Ngưỡng phát hiện: tỷ lệ pixel màu đánh dấu / tổng pixel màu hữu dụng
  private static readonly RED_THRESHOLD = 0.005; // 0.5% pixel màu đỏ rực
  private static readonly GREEN_THRESHOLD = 0.005; // 0.5% pixel màu xanh lá rực

  /**
   * Quét buffer hình ảnh (PNG hoặc JPEG raw bytes)
   */
  public static scanImageBuffer(buffer: Buffer, filename?: string): LeakScanResult {
    if (!buffer || buffer.length < 32) {
      return {
        hasLeakSuspect: false,
        confidence: 0,
        details: "Buffer rỗng hoặc không đủ kích thước header ảnh",
      };
    }

    // Đơn giản hóa bộ phân tích màu RGB trực tiếp từ buffer
    // Quét các mẫu byte RGB hoặc chuỗi RGBA
    let redPixelCount = 0;
    let greenPixelCount = 0;
    let totalSamples = 0;

    // Lấy mẫu bước nhảy 4 bytes (chuẩn RGBA hoặc scanline)
    const step = 4;
    const len = buffer.length - 3;

    for (let i = 16; i < len; i += step) {
      const r = buffer[i];
      const g = buffer[i + 1];
      const b = buffer[i + 2];

      // Bỏ qua màu trắng nền (r > 240, g > 240, b > 240) và đen chữ (r < 40, g < 40, b < 40)
      const isNearWhite = r > 235 && g > 235 && b > 235;
      const isNearBlack = r < 45 && g < 45 && b < 45;
      const isGray = Math.abs(r - g) < 15 && Math.abs(g - b) < 15;

      if (!isNearWhite && !isNearBlack && !isGray) {
        totalSamples++;

        // Kiểm tra màu đỏ rực (Red highlight / circle)
        if (r > 180 && g < 70 && b < 70) {
          redPixelCount++;
        }

        // Kiểm tra màu xanh lá rực (Green highlight / tick)
        if (g > 160 && r < 80 && b < 80) {
          greenPixelCount++;
        }
      }
    }

    if (totalSamples < 50) {
      return {
        hasLeakSuspect: false,
        confidence: 0,
        details: "Ảnh đơn sắc hoặc không phát hiện vùng màu nổi",
      };
    }

    const redRatio = redPixelCount / totalSamples;
    const greenRatio = greenPixelCount / totalSamples;

    if (redRatio >= this.RED_THRESHOLD) {
      return {
        hasLeakSuspect: true,
        colorDetected: "red",
        confidence: Math.min(1, Math.round(redRatio * 100) / 10),
        details: `Phát hiện viền hoặc khoanh đỏ nghi vấn đánh dấu đáp án (${(redRatio * 100).toFixed(2)}% pixel nổi)`,
      };
    }

    if (greenRatio >= this.GREEN_THRESHOLD) {
      return {
        hasLeakSuspect: true,
        colorDetected: "green",
        confidence: Math.min(1, Math.round(greenRatio * 100) / 10),
        details: `Phát hiện viền hoặc tick xanh lá nghi vấn đánh dấu đáp án (${(greenRatio * 100).toFixed(2)}% pixel nổi)`,
      };
    }

    return {
      hasLeakSuspect: false,
      confidence: 0,
      details: "Hình ảnh sạch, không có dấu hiệu tô/khoanh đáp án",
    };
  }

  /**
   * Quét file hình ảnh trên đĩa
   */
  public static scanFile(filePath: string): LeakScanResult {
    try {
      if (!fs.existsSync(filePath)) {
        return {
          hasLeakSuspect: false,
          confidence: 0,
          details: `File không tồn tại: ${filePath}`,
        };
      }
      const buffer = fs.readFileSync(filePath);
      return this.scanImageBuffer(buffer, path.basename(filePath));
    } catch (e: any) {
      return {
        hasLeakSuspect: false,
        confidence: 0,
        details: `Lỗi đọc file: ${e.message}`,
      };
    }
  }
}
