import { useSearch } from "./hooks/useSearch";
import { SearchBar } from "./components/SearchBar";
import { SearchResults } from "./components/SearchResults";
import { DocumentUploader } from "./components/DocumentUploader";
import "./App.css";

function App() {
  const { query, setQuery, results, isLoading, error, search, clearResults } =
    useSearch();

  const handleDocumentCreated = () => {
    // ドキュメントが登録されたら検索結果をクリア
    clearResults();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="title-icon">🔍</span>
            セマンティック検索
          </h1>
          <p className="app-subtitle">
            AIが意味を理解して、関連するドキュメントを検索します
          </p>
        </div>
      </header>

      <main className="app-main">
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          onSearch={search}
          isLoading={isLoading}
        />

        <SearchResults
          results={results}
          isLoading={isLoading}
          error={error}
          query={query}
        />

        <DocumentUploader onDocumentCreated={handleDocumentCreated} />
      </main>

      <footer className="app-footer">
        <p>
          Powered by <strong>Qdrant</strong> + <strong>OpenAI</strong>
        </p>
      </footer>
    </div>
  );
}

export default App;
