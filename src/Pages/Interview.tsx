import React, { useEffect, useRef } from "react";
import { useMedia } from "../components/context/MediaContext";
import Editor from "@monaco-editor/react";
import styles from "../styles/Interview.module.css";

const InterviewPage: React.FC = () => {
  const { camStream } = useMedia();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && camStream.current) {
      videoRef.current.srcObject = camStream.current;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  return (
    <div className={styles.interviewLayout}>
      <div className={styles.top}>
        {/* 1 — Камера */}
        <div className={styles.videoShell}>
          <video ref={videoRef} autoPlay muted playsInline />
          <div className={`${styles.videoOverlay} ${styles.controls}`}>
            <button className={`${styles.roundBtn} ${styles.end}`} aria-label="Завершить" />
     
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
    </div>
  );
};

export default InterviewPage;
