export interface MatchResult {
  filename: string;
  similarity: number;
}

export interface ScanHistory {
  id: string;
  timestamp: Date;
  filename: string;
  topMatch: MatchResult | null;
  imageUrl: string;
}

export interface Stats {
  todayScans: number;
  accuracyRate: number;
  databaseSize: string;
}
