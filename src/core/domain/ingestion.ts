/**
 * Ingestion Domain Entities & Contracts
 * Phục vụ Cổng Nhập Liệu (Ingestion Gate) từ HSA_EXAM_TOOL
 */

export interface IngestionFileManifest {
  sha256: string;
  sizeBytes: number;
}

export interface IngestionManifest {
  packageId: string;
  generatedAt: string;
  generatorVersion: string;
  subject: "quantitative" | "qualitative" | "science_natural" | "science_social" | "english" | "full_exam";
  targetExamType: "standard_50" | "full_150";
  files: Record<string, IngestionFileManifest>;
}

export interface GateCheckResult {
  passed: boolean;
  name: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface QuarantinedItem {
  id: string;
  reason: "COUNT_MISMATCH" | "FAILED_ELEMENT_FOUND" | "IMAGE_NOT_FOUND" | "ORPHAN_IMAGE" | "SHA256_MISMATCH" | "SCHEMA_INVALID" | "LEAK_SUSPECT";
  description: string;
  itemData?: unknown;
}

export interface IngestionGateReport {
  packageId: string;
  evaluatedAt: string;
  passed: boolean;
  targetCount: number;
  actualCount: number;
  checks: {
    countInvariant: GateCheckResult;
    zeroFailedElements: GateCheckResult;
    biDirectionalImageIntegrity: GateCheckResult;
    sha256ManifestIntegrity: GateCheckResult;
    schemaValidity: GateCheckResult;
    answerKeyLeakScanner: GateCheckResult;
  };
  quarantinedCount: number;
  quarantinedItems: QuarantinedItem[];
}
