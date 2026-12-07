
import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useMotionSystem(
  reducedMotion: boolean,
  pathname: string
) {
  useLayoutEffect(() => {
    if (reducedMotion || pathname !== "/") return;

    const root = document.querySelector("main");

    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 1024px)",
        mobile: "(max-width: 1023px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, reduce } = context.conditions!;

        if (reduce) return;

        const select = gsap.utils.selector(root);

        // ==========================================
        // CONFIGURACAO GLOBAL
        // ==========================================

        const motion = {
          distance: desktop ? 42 : 20,
          duration: desktop ? 1 : 0.7,
          ease: "power3.out",
        };

        // ==========================================
        // 01 — REVELACAO DOS TITULOS
        // ==========================================

        const headings = select(
          [
            "#solutions .section-heading h2",
            "#projects .projects-heading h2",
            "#process .process-intro h2",
            "#lab .lab-intro h2",
            "#studio .studio-title h2",
            "#care .care-copy h2",
            "#contact .contact-grid h2",
          ].join(",")
        );

        headings.forEach((heading) => {
          gsap.fromTo(
            heading,
            {
              y: motion.distance,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: motion.duration,
              ease: motion.ease,
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: heading,
                start: "top 90%",
                once: true,
              },
            }
          );
        });

        // ==========================================
        // 02 — FADE EDITORIAL DOS TEXTOS
        // ==========================================

        const paragraphs = select(
          [
            "#solutions .section-heading p",
            "#projects .projects-heading p",
            "#process .process-intro p",
            "#lab .lab-intro p",
            "#studio .studio-copy p",
            "#care .care-copy p",
            "#contact .contact-grid p",
          ].join(",")
        );

        paragraphs.forEach((paragraph) => {
          gsap.fromTo(
            paragraph,
            {
              opacity: 0,
              y: desktop ? 28 : 15,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power2.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: paragraph,
                start: "top 94%",
                once: true,
              },
            }
          );
        });

        // ==========================================
        // 03 — ESTUDIO: RETRATO DO FUNDADOR
        // ==========================================

        const portrait = root.querySelector(
          "#studio .studio-portrait"
        );

        if (portrait) {
          gsap.fromTo(
            portrait,
            {
              opacity: 0,
              y: desktop ? 35 : 18,
            },
            {
              opacity: 1,
              y: 0,
              duration: 1.15,
              ease: "power3.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: portrait,
                start: "top 90%",
                once: true,
              },
            }
          );
        }

        // ==========================================
        // 04 — ASSINATURA DO FUNDADOR
        // ==========================================

        const signature = select(
          "#studio .studio-founder-caption > *"
        );

        if (signature.length) {
          gsap.fromTo(
            signature,
            {
              opacity: 0,
              y: 14,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.12,
              ease: "power2.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: "#studio .studio-founder-caption",
                start: "top 95%",
                once: true,
              },
            }
          );
        }

        // ==========================================
        // 05 — LAB: IMAGEM ARTISTICA
        // ==========================================

        const labImage = root.querySelector(
          "#lab .lab-aside-image"
        );

        if (labImage) {
          gsap.fromTo(
            labImage,
            {
              opacity: 0,
              y: desktop ? 30 : 15,
            },
            {
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease: "power3.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: labImage,
                start: "top 90%",
                once: true,
              },
            }
          );
        }

        // ==========================================
        // 06 — LAB: SELETOR DE EXPERIMENTOS
        // ==========================================

        const labButtons = select(
          "#lab .lab-selector > button"
        );

        if (labButtons.length) {
          gsap.fromTo(
            labButtons,
            {
              opacity: 0,
              x: desktop ? -20 : 0,
              y: desktop ? 0 : 12,
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: "#lab .lab-selector",
                start: "top 92%",
                once: true,
              },
            }
          );
        }

        // ==========================================
        // 07 — CARE: REVELACAO DO ASSET
        // ==========================================

        const careAsset = root.querySelector(
          "#care .care-asset"
        );

        if (careAsset) {
          gsap.fromTo(
            careAsset,
            {
              opacity: 0,
              y: desktop ? 30 : 15,
            },
            {
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease: "power3.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: careAsset,
                start: "top 90%",
                once: true,
              },
            }
          );
        }

        // ==========================================
        // 08 — CONTATO: ENTRADA DOS CTAS
        // ==========================================

        const contactButtons = select(
          "#contact .contact-actions > *"
        );

        if (contactButtons.length) {
          gsap.fromTo(
            contactButtons,
            {
              opacity: 0,
              y: 20,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.15,
              ease: "power3.out",
              clearProps: "opacity,transform",

              scrollTrigger: {
                trigger: "#contact .contact-actions",
                start: "top 95%",
                once: true,
              },
            }
          );
        }

        // ==========================================
        // 09 — PARALLAX DE IMAGENS
        // APENAS DESKTOP
        // ==========================================

        if (desktop) {
          const parallaxImages = select(
            "#lab .lab-aside-image img"
          );

          parallaxImages.forEach((image) => {
            gsap.fromTo(
              image,
              {
                yPercent: -3,
                scale: 1.08,
              },
              {
                yPercent: 3,
                scale: 1.08,
                ease: "none",

                scrollTrigger: {
                  trigger: image.parentElement || image,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.2,
                },
              }
            );
          });
        }
      }
    );

    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(frame);
      mm.revert();
    };

  }, [reducedMotion, pathname]);
}
