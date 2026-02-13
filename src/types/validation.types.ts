export type ValidationCategory =
  | "technical"
  | "performance"
  | "accessibility"
  | "content";

export type IssueSeverity = "critical" | "warning" | "info";
export type RecommendationPriority = "high" | "medium" | "low";

export interface ValidationIssue {
  severity: IssueSeverity;
  message: string;
  element?: string;
  line?: number;
}

export interface Recommendation {
  priority: RecommendationPriority;
  category: ValidationCategory;
  message: string;
  impact: string;
  howToFix: string;
}

export interface ValidationResult {
  passed: boolean;
  issues: ValidationIssue[];
  warnings: ValidationIssue[];
  score: number; // 0-100
  recommendations: Recommendation[];
}

export interface Validator<T> {
  validate(data: T): Promise<ValidationResult>;
  name: string;
  category: ValidationCategory;
}

export interface CacheEntry {
  data: ValidationResult;
  timestamp: number;
  ttl: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: number; // Unix timestamp in seconds
}

export interface RateLimitEntry {
  count: number;
  resetTime: number;
}
