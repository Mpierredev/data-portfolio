"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  EMBED_LOAD_TIMEOUT_MS,
  resolveEmbedIframeSrc,
  resolveEmbedOpenUrl,
  transitionEmbedStatus,
  type Embed,
  type EmbedStatus,
} from "@/domain";
import styles from "./EmbedFrame.module.css";

interface EmbedFrameProps {
  embed: Embed;
  title: string;
  coverSrc: string;
  coverAlt: string;
  loadTimeoutMs?: number;
}

interface EmbedToolbarProps {
  canInteract: boolean;
  isIdle: boolean;
  openUrl: string | null;
  interactLabel: string;
  interactAriaLabel: string;
  openNewTabLabel: string;
  externalOnlyNotice: string;
  onInteract: () => void;
}

function EmbedToolbar({
  canInteract,
  isIdle,
  openUrl,
  interactLabel,
  interactAriaLabel,
  openNewTabLabel,
  externalOnlyNotice,
  onInteract,
}: EmbedToolbarProps) {
  return (
    <div className={styles.toolbar}>
      {canInteract && isIdle ? (
        <button
          type="button"
          onClick={onInteract}
          aria-label={interactAriaLabel}
          className={styles.interactButton}
        >
          {interactLabel}
        </button>
      ) : null}
      {!canInteract ? <span className={styles.externalNote}>{externalOnlyNotice}</span> : null}
      {openUrl ? (
        <a href={openUrl} target="_blank" rel="noopener noreferrer" className={styles.openLink}>
          {openNewTabLabel}
        </a>
      ) : null}
    </div>
  );
}

interface EmbedStageProps {
  status: EmbedStatus;
  attempt: number;
  embedKind: Embed["kind"];
  iframeSrc: string | null;
  iframeTitle: string;
  coverSrc: string;
  coverAlt: string;
  loadingStatus: string;
  errorMessage: string;
  retryLabel: string;
  onLoadSuccess: () => void;
  onLoadError: () => void;
  onRetry: () => void;
}

function EmbedStage({
  status,
  attempt,
  embedKind,
  iframeSrc,
  iframeTitle,
  coverSrc,
  coverAlt,
  loadingStatus,
  errorMessage,
  retryLabel,
  onLoadSuccess,
  onLoadError,
  onRetry,
}: EmbedStageProps) {
  if (status === "idle" || !iframeSrc) {
    return (
      <Image
        unoptimized
        src={coverSrc}
        alt={coverAlt}
        width={800}
        height={450}
        fetchPriority="high"
        loading="eager"
        className={styles.cover}
      />
    );
  }

  if (status === "error") {
    return (
      <div role="alert" className={styles.errorBox}>
        <p className={styles.errorText}>{errorMessage}</p>
        <button type="button" onClick={onRetry} className={styles.retryButton}>
          {retryLabel}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.frameWrapper}>
      {status === "loading" ? (
        <div className={styles.loadingOverlay}>
          <progress aria-label={loadingStatus} className={styles.progress} />
          <p className={styles.loadingText}>{loadingStatus}</p>
        </div>
      ) : null}
      <iframe
        key={`${iframeSrc}-${attempt}`}
        src={iframeSrc}
        title={iframeTitle}
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox={embedKind === "html" ? "allow-scripts" : undefined}
        allowFullScreen
        onLoad={onLoadSuccess}
        onError={onLoadError}
        className={styles.iframe}
      />
    </div>
  );
}

export function EmbedFrame({
  embed,
  title,
  coverSrc,
  coverAlt,
  loadTimeoutMs = EMBED_LOAD_TIMEOUT_MS,
}: EmbedFrameProps) {
  const t = useTranslations("EmbedFrame");
  const [status, setStatus] = useState<EmbedStatus>("idle");
  const [attempt, setAttempt] = useState(0);

  const iframeSrc = resolveEmbedIframeSrc(embed);
  const openUrl = resolveEmbedOpenUrl(embed);

  useEffect(() => {
    if (status !== "loading") {
      return;
    }
    const timer = window.setTimeout(() => {
      setStatus((prev) => transitionEmbedStatus(prev, "TIMEOUT"));
    }, loadTimeoutMs);
    return () => window.clearTimeout(timer);
  }, [status, attempt, loadTimeoutMs]);

  return (
    <div className={styles.container}>
      {iframeSrc ? <p className={styles.mobileNotice}>{t("mobileNotice")}</p> : null}
      <EmbedStage
        status={status}
        attempt={attempt}
        embedKind={embed.kind}
        iframeSrc={iframeSrc}
        iframeTitle={t("iframeTitle", { title })}
        coverSrc={coverSrc}
        coverAlt={coverAlt}
        loadingStatus={t("loadingStatus")}
        errorMessage={t("errorMessage")}
        retryLabel={t("retryButton")}
        onLoadSuccess={() => setStatus((prev) => transitionEmbedStatus(prev, "LOAD_SUCCESS"))}
        onLoadError={() => setStatus((prev) => transitionEmbedStatus(prev, "LOAD_ERROR"))}
        onRetry={() => {
          setAttempt((current) => current + 1);
          setStatus((prev) => transitionEmbedStatus(prev, "RETRY"));
        }}
      />
      <EmbedToolbar
        canInteract={iframeSrc !== null}
        isIdle={status === "idle"}
        openUrl={openUrl}
        interactLabel={t("interactButton")}
        interactAriaLabel={t("interactAriaLabel", { title })}
        openNewTabLabel={t("openNewTab")}
        externalOnlyNotice={t("externalOnlyNotice")}
        onInteract={() => setStatus((prev) => transitionEmbedStatus(prev, "INTERACT"))}
      />
    </div>
  );
}
