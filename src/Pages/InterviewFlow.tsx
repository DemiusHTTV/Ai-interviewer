import React, { useEffect, useMemo, useState } from "react";
import { StepBar, stepTitles } from "../components/step-card";
import "../styles/before-interview.css";
import "../styles/microphone.css";

type StepKey = (typeof stepTitles)[number];
type MicStatus = "idle" | "pending" | "granted" | "denied";

export const InterviewFlow: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [agree, setAgree] = useState(false);
  const [micStatus, setMicStatus] = useState<MicStatus>("idle");
  const [micRequested, setMicRequested] = useState(false);

  const activeKey = stepTitles[activeIndex];
  const completedKeys = useMemo(() => stepTitles.slice(0, activeIndex), [activeIndex]);

  const isFirstStep = activeKey === "Перед Интервью";
  const isLastStep = activeIndex === stepTitles.length - 1;

  const requestMicAccess = async () => {
    try {
      setMicStatus("pending");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicStatus("granted");
    } catch (e) {
      setMicStatus("denied");
    }
  };

  // Автоматический запрос на микрофон при входе на шаге "Микрофон"
  useEffect(() => {
    if (activeKey === "Микрофон" && !micRequested && micStatus === "idle") {
      setMicRequested(true);
      requestMicAccess();
    }
  }, [activeKey, micRequested, micStatus]);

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
          <div className="mic-section">
            <div>
              <h1>Разрешите платформе доступ к микрофону</h1>
              <p>Это необходимо для анализа ваших ответов и речи</p>
            </div>
            <div className="mic-box">
              <div className="mic-status">
                {micStatus === "pending" && <div className="spinner" />}
                {micStatus === "granted" && <div className="status-icon">✅</div>}
                {micStatus === "denied" && <div className="status-icon">✖️</div>}
                {micStatus !== "denied" && micStatus !== "granted" && (
                  <div className="status-text">Мы проверяем, что микрофон подключён</div>
                )}
                {micStatus === "granted" && (
                  <div className="status-text">Доступ к микрофону предоставлен</div>
                )}
                {micStatus === "denied" && (
                  <div className="status-text error">Доступ к микрофону отклонён. Разрешите доступ в настройках.</div>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const isNextDisabled =
    (isFirstStep && !agree) || (activeKey === "Микрофон" && micStatus !== "granted");

  const statusOverrides: Partial<Record<StepKey, "active" | "disabled" | "done" | "denied">> = {};
  if (activeIndex > 0) statusOverrides["Перед Интервью"] = "done";
  if (micStatus === "granted") statusOverrides["Микрофон"] = "done";
  if (micStatus === "denied") statusOverrides["Микрофон"] = "denied";

  const handlePrimary = () => {
    if (activeKey === "Перед Интервью") {
      if (!isNextDisabled) handleNext();
      return;
    }
    if (activeKey === "Микрофон") {
      if (micStatus !== "granted") {
        requestMicAccess();
        return;
      }
      handleNext();
      return;
    }
    handleNext();
  };

  return (
    <div className="before-page">
      <StepBar
        active={activeKey}
        completed={completedKeys}
        statuses={statusOverrides}
        onStepClick={(key) => {
          const idx = stepTitles.indexOf(key);
          if (idx >= 0) setActiveIndex(idx);
        }}
      />

      <main className="before-card">
        {renderContent()}
        <div className="actions-row">
          {activeIndex > 0 && (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            >
              Назад
            </button>
          )}
          <button
            type="button"
            className="primary-btn"
            disabled={isNextDisabled}
            onClick={handlePrimary}
          >
            {activeKey === "Микрофон" && micStatus !== "granted"
              ? "Предоставить доступ к микрофону"
              : isLastStep
              ? "Начать"
              : "Продолжить"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default InterviewFlow;
