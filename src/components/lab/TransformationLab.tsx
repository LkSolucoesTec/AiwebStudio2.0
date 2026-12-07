import { useMemo, useState } from "react";

type TransformationLabProps = {
  language: "pt" | "en";
  beforeImage: string;
  afterImage: string;
};

export default function TransformationLab({ beforeImage, afterImage, language }: TransformationLabProps) {
  const [value, setValue] = useState(58);
  const clipPath = useMemo(() => `inset(0 ${100 - value}% 0 0)`, [value]);

  return (
    <div className="transformation-lab">
      <div className="transformation-lab__stage">
        <img src={beforeImage} alt="Versão inicial da composição" loading="lazy" />
        <div className="transformation-lab__after" style={{ clipPath }}>
          <img src={afterImage} alt="Versão refinada da composição" loading="lazy" />
        </div>
        <div className="transformation-lab__divider" style={{ left: `${value}%` }} aria-hidden="true" />
        <input className="lab-split-overlay" aria-label={language === "pt" ? "Comparar imagens" : "Compare images"} type="range" min="0" max="100" value={value} onChange={e=>setValue(Number(e.target.value))} />
      </div>
      <label className="transformation-lab__range">
        <span>{language === "pt" ? "Transformação" : "Transformation"} · {value}%</span>
        <input type="range" min="0" max="100" value={value} onChange={(event) => setValue(Number(event.target.value))} />
      </label>
    </div>
  );
}
