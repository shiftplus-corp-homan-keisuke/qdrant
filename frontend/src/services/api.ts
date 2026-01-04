const API_BASE_URL = 'http://localhost:3000';

export interface Document {
  id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: string;
}

export interface SearchResult {
  id: string;
  score: number;
  payload: Document;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  count: number;
}

export interface CreateDocumentRequest {
  title: string;
  content: string;
  category?: string;
}

// 検索API
export async function searchDocuments(query: string, limit = 10): Promise<SearchResponse> {
  const response = await fetch(
    `${API_BASE_URL}/search?q=${encodeURIComponent(query)}&limit=${limit}`
  );
  if (!response.ok) {
    throw new Error('検索に失敗しました');
  }
  return response.json();
}

// ドキュメント登録API
export async function createDocument(data: CreateDocumentRequest): Promise<{ message: string; document: Document }> {
  const response = await fetch(`${API_BASE_URL}/documents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('ドキュメントの登録に失敗しました');
  }
  return response.json();
}

// ドキュメント一覧取得API
export async function getDocuments(): Promise<{ documents: Document[]; count: number }> {
  const response = await fetch(`${API_BASE_URL}/documents`);
  if (!response.ok) {
    throw new Error('ドキュメントの取得に失敗しました');
  }
  return response.json();
}

// ドキュメント削除API
export async function deleteDocument(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/documents/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('ドキュメントの削除に失敗しました');
  }
}

// ファイルアップロードAPI
export async function uploadFile(file: File): Promise<{ message: string; document: Document }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/documents/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'ファイルのアップロードに失敗しました');
  }

  return response.json();
}

