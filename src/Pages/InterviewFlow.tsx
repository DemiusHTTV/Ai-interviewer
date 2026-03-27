import React, { useEffect, useMemo, useRef, useState } from "react";
import { StepBar, stepTitles } from "../components/step-card";
import "../styles/before-interview.css";
import "../styles/microphone.css";

type StepKey = (typeof stepTitles)[number];
type Status = "idle" | "pending" | "granted" | "denied";

export const InterviewFlow: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [agree, setAgree] = useState(false);
  const [micStatus, setMicStatus] = useState<Status>("idle");
  const [camStatus, setCamStatus] = useState<Status>("idle");
  const [micRequested, setMicRequested] = useState(false);
  const [camRequested, setCamRequested] = useState(false);
  
  const micStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const camVideoRef = useRef<HTMLVideoElement | null>(null);


  const activeKey = stepTitles[activeIndex];
  const completedKeys = useMemo(() => stepTitles.slice(0, activeIndex), [activeIndex]);

  const isFirstStep = activeKey === "Перед Интервью";
  const isLastStep = activeIndex === stepTitles.length - 1;

  const handleNext = () => {
    if (activeIndex < stepTitles.length - 1) {
      setActiveIndex((i) => i + 1);
    }
  };

  const requestMicAccess = async () => {
    try {
      setMicStatus("pending");
      if (!micStreamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
      }
      setMicStatus("granted");
    } catch (e) {
      setMicStatus("denied");
    }
  };

  const stopCamStream = () => {
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current = null;
  };

  const requestCameraAccess = async () => {
    try {
      setCamStatus("pending");
      if (!camStreamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        camStreamRef.current = stream;
      }
      if (camVideoRef.current && camStreamRef.current) {
        camVideoRef.current.srcObject = camStreamRef.current;
        camVideoRef.current.onloadedmetadata = () => {
          camVideoRef.current?.play().catch(() => {});
        };
      }
      setCamStatus("granted");
    } catch (e) {
      setCamStatus("denied");
    }
  };

  // Автозапросы при входе на шаги
  useEffect(() => {
    if (activeKey === "Микрофон" && !micRequested && micStatus === "idle") {
      setMicRequested(true);
      requestMicAccess();
    }
  }, [activeKey, micRequested, micStatus]);

  useEffect(() => {
    if (activeKey === "Камера" && !camRequested && camStatus === "idle") {
      setCamRequested(true);
      requestCameraAccess();
    }
  }, [activeKey, camRequested, camStatus]);

  // если возвращаемся на шаг камеры и поток уже есть — перепривязываем
  useEffect(() => {
    if (activeKey === "Камера" && camStreamRef.current && camVideoRef.current) {
      camVideoRef.current.srcObject = camStreamRef.current;
      camVideoRef.current.play().catch(() => {});
    }
  }, [activeKey]);

  // Останавливаем поток камеры при уходе со шага

  // Очищаем потоки при размонтаже
  useEffect(() => {
    return () => {
      stopCamStream();
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const renderPermission = (
    title: string,
    subtitle: string,
    status: Status,
    kind: "mic" | "cam"|"screen" = "mic"
  ) => (
    <div className="mic-section">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className={`mic-box ${kind === "cam" ? "mic-box--video" : ""}`}>
        {kind === "cam" ? (
          <>
            <video className="cam-video" ref={camVideoRef} autoPlay muted playsInline />
            {status === "pending" && <div className="overlay">Идёт запрос к камере…</div>}
            {status === "denied" && (
              <div className="overlay error">Доступ к камере отклонён. Разрешите доступ и попробуйте снова.</div>
            )}
            {status === "idle" && <div className="overlay">Запрашиваем доступ…</div>}
          </>
        ) : (
          <div className="mic-status">
            {status === "pending" && <div className="spinner" />}
            {status === "granted" && <div className="status-icon">✅</div>}
            {status === "denied" && <div className="status-icon">✖️</div>}
            {status !== "denied" && status !== "granted" && (
              <div className="status-text">Мы проверяем подключение устройства</div>
            )}
            {status === "granted" && <div className="status-text">Доступ предоставлен</div>}
            {status === "denied" && (
              <div className="status-text error">Доступ отклонён. Разрешите доступ в настройках и попробуйте ещё раз.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );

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
        return renderPermission(
          "Разрешите платформе доступ к микрофону",
          "Это необходимо для анализа ваших ответов и речи",
          micStatus,
          "mic"
        );
      case "Камера":
        return renderPermission(
          "Разрешите платформе доступ к камере",
          "Это необходимо, чтобы экзаменатор видел вас во время интервью",
          camStatus,
          "cam"
        );
      case "Начало Интервью":
        return (
          <>
            <h1>Начало интервью</h1>
            <p>Все готово. Нажмите «Начать», когда будете готовы приступить.</p>
          </>
        );
      default:
        return null;
    }
  };

  const isNextDisabled =
    (isFirstStep && !agree) ||
    (activeKey === "Микрофон" && micStatus !== "granted") ||
    (activeKey === "Камера" && camStatus !== "granted");

  const statusOverrides: Partial<Record<StepKey, "active" | "disabled" | "done" | "denied">> = {};
  if (activeIndex > 0) statusOverrides["Перед Интервью"] = "done";
  if (micStatus === "granted") statusOverrides["Микрофон"] = "done";
  if (micStatus === "denied") statusOverrides["Микрофон"] = "denied";
  if (camStatus === "granted") statusOverrides["Камера"] = "done";
  if (camStatus === "denied") statusOverrides["Камера"] = "denied";

  const handlePrimary = () => {
    if (activeKey === "Перед Интервью") {
      if (!isNextDisabled) {
        handleNext();
      }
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
    if (activeKey === "Камера") {
      if (camStatus !== "granted") {
        requestCameraAccess();
        return;
      }
      handleNext();
      return;
    }
    handleNext();
  };

  const primaryLabel = (() => {
    if (activeKey === "Микрофон" && micStatus !== "granted") return "Предоставить доступ к микрофону";
    if (activeKey === "Камера" && camStatus !== "granted") return "Предоставить доступ к камере";
    return isLastStep ? "Начать" : "Продолжить";
  })();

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
            {primaryLabel}
          </button>
        </div>
      </main>
    </div>
  );
};

export default InterviewFlow;
