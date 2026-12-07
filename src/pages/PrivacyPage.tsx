import { Footer } from "../components/layout/Footer";
import { useSeo } from "../hooks/useSeo";
import type { Language } from "../types/site";

export function PrivacyPage({ language }: { language: Language }) {
  useSeo({
    title: language === "pt" ? "Política de privacidade — AIWebStudio" : "Privacy policy — AIWebStudio",
    description:
      language === "pt"
        ? "Estrutura de política de privacidade da experiência institucional AIWebStudio."
        : "Privacy policy structure for the AIWebStudio institutional experience.",
    lang: language === "pt" ? "pt-BR" : "en",
  });
  return (
    <>
      <main className="privacy-page panel panel-grid">
        <div>
          <p className="mono-label">Privacy</p>
          <h1>{language === "pt" ? "Política de privacidade" : "Privacy policy"}</h1>
        </div>
        <div>
          <p>
            {language === "pt"
              ? "Esta versão demonstra a estrutura editorial e técnica do projeto. Nenhum dado é enviado a servidores externos por formulários ou assistente nesta implementação. Caso canais oficiais e integrações sejam conectados futuramente, esta política deverá ser atualizada com os tratamentos correspondentes."
              : "This version demonstrates the project's editorial and technical structure. No data is sent to external servers through forms or the assistant in this implementation. If official channels and integrations are connected in the future, this policy should be updated accordingly."}
          </p>
        </div>
      </main>
      <Footer language={language} />
    </>
  );
}
