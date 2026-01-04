import { useState, type FormEvent } from "react";
import { createDocument } from "../services/api";
import type { CreateDocumentRequest } from "../services/api";
import { FileUploader } from "./FileUploader";
import "./DocumentUploader.css";

interface DocumentUploaderProps {
  onDocumentCreated: () => void;
}

type TabType = "text" | "file";

export function DocumentUploader({ onDocumentCreated }: DocumentUploaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateDocumentRequest>({
    title: "",
    content: "",
    category: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("タイトルと内容は必須です");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await createDocument({
        title: formData.title.trim(),
        content: formData.content.trim(),
        category: formData.category?.trim() || undefined,
      });
      setSuccess("ドキュメントを登録しました");
      setFormData({ title: "", content: "", category: "" });
      onDocumentCreated();
      setTimeout(() => {
        setSuccess(null);
        setIsOpen(false);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "登録に失敗しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="document-uploader">
      <button className="toggle-button" onClick={() => setIsOpen(!isOpen)}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {isOpen ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M12 5v14M5 12h14" />
          )}
        </svg>
        {isOpen ? "閉じる" : "ドキュメントを追加"}
      </button>

      {isOpen && (
        <div className="uploader-container animate-slide-up">
          <div className="tab-buttons">
            <button
              className={`tab-button ${activeTab === "text" ? "active" : ""}`}
              onClick={() => setActiveTab("text")}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              テキスト入力
            </button>
            <button
              className={`tab-button ${activeTab === "file" ? "active" : ""}`}
              onClick={() => setActiveTab("file")}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
              </svg>
              ファイルアップロード
            </button>
          </div>

          {activeTab === "text" ? (
            <form className="uploader-form" onSubmit={handleSubmit}>
              <h3 className="form-title">新しいドキュメントを登録</h3>

              {error && (
                <div className="form-error">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  {error}
                </div>
              )}

              {success && (
                <div className="form-success">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {success}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="title">タイトル *</label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="例: パスワードのリセット方法"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">カテゴリ</label>
                <input
                  id="category"
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="例: アカウント管理"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="content">内容 *</label>
                <textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="ドキュメントの内容を入力してください..."
                  rows={5}
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                className="submit-button"
                disabled={
                  isLoading ||
                  !formData.title.trim() ||
                  !formData.content.trim()
                }
              >
                {isLoading ? (
                  <>
                    <span className="loading-spinner" />
                    登録中...
                  </>
                ) : (
                  "登録する"
                )}
              </button>
            </form>
          ) : (
            <div className="file-upload-tab">
              <FileUploader onUploadSuccess={onDocumentCreated} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
