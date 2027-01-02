export type BackupOperation = "BACKUP" | "RESTORE";
export type BackupScope = "DATABASE" | "ATTACHMENTS" | "FULL";
export type BackupStatus = "RUNNING" | "SUCCESS" | "FAILED";

export interface BackupSearch {
  page?: number;
}

export interface BackupRun {
  id: string;
  operation: BackupOperation;
  scope: BackupScope;
  status: BackupStatus;
  file_name: string | null;
  file_size_bytes: number | null;
  checksum_sha256: string | null;
  error_message: string | null;
  triggered_by: string | null;
  started_at: string;
  finished_at: string | null;
}

export interface BackupPaginatedResponse {
  current_page: number;
  data: BackupRun[];
  last_page: number;
  per_page: number;
  total: number;
}
