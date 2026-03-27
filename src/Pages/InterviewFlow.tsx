import React, { useEffect, useMemo, useRef, useState } from "react";
import { StepBar, stepTitles } from "../components/step-card";
import { useMedia } from "../components/context/MediaContext"; // поправь путь если нужно
import { useNavigate } from "react-router-dom";
import "../styles/before-interview.css";
import "../styles/microphone.css";

type StepKey = (typeof stepTitles)[number];
type Status = "idle" | "pending" | "granted" | "denied";

export const InterviewFlow: React.FC = () => {
  const navigate = useNavigate();

  const [activeIndex, setActiveIndex] = useState(0);
  const [agree, setAgree] = useState(false);
  const [micStatus, setMicStatus] = useState<Status>("idle");
  const [camStatus, setCamStatus] = useState<Status>("idle");
  const [screenStatus, setScreenStatus] = useState<Status>("idle");
  const [micRequested, setMicRequested] = useState(false);
  const [camRequested, setCamRequested] = useState(false);
  const [screenRequested, setScreenRequested] = useState(false);

  const { micStream, camStream, screenStream } = useMedia();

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
      if (!micStream.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStream.current = stream;
      }
      setMicStatus("granted");
    } catch {
      setMicStatus("denied");
    }
  };

  const requestCameraAccess = async () => {
    try {
      setCamStatus("pending");
      if (!camStream.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        camStream.current = stream;
      }

      if (camVideoRef.current && camStream.current) {
        camVideoRef.current.srcObject = camStream.current;
        camVideoRef.current.play().catch(() => {});
      }

      setCamStatus("granted");
    } catch {
      setCamStatus("denied");
    }
  };

  const requestScreenShare = async () => {
    try {
      setScreenStatus("pending");

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false,
      });

      screenStream.current = stream;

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
        screenStream.current = null;
      });
    } catch {
      setScreenStatus("denied");
    }
  };

  // авто-запрос микрофона
  useEffect(() => {
    if (activeKey === "Микрофон" && !micRequested && micStatus === "idle") {
      setMicRequested(true);
      requestMicAccess();
    }
  }, [activeKey]);

  // авто-запрос камеры и экрана
  useEffect(() => {
    if (activeKey === "Камера" && !camRequested && camStatus === "idle") {
      setCamRequested(true);
      requestCameraAccess();
    }

    if (activeKey === "Демонстрация экрана" && !screenRequested && screenStatus === "idle") {
      setScreenRequested(true);
      requestScreenShare();
    }
  }, [activeKey]);

  // перепривязка стрима при возврате
  useEffect(() => {
    if (activeKey === "Камера" && camStream.current && camVideoRef.current) {
      camVideoRef.current.srcObject = camStream.current;
      camVideoRef.current.play().catch(() => {});
    }

    if (activeKey === "Демонстрация экрана" && screenStream.current && screenVideoRef.current) {
      screenVideoRef.current.srcObject = screenStream.current;
      screenVideoRef.current.play().catch(() => {});
    }
  }, [activeKey]);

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
            {status === "pending" && <div className="overlay">Мы проверяем, что камера подключена</div>}
            {status === "denied" && <div className="overlay error">Доступ к камере отклонён</div>}
            {status === "idle" && <div className="overlay">Мы проверяем, что камера подключена</div>}
          </>
        ) : kind === "screen" ? (
          <>
            <video className="cam-video" ref={screenVideoRef} autoPlay muted playsInline />
            {status === "pending" && <div className="overlay">Мы проверяем, что экран подключен</div>}
            {status === "denied" && <div className="overlay error">Доступ отклонён</div>}
          </>
        ) : (
          <div className="mic-status">
            {status === "pending" && <div className="spinner" />}
            {status === "granted" && <div>✅</div>}
            {status === "denied" && <div>✖️</div>}
            {status === "pending" || status === "idle" ? (
              <div className="status-text">Мы проверяем, что микрофон подключен</div>
            ) : null}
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
              Перед началом экзамена необходимо подготовить рабочее место. Подготовка не учитывается
              в общем времени собеседования и займёт около 5 минут.
            </p>
            <label className="agree-row">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              Я ознакомился и даю согласие с Пользовательским соглашением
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
          "Это необходимо для анализа ваших движений и эмоций",
          camStatus,
          "cam"
        );

      case "Демонстрация экрана":
        return renderPermission(
          "Разрешите платформе доступ к экрану",
          "Это необходимо для демонстрации экранных заданий",
          screenStatus,
          "screen"
        );

      case "Начало Интервью":
        return (
          <>
            <h1>Готово</h1>
            <p>Нажмите начать</p>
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

  const primaryLabel = (() => {
    switch (activeKey) {
      case "Перед Интервью":
        return "Продолжить";
      case "Микрофон":
        return micStatus === "granted" ? "Далее" : "Предоставить доступ к микрофону";
      case "Камера":
        return camStatus === "granted" ? "Далее" : "Предоставить доступ к камере";
      case "Демонстрация экрана":
        return screenStatus === "granted" ? "Далее" : "Предоставить доступ к экрану";
      case "Начало Интервью":
        return "Начать интервью";
      default:
        return "Далее";
    }
  })();

  const handlePrimary = () => {
    if (activeKey === "Начало Интервью") {
      navigate("/interview");
      return;
    }

    if (activeKey === "Микрофон" && micStatus !== "granted") {
      requestMicAccess();
      return;
    }

    if (activeKey === "Камера" && camStatus !== "granted") {
      requestCameraAccess();
      return;
    }

    if (activeKey === "Демонстрация экрана" && screenStatus !== "granted") {
      requestScreenShare();
      return;
    }

    handleNext();
  };

  return (
    <div className="before-page">
      <StepBar active={activeKey} completed={completedKeys} />

      <main className="before-card">
        {renderContent()}

        <div className="actions-row">
          {activeIndex > 0 && (
            <button
              className="secondary-btn"
              onClick={() => setActiveIndex((i) => i - 1)}
            >
              Назад
            </button>
          )}

          <button className="primary-btn" disabled={isNextDisabled} onClick={handlePrimary}>
            {primaryLabel}
          </button>
        </div>
      </main>
    </div>
  );
};

export default InterviewFlow;
