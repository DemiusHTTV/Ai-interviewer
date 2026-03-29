import React, { useEffect, useRef, useState } from "react";
import { useMedia } from "../components/context/MediaContext";
import Editor from "@monaco-editor/react";
import styles from "../styles/Interview.module.css";

const InterviewPage: React.FC = () => {
  const { camStream } = useMedia();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const [cookieAccepted, setCookieAccepted] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState<number>(0);

  const getCookie = (name: string) => {
    const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? decodeURIComponent(match[2]) : null;
  };

  const setCookie = (name: string, value: string, days = 365) => {
    const expires = new Date();
    expires.setDate(expires.getDate() + days);
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/`;
  };

  useEffect(() => {
    const accepted = getCookie("interview_cookie_consent") === "1";
    const start = getCookie("interview_timer_start");
    if (accepted) setCookieAccepted(true);
    if (start) {
      const ts = Number(start);
      if (!Number.isNaN(ts)) setStartTime(ts);
    }
  }, []);

  useEffect(() => {
    if (videoRef.current && camStream.current) {
      videoRef.current.srcObject = camStream.current;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  // таймер ссессии, сохраняется в куки чтобы не сбрасывался 
  useEffect(() => {
    if (!cookieAccepted) return;
    if (!startTime) {
      const now = Date.now();
      setStartTime(now);
      setCookie("interview_timer_start", String(now));
    }
  }, [cookieAccepted, startTime]);

  useEffect(() => {
    if (!startTime) return;
    const id = setInterval(() => setElapsed(Date.now() - startTime), 1000);
    return () => clearInterval(id);
  }, [startTime]);

  const formattedElapsed = () => {
    const totalSec = Math.floor(elapsed / 1000);
    const m = Math.floor(totalSec / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // скриншот каждые 5 секунд и отправка на сервер 
  useEffect(() => {
    if (!cookieAccepted) return;
    if (!camStream.current) return;
    const canvas = canvasRef.current ?? document.createElement("canvas");
    canvasRef.current = canvas;
    const video = videoRef.current;
    const takeShot = () => {
      if (!video) return;
      const w = video.videoWidth || 640;
      const h = video.videoHeight || 360;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
      fetch("пример апи", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ at: Date.now(), frame: dataUrl }),
      }).catch(() => {});
    };
    takeShot();
    const id = setInterval(takeShot, 5000);
    return () => clearInterval(id);
  }, [cookieAccepted, camStream]);

  // record video chunks to stub
  useEffect(() => {
    if (!cookieAccepted) return;
    if (!camStream.current) return;
    if (recorderRef.current) return;
    try {
      const recorder = new MediaRecorder(camStream.current, { mimeType: "video/webm" });
      recorder.ondataavailable = (e) => {
        if (!e.data || !e.data.size) return;
        const reader = new FileReader();
        reader.onload = () => {
          fetch("пример апи", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ at: Date.now(), chunk: reader.result }),
          }).catch(() => {});
        };
        reader.readAsDataURL(e.data);
      };
      recorder.start(10000);
      recorderRef.current = recorder;
    } catch (err) {
      console.warn("Recorder init failed", err);
    }
    return () => {
      recorderRef.current?.stop();
      recorderRef.current = null;
    };
  }, [cookieAccepted, camStream]);

  // кейлогер для stub
  useEffect(() => {
    if (!cookieAccepted) return;
    const handler = (e: KeyboardEvent) => {
      fetch("пример апи", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ at: Date.now(), key: e.key }),
      }).catch(() => {});
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [cookieAccepted]);

  const acceptCookies = () => {
    setCookieAccepted(true);
    setCookie("interview_cookie_consent", "1");
  };

  return (
    <div className={styles.interviewLayout}>
      <div className={styles.top}>
        {/* 1 — Камера */}
        <div className={styles.videoShell}>
          <video ref={videoRef} autoPlay muted playsInline />
          {cookieAccepted && startTime && (
            <div className={styles.timerBadge}>{formattedElapsed()}</div>
          )}
          <div className={`${styles.videoOverlay} ${styles.controls}`}>
            <button className={`${styles.roundBtn} ${styles.mute}`} aria-label="Микрофон" />
            <button className={`${styles.roundBtn} ${styles.end}`} aria-label="Завершить" />
            <button className={`${styles.roundBtn} ${styles.cam}`} aria-label="Камера" />
          </div>
        </div>

        {/* 2 — Чат */}
        <div className={styles.chatCard}>
          <div className={styles.chatHeader}>
            <button className={styles.pill}>Встреча</button>
          </div>
          <div className={styles.chatBody}>
            <div className={`${styles.msg} ${styles.from}`}>Сообщение интервьюера...</div>
            <div className={`${styles.msg} ${styles.to}`}>Ответ кандидата...</div>
          </div>
          <div className={styles.chatInput}>
            <input placeholder="Введите сообщение..." />
            <button className={`primary-btn ${styles.chatSend}`}>Отправить</button>
          </div>
        </div>
      </div>

      {/* 3 3 — IDE */}
      <div className={styles.ideCard}>
        <div className={styles.ideHeader}>IDE</div>
        <div className={styles.ideBody}>
          <Editor
            height="100%"
            defaultLanguage="javascript"
            defaultValue="// Начните писать код..."
            theme="vs"
            options={{ minimap: { enabled: false } }}
          />
        </div>
      </div>

      {!cookieAccepted && (
        <div className={styles.cookieBar}>
          <div>
            Мы используем cookie для таймера и аналитики сессии (видео/клавиатура). Продолжая,
            согласитесь с использованием cookie.
          </div>
          <button className="primary-btn" onClick={acceptCookies}>
            Принять
          </button>
        </div>
      )}
      <canvas ref={canvasRef} className={styles.hiddenCanvas} aria-hidden />
    </div>
  );
};

export default InterviewPage;
