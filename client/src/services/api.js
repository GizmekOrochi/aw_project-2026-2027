import { useEffect, useState } from 'react';

export async function api(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch('/api/' + path, {
    method, signal, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body && JSON.stringify(body),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || 'Service momentanément indisponible.');
  }
  return data;
}

export function useApi(path) {
  const [result, setResult] = useState({});
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setResult({ path, data });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ path, error: error.message });
    });
    return () => controller.abort();
  }, [path]);
  return result.path === path ? result : {};
}

export function formatDay(date) {
  const value = new Date(date + 'T12:00:00Z');
  if (!Number.isFinite(value.getTime())) return date;
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'full', timeZone: 'UTC',
  }).format(value);
}

export function formatTime(value) {
  if (!Number.isFinite(Date.parse(value))) return value;
  return new Date(value).toLocaleString('fr-FR', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Paris',
  });
}
