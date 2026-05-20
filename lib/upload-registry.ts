// In-memory progress registry (works within a single Node process/request worker)
// Keys: uploadId → { received: Set<number>, total: number, fileName: string, psId: string }
export const uploadRegistry = new Map<string, {
  received: Set<number>;
  total: number;
  fileName: string;
  psId: string;
  fileSize: number;
  startedAt: number;
}>();
