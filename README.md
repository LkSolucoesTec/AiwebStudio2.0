# AIWebStudio — Beyond Ordinary

Website institucional autoral construído com React, Vite, TypeScript, GSAP e Lenis.

## Stack

- React
- TypeScript
- Vite
- Tailwind CSS (via import global)
- GSAP + ScrollTrigger
- Lenis
- React Router DOM

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Estrutura principal

```text
public/
  assets/
    brand/
    hero/
    manifesto/
    process/
    lab/
    projects/
    contact/
src/
  components/
    forms/
    lab/
    layout/
    sections/
    ui/
  data/
  hooks/
  pages/
  types/
```

## Pontos configuráveis

- Idioma padrão e conteúdo: `src/data/site.ts`
- Contatos oficiais e redes: `src/data/site.ts`
- Projetos e páginas de case: `src/data/site.ts`
- Assets principais: `public/assets/*`

## Substituição de assets

Troque os arquivos mantendo os mesmos caminhos para atualizar rapidamente a direção visual:

- `public/assets/hero/hero-desktop.jpg`
- `public/assets/manifesto/manifesto-eye-detail.jpg`
- `public/assets/process/process-crystal-ring.jpg`
- `public/assets/lab/lab-particle-face.jpg`
- `public/assets/projects/*.jpg`
- `public/assets/contact/contact-mineral-texture.jpg`

## Showreel

A interface do modal já está pronta. Quando o vídeo oficial existir, adicione o arquivo em:

```text
public/assets/videos/showreel.mp4
```

Depois, substitua o estado informativo do modal por um player local.

## Observações

- Os canais oficiais de contato estão propositalmente vazios até serem fornecidos.
- O `sitemap.xml` contém um domínio placeholder e deve ser atualizado antes da publicação.
- A estrutura está preparada para expansão com novos cases, novos experimentos do Lab e integrações futuras.
