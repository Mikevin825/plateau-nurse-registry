import { useState } from "react";

function readStoredIds(storageKey) {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return new Set(Array.isArray(stored) ? stored : []);
  } catch {
    return new Set();
  }
}

export default function usePortalNotificationState(items, storageKey) {
  const [readIds, setReadIds] = useState(() => readStoredIds(storageKey));
  const [error, setError] = useState("");
  const unreadCount = items.filter((item) => !readIds.has(item.id)).length;

  function persistReadIds(nextIds) {
    const limitedIds = [...nextIds].slice(-100);
    try {
      localStorage.setItem(storageKey, JSON.stringify(limitedIds));
    } catch {
      setError("Could not save notification read status on this device.");
      return false;
    }
    setError("");
    setReadIds(new Set(limitedIds));
    return true;
  }

  function markRead(id) {
    if (readIds.has(id)) return;
    const next = new Set(readIds);
    next.add(id);
    persistReadIds(next);
  }

  function markAllRead() {
    const next = new Set(readIds);
    items.forEach((item) => next.add(item.id));
    return persistReadIds(next);
  }

  return {
    items: items.map((item) => ({
      ...item,
      unread: !readIds.has(item.id),
      onSelect: () => markRead(item.id),
    })),
    unreadCount,
    markAllRead,
    error,
  };
}
