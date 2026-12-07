import { useId, useState } from "react";

type DigitalDistortionProps = {
  image: string;
  language: "pt" | "en";
};

export default function DigitalDistortion({ image, language }: DigitalDistortionProps) {
  const [strength, setStrength] = useState(34);
  const [frequency, setFrequency] = useState(0.012);
  const id = useId();

  return (
    <div className="distortion-lab">
      <svg className="distortion-filter" aria-hidden="true">
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves="2" seed="13" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={strength} xChannelSelector="R" yChannelSelector="B" />
        </filter>
      </svg>

      <div className="distortion-lab__visual" style={{ filter: `url(#${id})` }}>
        <img src={image} alt="Escultura com refração violeta sendo distorcida interativamente" loading="lazy" />
      </div>

      <div className="distortion-lab__controls">
        <label>
          <span>{language === "pt" ? "Intensidade" : "Distortion"} · {strength}</span>
          <input type="range" min="0" max="80" value={strength} onChange={(event) => setStrength(Number(event.target.value))} />
        </label>
        <label>
          <span>{language === "pt" ? "Frequência" : "Frequency"} · {frequency.toFixed(3)}</span>
          <input
            type="range"
            min="0.003"
            max="0.03"
            step="0.001"
            value={frequency}
            onChange={(event) => setFrequency(Number(event.target.value))}
          />
        </label>
        <button type="button" onClick={() => {setStrength(34);setFrequency(0.012);}}>{language === "pt" ? "Restaurar parâmetros" : "Reset parameters"}</button>
      </div>
    </div>
  );
}
