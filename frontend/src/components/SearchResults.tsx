import type { SearchResult } from "../services/api";
import "./SearchResults.css";

interface SearchResultsProps {
  results: SearchResult[];
  isLoading: boolean;
  error: string | null;
  query: string;
}

export function SearchResults({
  results,
  isLoading,
  error,
  query,
}: SearchResultsProps) {
  if (error) {
    return (
      <div className="search-results">
        <div className="error-message">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="search-results">
        <div className="loading-skeleton">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-text" />
              <div className="skeleton skeleton-text short" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="search-results">
        <div className="empty-state">
          <svg
            className="empty-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <h3>セマンティック検索</h3>
          <p>
            キーワードだけでなく、意味を理解して関連するドキュメントを検索します
          </p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="search-results">
        <div className="no-results">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M9.172 9.172a4 4 0 015.656 0M21 21l-4.35-4.35M11 19a8 8 0 110-16 8 8 0 010 16z" />
          </svg>
          <h3>結果が見つかりませんでした</h3>
          <p>「{query}」に関連するドキュメントがありません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="search-results">
      <div className="results-header">
        <span className="results-count">{results.length}件の結果</span>
        <span className="query-info">「{query}」の検索結果</span>
      </div>
      <div className="results-list">
        {results.map((result, index) => (
          <div
            key={result.id}
            className="result-card animate-slide-up"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="result-header">
              <h3 className="result-title">{result.payload.title}</h3>
              <SimilarityBadge score={result.score} />
            </div>
            {result.payload.category && (
              <span className="result-category">{result.payload.category}</span>
            )}
            <p className="result-content">{result.payload.content}</p>
            <div className="result-footer">
              <span className="result-date">
                {new Date(result.payload.createdAt).toLocaleDateString("ja-JP")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SimilarityBadge({ score }: { score: number }) {
  const percentage = Math.round(score * 100);
  const getColorClass = () => {
    if (percentage >= 80) return "high";
    if (percentage >= 60) return "medium";
    return "low";
  };

  return (
    <div className={`similarity-badge ${getColorClass()}`}>
      <span className="similarity-value">{percentage}%</span>
      <span className="similarity-label">類似度</span>
    </div>
  );
}
