import { useMemo, useRef, useState } from "react";
import { builderGoals, builderTypes } from "../../data/site";
import type { Language } from "../../types/site";

type BuilderForm = {
  projectType: string;
  goals: string[];
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  description: string;
  timeline: string;
  budget: string;
};

const initialForm: BuilderForm = {
  projectType: "",
  goals: [],
  name: "",
  company: "",
  email: "",
  whatsapp: "",
  description: "",
  timeline: "",
  budget: "",
};

export function ProjectBuilder({ language }: { language: Language }) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [form, setForm] = useState<BuilderForm>(initialForm);

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sendingRef = useRef(false);

  const copy = {
    pt: {
      steps: ["O que deseja criar?", "Objetivos", "Informações do projeto", "Resumo"],
      next: "Continuar",
      prev: "Voltar",
      submit: "Enviar briefing",
      emailDisabled: "E-mail oficial ainda não configurado",
      whatsappDisabled: "WhatsApp oficial ainda não configurado",
      copy: "Copiar resumo",
      copied: "Resumo copiado para a área de transferência.",
      fields: {
        name: "Nome",
        company: "Empresa",
        email: "E-mail",
        whatsapp: "WhatsApp opcional",
        description: "Descrição do projeto",
        timeline: "Prazo estimado",
        budget: "Faixa de investimento opcional",
      },
    },
    en: {
      steps: ["What would you like to create?", "Goals", "Project information", "Summary"],
      next: "Continue",
      prev: "Back",
      submit: "Send brief",
      emailDisabled: "Official email is not configured yet",
      whatsappDisabled: "Official WhatsApp is not configured yet",
      copy: "Copy summary",
      copied: "Summary copied to clipboard.",
      fields: {
        name: "Name",
        company: "Company",
        email: "Email",
        whatsapp: "WhatsApp optional",
        description: "Project description",
        timeline: "Estimated timeline",
        budget: "Budget range optional",
      },
    },
  }[language];

  const projectTypeLabel = builderTypes.find((item) => item.value === form.projectType)?.label[language] ?? "-";
  const goalLabels = builderGoals.filter((goal) => form.goals.includes(goal.value)).map((goal) => goal.label[language]);

  const summaryText = useMemo(
    () =>
      [
        `${language === "pt" ? "Projeto" : "Project"}: ${projectTypeLabel}`,
        `${language === "pt" ? "Objetivos" : "Goals"}: ${goalLabels.join(", ") || "-"}`,
        `${language === "pt" ? "Nome" : "Name"}: ${form.name || "-"}`,
        `${language === "pt" ? "Empresa" : "Company"}: ${form.company || "-"}`,
        `${language === "pt" ? "E-mail" : "Email"}: ${form.email || "-"}`,
        `WhatsApp: ${form.whatsapp || "-"}`,
        `${language === "pt" ? "Prazo" : "Timeline"}: ${form.timeline || "-"}`,
        `${language === "pt" ? "Investimento" : "Budget"}: ${form.budget || "-"}`,
        `${language === "pt" ? "Descrição" : "Description"}: ${form.description || "-"}`,
      ].join("\n"),
    [form, goalLabels, language, projectTypeLabel]
  );

  const validateStep = () => {
    const nextErrors: string[] = [];
    if (step === 0 && !form.projectType) nextErrors.push(language === "pt" ? "Selecione o tipo de projeto." : "Select a project type.");
    if (step === 1 && form.goals.length === 0) nextErrors.push(language === "pt" ? "Selecione pelo menos um objetivo." : "Select at least one goal.");
    if (step === 2) {
      if (!form.name) nextErrors.push(language === "pt" ? "Informe seu nome." : "Enter your name.");
      if (!form.company) nextErrors.push(language === "pt" ? "Informe a empresa." : "Enter your company.");
      if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.push(language === "pt" ? "Informe um e-mail válido." : "Enter a valid email.");
      if (!form.description) nextErrors.push(language === "pt" ? "Descreva o projeto." : "Describe the project.");
    }
    setErrors(nextErrors);
    return nextErrors.length === 0;
  };

  const next = () => {
    if (!validateStep()) return;
    setStep((current) => Math.min(current + 1, 3));
  };

  const toggleGoal = (value: string) => {
    setForm((current) => ({
      ...current,
      goals: current.goals.includes(value) ? current.goals.filter((item) => item !== value) : [...current.goals, value],
    }));
  };

  const copySummary = async () => {
    await navigator.clipboard.writeText(summaryText);
    window.alert(copy.copied);
  };

  const sendBrief = async () => {
    if (sendingRef.current || sent) return;
    const invalidStep = !form.projectType ? 0 : !form.goals.length ? 1 :
      (!form.name.trim() || !form.company.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim()) || !form.description.trim()) ? 2 : -1;
    if (invalidStep !== -1) {
      setStep(invalidStep);
      setErrors([language === "pt" ? "Complete os campos obrigatórios antes de enviar." : "Complete the required fields before sending."]);
      return;
    }
    sendingRef.current = true;
    setSending(true);
    setErrors([]);
    try {
      const response = await fetch("https://formspree.io/f/xnpvqdng", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: "Novo briefing — AIWebStudio",
          email: form.email.trim(),
          name: form.name.trim(),
          company: form.company.trim(),
          whatsapp: form.whatsapp,
          project: projectTypeLabel,
          goals: goalLabels.join(", "),
          description: form.description,
          timeline: form.timeline,
          budget: form.budget,
          language,
        }),
      });
      if (!response.ok) throw new Error("Submission failed");
      setSent(true);
    } catch {
      setErrors([language === "pt" ? "Não foi possível confirmar o envio. Confira sua conexão e tente novamente." : "Could not confirm submission. Check your connection and try again."]);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  if (sent) return (
    <div className="builder-shell">
      <div className="builder-panel" role="status" style={{ gridColumn: "1 / -1", textAlign: "center", padding: "clamp(24px, 5vw, 64px)" }}>
        <div aria-hidden="true" style={{ color: "#d7b8ff", fontSize: "3rem" }}>✓</div>
        <p className="mono-label">AIWEBSTUDIO / PROJECT BUILDER</p>
        <h3 style={{ color: "#fff", fontSize: "clamp(1.6rem, 3vw, 2.5rem)" }}>{language === "pt" ? "Grandes ideias começam aqui." : "Great ideas start here."}</h3>
        <p style={{ color: "#f0ebf5", fontSize: "1.125rem", lineHeight: 1.7 }}>{language === "pt" ? "Briefing enviado com sucesso! Nossa equipe entrará em contato para conversar sobre seu projeto." : "Brief submitted successfully! Our team will contact you to discuss your project."}</p>
        <button type="button" className="ghost-link" onClick={() => { setForm(initialForm); setStep(0); setErrors([]); setSent(false); }}>{language === "pt" ? "Iniciar outro briefing" : "Start another brief"}</button>
      </div>
    </div>
  );

  return (
    <div className="builder-shell">
      <div className="builder-steps" role="tablist" aria-label="Etapas do briefing">
        {copy.steps.map((label, index) => (
          <button key={label} type="button" className={step === index ? "is-active" : ""} disabled={sending} onClick={() => { setErrors([]); setStep(index); }}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </div>

      <div className="builder-panel">
        {step === 0 && (
          <div className="builder-grid builder-grid--choices">
            {builderTypes.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`select-card ${form.projectType === option.value ? "is-selected" : ""}`}
                onClick={() => setForm((current) => ({ ...current, projectType: option.value }))}
              >
                {option.label[language]}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="builder-grid builder-grid--choices">
            {builderGoals.map((goal) => (
              <button
                key={goal.value}
                type="button"
                className={`select-card ${form.goals.includes(goal.value) ? "is-selected" : ""}`}
                onClick={() => toggleGoal(goal.value)}
              >
                {goal.label[language]}
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="builder-form">
            <label>
              <span>{copy.fields.name}</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
            <label>
              <span>{copy.fields.company}</span>
              <input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
            </label>
            <label>
              <span>{copy.fields.email}</span>
              <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </label>
            <label>
              <span>{copy.fields.whatsapp}</span>
              <input value={form.whatsapp} onChange={(event) => setForm({ ...form, whatsapp: event.target.value })} />
            </label>
            <label className="is-full">
              <span>{copy.fields.description}</span>
              <textarea rows={5} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </label>
            <label>
              <span>{copy.fields.timeline}</span>
              <input value={form.timeline} onChange={(event) => setForm({ ...form, timeline: event.target.value })} />
            </label>
            <label>
              <span>{copy.fields.budget}</span>
              <input value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} />
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="builder-summary">
            <div>
              <p className="mono-label">{language === "pt" ? "Tipo de projeto" : "Project type"}</p>
              <strong>{projectTypeLabel}</strong>
            </div>
            <div>
              <p className="mono-label">{language === "pt" ? "Objetivos" : "Goals"}</p>
              <strong>{goalLabels.join(", ") || "-"}</strong>
            </div>
            <div>
              <p className="mono-label">{language === "pt" ? "Contato" : "Contact"}</p>
              <strong>{form.name} · {form.company} · {form.email}</strong>
            </div>
            <div>
              <p className="mono-label">{language === "pt" ? "Descrição" : "Description"}</p>
              <p>{form.description}</p>
            </div>
            <div className="builder-summary__actions">
              <button type="button" className="ghost-link" onClick={copySummary}>
                {copy.copy}
              </button>
            </div>
          </div>
        )}

        {errors.length > 0 && (
          <div className="builder-errors" role="alert">
            {errors.map((error) => (
              <p key={error}>{error}</p>
            ))}
          </div>
        )}

        <div className="builder-actions">
          <button type="button" className="ghost-link" onClick={() => setStep((current) => Math.max(current - 1, 0))} disabled={step === 0 || sending}>
            {copy.prev}
          </button>
          <button type="button" className="ghost-link is-primary" disabled={sending} onClick={step === 3 ? sendBrief : next}>
            {sending ? (language === "pt" ? "Enviando…" : "Sending…") : step === 3 ? copy.submit : copy.next}
          </button>
        </div>
      </div>
    </div>
  );
}
