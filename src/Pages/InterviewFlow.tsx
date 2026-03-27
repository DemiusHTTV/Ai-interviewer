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
  const [screenStatus, setScreenStatus] = useState<Status>("idle");
  const [micRequested, setMicRequested] = useState(false);
  const [camRequested, setCamRequested] = useState(false);
  const [screenRequested, setScreenRequested] = useState(false);

  const micStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const camVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);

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

  const requestScreenShare = async () => {
    try {
      setScreenStatus("pending");
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false });
      screenStreamRef.current = stream;
      if (screenVideoRef.current) {
        screenVideoRef.current.srcObject = stream;
        await screenVideoRef.current.play().catch(() => {});
      }
      setScreenStatus("granted");
      const [track] = stream.getVideoTracks();
      track?.addEventListener("ended", () => {
        setScreenStatus("idle");
        setScreenRequested(false);
        if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
        screenStreamRef.current = null;
      });
    } catch {
      setScreenStatus("denied");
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
    if (activeKey === "Демонстрация экрана" && !screenRequested && screenStatus === "idle") {
      setScreenRequested(true);
      requestScreenShare();
    }
  }, [activeKey, camRequested, camStatus, screenRequested, screenStatus]);

  // При возврате на шаг камеры перепривязываем существующий поток
  useEffect(() => {
    if (activeKey === "Камера" && camStreamRef.current && camVideoRef.current) {
      camVideoRef.current.srcObject = camStreamRef.current;
      camVideoRef.current.play().catch(() => {});
    }
    if (activeKey === "Демонстрация экрана" && screenStreamRef.current && screenVideoRef.current) {
      screenVideoRef.current.srcObject = screenStreamRef.current;
      screenVideoRef.current.play().catch(() => {});
    }
  }, [activeKey]);

  // Очистка потоков при размонтаже
  useEffect(() => {
    return () => {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const renderPermission = (
    title: string,
    subtitle: string,
    status: Status,
    kind: "mic" | "cam" | "screen" = "mic"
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
        ) : kind === "screen" ? (
          <>
            <video className="cam-video" ref={screenVideoRef} autoPlay muted playsInline />
            {status === "pending" && <div className="overlay">Запрашиваем доступ к экрану…</div>}
            {status === "denied" && (
              <div className="overlay error">Доступ к экрану отклонён. Разрешите и попробуйте снова.</div>
            )}
            {status === "idle" && <div className="overlay">Нажмите «Поделиться экраном»</div>}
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
      case "Демонстрация экрана":
        return (
          <>
            {renderPermission(
              "Поделитесь экраном",
              "Выберите окно или весь экран, чтобы экзаменатор видел вашу демонстрацию.",
              screenStatus,
              "screen"
            )}
            <div className="actions-row">
              <button
                className="primary-btn"
                onClick={() => {
                  setScreenRequested(true);
                  requestScreenShare();
                }}
                disabled={screenStatus === "pending"}
              >
                Поделиться экраном
              </button>
            </div>
          </>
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
    (activeKey === "Камера" && camStatus !== "granted") ||
    (activeKey === "Демонстрация экрана" && screenStatus !== "granted");

  const statusOverrides: Partial<Record<StepKey, "active" | "disabled" | "done" | "denied">> = {};
  if (activeIndex > 0) statusOverrides["Перед Интервью"] = "done";
  if (micStatus === "granted") statusOverrides["Микрофон"] = "done";
  if (micStatus === "denied") statusOverrides["Микрофон"] = "denied";
  if (camStatus === "granted") statusOverrides["Камера"] = "done";
  if (camStatus === "denied") statusOverrides["Камера"] = "denied";
  if (screenStatus === "granted") statusOverrides["Демонстрация экрана"] = "done";
  if (screenStatus === "denied") statusOverrides["Демонстрация экрана"] = "denied";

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
    if (activeKey === "Демонстрация экрана") {
      if (screenStatus !== "granted") {
        requestScreenShare();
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
    if (activeKey === "Демонстрация экрана" && screenStatus !== "granted") return "Поделиться экраном";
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
