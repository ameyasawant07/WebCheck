import { HealthStatus, ScanComparison, ScanResult, ScanSummary } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function checkBackendHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Backend returned status ${res.status}`);
  return await res.json();
}

export async function validateTargetUrl(url: string): Promise<{ valid: boolean; normalizedUrl?: string; error?: string }> {
  const res = await fetch(`${API_BASE}/scan/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  return await res.json();
}

export async function startWebsiteScan(url: string): Promise<ScanResult> {
  const res = await fetch(`${API_BASE}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Scan failed with HTTP ${res.status}`);
  }

  return await res.json();
}

export async function cancelScan(scanId: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/scan/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scanId }),
  });
  const data = await res.json();
  return Boolean(data.success);
}

export async function fetchScanHistory(query?: string): Promise<ScanSummary[]> {
  const url = query ? `${API_BASE}/scans?q=${encodeURIComponent(query)}` : `${API_BASE}/scans`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to retrieve scan history');
  return await res.json();
}

export async function fetchScanById(id: string): Promise<ScanResult> {
  const res = await fetch(`${API_BASE}/scans/${id}`);
  if (!res.ok) throw new Error(`Scan not found (HTTP ${res.status})`);
  return await res.json();
}

export async function deleteScanRecord(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/scans/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete scan record');
}

export async function clearAllScanHistory(): Promise<void> {
  const res = await fetch(`${API_BASE}/scans`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to clear scan history');
}

export async function compareScansApi(id1: string, id2: string): Promise<ScanComparison> {
  const res = await fetch(`${API_BASE}/scans/compare/${id1}/${id2}`);
  if (!res.ok) throw new Error('Failed to compare scans');
  return await res.json();
}

export function getReportDownloadUrl(id: string, format: 'json' | 'csv' | 'pdf'): string {
  return `${API_BASE}/report/${id}/${format}`;
}
