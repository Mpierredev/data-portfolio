export type Embed =
  | { kind: "tableau"; url: string }
  | { kind: "streamlit"; url: string }
  | { kind: "html"; path: string }
  | { kind: "link"; url: string };

export const TABLEAU_PUBLIC_HOST = "public.tableau.com";
export const STREAMLIT_HOST_SUFFIX = ".streamlit.app";

function parseHttpsUrl(value: string): URL | null {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? parsed : null;
  } catch {
    return null;
  }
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
    case "tableau": {
      const url = parseHttpsUrl(embed.url);
      return url !== null && url.hostname === TABLEAU_PUBLIC_HOST;
    }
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

export function requiresHibernationNotice(embed: Embed): boolean {
  return embed.kind === "streamlit";
}

export function isInteractiveIframeEmbed(embed: Embed): boolean {
  return embed.kind !== "link";
}
