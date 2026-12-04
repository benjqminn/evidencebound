import { useState, useSyncExternalStore } from "react";
import { Link2 } from "lucide-react";

const readHash = () => location.hash;

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function readView(hash: string) {
  const queryStart = hash.indexOf("?");
  const path = queryStart === -1 ? hash : hash.slice(0, queryStart);
  const query = queryStart === -1 ? "" : hash.slice(queryStart + 1);
  return {
    path: path.startsWith("#/") ? path.slice(2) : "",
    params: new URLSearchParams(query),
  };
}

export function useViewState() {
  return readView(useSyncExternalStore(subscribe, readHash));
}

export function viewHref(path: string, values: Record<string, string> = {}) {
  const query = new URLSearchParams(values).toString();
  return `#/${path}${query ? "?" + query : ""}`;
}

export function CopyView({ href }: { href: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(href, location.href).href);
      setMessage("Link copied.");
    } catch {
      setMessage("Copy unavailable. Use the view link to open its address.");
    }
  }
  return (
    <div className="share-view">
      <button className="text-button" onClick={copy}>
        <Link2 size={14} aria-hidden="true" /> Copy link to this view
      </button>
      <span role="status">{message}</span>
      {message.startsWith("Copy unavailable") && <a href={href}>View link</a>}
    </div>
  );
}
