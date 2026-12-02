export type Embed =
  | { kind: "tableau"; url: string }
  | { kind: "streamlit"; url: string }
  | { kind: "html"; path: string }
  | { kind: "link"; url: string };

export type EmbedStatus = "idle" | "loading" | "ready" | "error";

export type EmbedEvent = "INTERACT" | "LOAD_SUCCESS" | "LOAD_ERROR" | "TIMEOUT" | "RETRY";

export const TABLEAU_PUBLIC_HOST = "public.tableau.com";
export const STREAMLIT_HOST_SUFFIX = ".streamlit.app";
export const EMBED_LOAD_TIMEOUT_MS = 15_000;

function parseHttpsUrl(value: string): URL | null {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeTableauUrl(rawUrl: string): URL | null {
  const parsed = parseHttpsUrl(rawUrl);
  if (!parsed || parsed.hostname !== TABLEAU_PUBLIC_HOST) {
    return null;
  }
  parsed.port = "";
  return parsed;
}

function isLocalHtmlPath(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//")) {
    return false;
  }
  if (value.includes("..") || value.includes("\\") || value.includes(":")) {
    return false;
  }
  const pathWithoutQuery = value.split(/[?#]/)[0] ?? "";
  const lower = pathWithoutQuery.toLowerCase();
  return lower.endsWith(".html") || lower.endsWith(".htm");
}

export function isAllowedEmbedTarget(embed: Embed): boolean {
  switch (embed.kind) {
    case "tableau":
      return normalizeTableauUrl(embed.url) !== null;
    case "streamlit": {
      const url = parseHttpsUrl(embed.url);
      return (
        url !== null &&
        url.hostname.endsWith(STREAMLIT_HOST_SUFFIX) &&
        url.hostname.length > STREAMLIT_HOST_SUFFIX.length
      );
    }
    case "html":
      return isLocalHtmlPath(embed.path);
    case "link":
      return parseHttpsUrl(embed.url) !== null;
  }
}

export function resolveEmbedIframeSrc(embed: Embed): string | null {
  if (!isAllowedEmbedTarget(embed) || embed.kind === "link") {
    return null;
  }

  switch (embed.kind) {
    case "tableau": {
      const url = normalizeTableauUrl(embed.url);
      return url ? `${url.origin}${url.pathname}?:showVizHome=no&:embed=true` : null;
    }
    case "html":
      return embed.path;
    case "streamlit": {
      const url = parseHttpsUrl(embed.url);
      if (!url) {
        return null;
      }
      url.searchParams.set("embed", "true");
      return url.toString();
    }
  }
}

export function resolveEmbedOpenUrl(embed: Embed): string | null {
  if (!isAllowedEmbedTarget(embed)) {
    return null;
  }

  switch (embed.kind) {
    case "tableau": {
      const url = normalizeTableauUrl(embed.url);
      return url ? `${url.origin}${url.pathname}` : null;
    }
    case "html":
      return embed.path;
    case "streamlit":
    case "link":
      return embed.url;
  }
}

export function transitionEmbedStatus(current: EmbedStatus, event: EmbedEvent): EmbedStatus {
  switch (current) {
    case "idle":
      return event === "INTERACT" ? "loading" : current;
    case "loading":
      if (event === "LOAD_SUCCESS") {
        return "ready";
      }
      if (event === "LOAD_ERROR" || event === "TIMEOUT") {
        return "error";
      }
      return current;
    case "error":
      return event === "RETRY" ? "loading" : current;
    case "ready":
      return current;
  }
}

export function requiresHibernationNotice(embed: Embed): boolean {
  return embed.kind === "streamlit";
}

export function isInteractiveIframeEmbed(embed: Embed): boolean {
  return embed.kind !== "link";
}
