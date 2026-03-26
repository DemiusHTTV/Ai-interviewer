import React, { useMemo, useState } from "react";
import { StepBar, stepTitles } from "../components/step-card";
import "../styles/before-interview.css";
import "../styles/microphone.css"
type StepKey = (typeof stepTitles)[number];

export const InterviewFlow: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [agree, setAgree] = useState(false);

  const activeKey = stepTitles[activeIndex];
  const completedKeys = useMemo(() => stepTitles.slice(0, activeIndex), [activeIndex]);

  const isFirstStep = activeKey === "Перед Интервью";
  const isLastStep = activeIndex === stepTitles.length - 1;

  const handleNext = () => {
    if (activeIndex < stepTitles.length - 1) {
      setActiveIndex((i) => i + 1);
    }
  };



  const renderContent = () => {
    switch (activeKey) {
      case "Перед Интервью":
        return (
          <>
            <h1>Перед интервью</h1>
            <p>
              Перед началом экзамена необходимо подготовить рабочее место. Подготовка не учитывается в
              общем времени собеседования и займет около 5 минут
            </p>

            <label className="agree-row">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                Я ознакомился и даю согласие с {" "}
                <a href="#" target="_blank" rel="noreferrer">
                  Пользовательским соглашением
                </a>
              </span>
            </label>
          </>
        );
      case "Микрофон":
        return (
          <>
            <h1>Разрешите платформе доступ к микрофону</h1>
            <p>Это необходимо для анализа ваших ответов и речи</p>
            <div className="providing-access">
              <div></div>
            </div>
          </>
        );
      
      default:
        return null;
    }
  };

  const isNextDisabled = isFirstStep && !agree;

  return (
    <div className="before-page">
      <StepBar
        active={activeKey}
        completed={completedKeys}
        onStepClick={(key) => {
          const idx = stepTitles.indexOf(key);
          if (idx >= 0) setActiveIndex(idx);
        }}
      />

      <main className="before-card">
        {renderContent()}
<div>
     
          <button type="button" className="primary-btn" disabled={isNextDisabled} onClick={handleNext}>
            {isLastStep ? "Начать" : "Продолжить"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default InterviewFlow;
