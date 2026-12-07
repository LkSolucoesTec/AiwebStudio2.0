import { useEffect, useMemo, useRef, useState } from "react";
import { assistantTopics, contactConfig } from "../../data/site";
import type { Language } from "../../types/site";

type AssistantState = {
  topic: string;
  prompt: string;
  note: string;
};

const initialState: AssistantState = {
  topic: "",
  prompt: "",
  note: "",
};

const AURA_ASSETS = {
  avatar: "/assets/aura/aura-avatar.webp",
  portrait: "/assets/aura/aura-portrait.webp",
  background: "/assets/aura/aura-background.webp",
  success: "/assets/aura/aura-success.mp4",
};

export function AssistantWidget({
  language,
  openSignal = 0,
}: {
  language: Language;
  openSignal?: number;
}) {
  const isPT = language === "pt";

  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [farewellProgress, setFarewellProgress] = useState(0);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);

  const [state, setState] = useState<AssistantState>(() => {
    try {
      const stored = sessionStorage.getItem("aiws-assistant");

      return stored
        ? { ...initialState, ...JSON.parse(stored) }
        : initialState;
    } catch {
      return initialState;
    }
  });

  // ==========================================
  // PERSISTENCIA DO ATENDIMENTO
  // ==========================================

  useEffect(() => {
    try {
      sessionStorage.setItem(
        "aiws-assistant",
        JSON.stringify(state)
      );
    } catch {
      // O atendimento continua sem armazenamento.
    }
  }, [state]);

  useEffect(() => {
    if (openSignal > 0) setOpen(true);
  }, [openSignal]);

  // ==========================================
  // ACESSIBILIDADE
  // ==========================================

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, completed]);

  const closeAssistant = () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  // ==========================================
  // LOGICA COMERCIAL
  // ==========================================

  const topic = useMemo(
    () => assistantTopics.find(
      (item) => item.id === state.topic
    ),
    [state.topic]
  );

  const summary = useMemo(
    () =>
      [
        isPT
          ? "Atendimento AURA — AIWebStudio"
          : "AURA consultation — AIWebStudio",

        `${isPT ? "Tema" : "Topic"}: ${
          topic?.title[language] ?? "-"
        }`,

        `${isPT ? "Necessidade" : "Need"}: ${
          state.prompt || "-"
        }`,

        `${isPT ? "Detalhes" : "Details"}: ${
          state.note || "-"
        }`,
      ].join("\n"),

    [isPT, language, state.note, state.prompt, topic]
  );

  const whatsappNumber = contactConfig.whatsapp
    ?.replace(/\D/g, "");

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(summary)}`
    : null;

  const reset = () => {
    setCompleted(false);
    setFarewellProgress(0);
    setState({ ...initialState });
    setCopied(false);

    bodyRef.current?.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
      window.prompt(
        isPT ? "Copie seu resumo:" : "Copy your summary:",
        summary
      );
    }
  };

  // ==========================================
  // INTERFACE
  // ==========================================

  return (
    <div
      className={`aura-widget${open ? " is-open" : ""}`}
    >

      {/* BOTAO FLUTUANTE */}

      <button
        ref={triggerRef}
        type="button"
        className="aura-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="aura-panel"
        aria-label={
          isPT
            ? "Abrir assistente AURA"
            : "Open AURA assistant"
        }
      >
        <span className="aura-trigger__avatar">
          <img
            src={AURA_ASSETS.avatar}
            alt=""
            width={56}
            height={56}
          />

          <span className="aura-trigger__status" />
        </span>

        <span className="aura-trigger__identity">
          <strong>AURA</strong>
          <small>
            {isPT ? "Assistente" : "Assistant"}
          </small>
        </span>

        <svg
          className="aura-trigger__icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 17L17 7M7 7H17V17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* JANELA PRINCIPAL */}

      {open && (
        <div
          id="aura-panel"
          className={`aura-panel${completed ? " is-completed" : ""}`}
          role="dialog"
          aria-modal="false"
          aria-label={
            isPT
              ? "AURA — Assistente criativa"
              : "AURA — Creative assistant"
          }
          style={{
            backgroundImage: `
              linear-gradient(
                90deg,
                rgba(9, 7, 13, 0.08),
                rgba(9, 7, 13, 0.86) 48%,
                rgba(9, 7, 13, 0.96)
              ),
              url("${AURA_ASSETS.background}")
            `,
          }}
        >

          {completed ? (
            <div className="aura-success" data-lenis-prevent>
              <div className="aura-success__visual" onContextMenu={(event) => event.preventDefault()}>
                <AuraFarewell isPT={isPT} onProgress={setFarewellProgress} />
                
                <div className="aura-success__brand">
                  <strong>AURA</strong><span>Creative Intelligence</span>
                </div>
                <button ref={closeRef} type="button" className="aura-success__close"
                  onClick={closeAssistant} aria-label={isPT ? "Fechar" : "Close"}>×</button>
              </div>
              <div className="aura-success__content" data-lenis-prevent>
                <span className="aura-success__eyebrow">AURA — AT YOUR SERVICE</span>
                <h2>{isPT ? "Foi um prazer atender você!" : "It was a pleasure assisting you!"}</h2>
                <AuraTyping progress={farewellProgress} text={isPT
                  ? "Seu projeto está pronto! Após enviar sua mensagem pelo WhatsApp, nossa equipe retornará o mais breve possível. Obrigada pela confiança!"
                  : "Your project is ready! Once you send your WhatsApp message, our team will get back to you as soon as possible. Thank you for your trust!"} />
                <div className="aura-success__signature"><span>Intelligence meets imagination.</span></div>
                <div className="aura-success__actions">
                  {whatsappHref && <a href={whatsappHref} target="_blank" rel="noopener noreferrer">{isPT ? "Abrir WhatsApp novamente" : "Open WhatsApp again"}</a>}
                  <button type="button" onClick={reset}>{isPT ? "Novo atendimento" : "New consultation"}</button>
                  <button type="button" className="is-primary" onClick={closeAssistant}>{isPT ? "Continuar explorando" : "Continue exploring"} →</button>
                </div>
              </div>
            </div>
          ) : (<>
          {/* PERSONAGEM CINEMATOGRAFICA */}

          <aside
            className="aura-persona"
            aria-hidden="true"
          >
            <img
              className="aura-persona__portrait"
              src={AURA_ASSETS.portrait}
              alt=""
              decoding="async"
            />

            <div className="aura-persona__overlay" />

            <div className="aura-persona__signature">
              <span>AIWEBSTUDIO</span>
              <strong>AURA</strong>
              <small>
                INTELLIGENCE MEETS IMAGINATION
              </small>
            </div>
          </aside>

          {/* AREA DE ATENDIMENTO */}

          <div className="aura-content">

            {/* HEADER */}

            <header className="aura-header">

              <img
                className="aura-header__avatar"
                src={AURA_ASSETS.avatar}
                alt=""
              />

              <div className="aura-header__identity">
                <h3>AURA</h3>

                <p>{isPT ? "Assistente Inteligente da AIWEBSTUDIO" : "AIWEBSTUDIO Intelligent Assistant"}</p>

                <span className="aura-status">
                  <i aria-hidden="true" />

                  {isPT
                    ? "Disponível"
                    : "Available"}
                </span>
              </div>

              <button
                ref={closeRef}
                type="button"
                className="aura-close"
                onClick={closeAssistant}
                aria-label={
                  isPT
                    ? "Fechar assistente"
                    : "Close assistant"
                }
              >
                ×
              </button>

            </header>

            {/* CONVERSA GUIADA */}

            <div
              ref={bodyRef}
              className="aura-body"
              data-lenis-prevent
            >

              <div className="aura-message aura-message--welcome">
  <span className="aura-message__author">
    AURA
  </span>

  <p>
    {isPT
      ? "Olá! Sou a inteligência criativa da AIWebStudio. Vamos criar algo extraordinário?"
      : "Hello! I'm AIWebStudio's creative intelligence. Let's create something extraordinary!"}
  </p>
</div>

              {/* SOLUCOES */}

              <div className="aura-options">

                <div className="aura-options-heading">
  <h4>
    {isPT
      ? "Como posso ajudar?"
      : "How can I help?"}
  </h4>

  <span>
    {isPT
      ? "Escolha uma opção"
      : "Choose an option"}
  </span>
</div>

                {assistantTopics.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={state.topic === item.id}
                    className={`aura-option ${
                      state.topic === item.id
                        ? "is-selected"
                        : ""
                    }`}
                    onClick={() => {
                      setCopied(false);

                      setState((current) => ({
                        ...current,
                        topic: item.id,
                        prompt: "",
                      }));
                    }}
                  >
                    <span
                      className="aura-option__diamond"
                      aria-hidden="true"
                    />

                    <span>{item.title[language]}</span>

                    <span
                      className="aura-option__arrow"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </button>
                ))}
              </div>

              {/* NECESSIDADES */}

              {topic && (
                <div className="aura-followup">

                  <div className="aura-message">

                    <span className="aura-message__author">
                      AURA
                    </span>

                    <p>
                      {isPT
                        ? "Excelente escolha! Conte-me um pouco mais sobre o que você precisa."
                        : "Excellent choice! Tell me a little more about what you need."}
                    </p>

                  </div>

                  <div className="aura-options">

                    {topic.prompts[language].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        aria-pressed={state.prompt === prompt}
                        className={`aura-option ${
                          state.prompt === prompt
                            ? "is-selected"
                            : ""
                        }`}
                        onClick={() => {
                          setCopied(false);

                          setState((current) => ({
                            ...current,
                            prompt,
                          }));
                        }}
                      >
                        <span>{prompt}</span>

                        <span
                          className="aura-option__arrow"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      </button>
                    ))}

                  </div>
                </div>
              )}

              {state.prompt && (
                <div className="aura-message aura-message--success">
                  <span className="aura-message__author">
                    AURA
                  </span>

                  <p>
                    {isPT
                      ? "Ótimo! Se desejar, acrescente mais detalhes abaixo e envie seu projeto para nossa equipe."
                      : "Great! Add any extra details below and send your project to our team."}
                  </p>
                </div>
              )}

            </div>

<button
  type="button"
  className="aura-scroll-hint"
  onClick={() =>
    bodyRef.current?.scrollBy({
      top: 180,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    })
  }
>
  <span>
    {isPT
      ? "Explore mais opções"
      : "Explore more options"}
  </span>

  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M6 6L12 12L18 6M6 12L12 18L18 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
</button>

            {/* CAMPO DE MENSAGEM */}

            <div className="aura-composer">

              <label
                className="aura-section-label"
                htmlFor="aura-note"
              >
                {isPT
                  ? "Conte-me sobre seu projeto"
                  : "Tell me about your project"}
              </label>

              <div className="aura-input">

                <textarea
                  id="aura-note"
                  rows={2}
                  value={state.note}
                  data-lenis-prevent
                  placeholder={
                    isPT
                      ? "Escreva sua mensagem..."
                      : "Write your message..."
                  }
                  onChange={(event) => {
                    setCopied(false);

                    setState((current) => ({
                      ...current,
                      note: event.target.value,
                    }));
                  }}
                />

                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    onClick={() => { setFarewellProgress(0); setCompleted(true); }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aura-send"
                    aria-label={
                      isPT
                        ? "Enviar resumo pelo WhatsApp"
                        : "Send summary via WhatsApp"
                    }
                    title="WhatsApp"
                  >
                    <SendIcon />
                  </a>
                ) : (
                  <button
                    type="button"
                    className="aura-send"
                    onClick={copySummary}
                    aria-label={
                      isPT
                        ? "Copiar resumo"
                        : "Copy summary"
                    }
                  >
                    <SendIcon />
                  </button>
                )}

              </div>

              <div className="aura-footer">

                <span aria-live="polite">
                  {copied
                    ? isPT
                      ? "Resumo copiado"
                      : "Summary copied"
                    : whatsappHref
                      ? isPT
                        ? "Enviar para nossa equipe via WhatsApp"
                        : "Send to our team via WhatsApp"
                      : isPT
                        ? "Copiar resumo do atendimento"
                        : "Copy consultation summary"}
                </span>

                <button
                  type="button"
                  onClick={reset}
                  className="aura-reset"
                >
                  {isPT ? "Reiniciar" : "Restart"}
                </button>

              </div>

            </div>

          </div>
          </>)}
        </div>
      )}

    </div>
  );
}

function SendIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22 2L7 13M22 2L15 22L7 13M22 2L2 9L7 13"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AuraFarewell({ isPT, onProgress }: { isPT: boolean; onProgress: (value: number) => void }) {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (reduced) { onProgress(1); return; }
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    video.play().catch(() => { if (!cancelled) { setBlocked(true); onProgress(1); } });
    return () => { cancelled = true; };
  }, [reduced, onProgress]);
  if (failed || reduced) return <img className="aura-success__video" src={AURA_ASSETS.portrait} alt="" draggable={false} />;
  return <>
    <video ref={videoRef} className="aura-success__video" src={AURA_ASSETS.success}
      poster={AURA_ASSETS.portrait} autoPlay muted playsInline preload="metadata"
      controls={false} controlsList="nodownload nofullscreen noremoteplayback"
      disablePictureInPicture disableRemotePlayback draggable={false}
      onPlaying={() => setBlocked(false)}
      onTimeUpdate={(event) => {
        const video = event.currentTarget;
        if (Number.isFinite(video.duration) && video.duration > 0) onProgress(Math.min(1, video.currentTime / video.duration));
      }}
      onEnded={() => onProgress(1)}
      onError={() => { setFailed(true); onProgress(1); }} />
    {blocked && <button type="button" className="aura-success__play" onClick={() => {
      videoRef.current?.play().catch(() => { setBlocked(true); onProgress(1); });
    }}>{isPT ? "▶ Reproduzir vídeo" : "▶ Play video"}</button>}
  </>;
}

function AuraTyping({ text, progress }: { text: string; progress: number }) {
  const visible = Math.floor(text.length * Math.min(1, Math.max(0, (progress - 0.08) / 0.82)));
  return <p className="aura-typing" aria-label={text}>
    <span className="aura-typing__reserve" aria-hidden="true">{text}</span>
    <span className="aura-typing__live" aria-hidden="true">{text.slice(0, visible)}{visible < text.length && <span className="aura-typing__cursor" />}</span>
  </p>;
}

