import React, { createContext, useContext, useRef } from "react";

type MediaContextType = {
  micStream: React.MutableRefObject<MediaStream | null>;
  camStream: React.MutableRefObject<MediaStream | null>;
  screenStream: React.MutableRefObject<MediaStream | null>;
};

const MediaContext = createContext<MediaContextType | null>(null);

export const MediaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const micStream = useRef<MediaStream | null>(null);
  const camStream = useRef<MediaStream | null>(null);
  const screenStream = useRef<MediaStream | null>(null);

  return (
    <MediaContext.Provider value={{ micStream, camStream, screenStream }}>
      {children}
    </MediaContext.Provider>
  );
};

export const useMedia = () => {
  const ctx = useContext(MediaContext);
  if (!ctx) throw new Error("useMedia must be used inside MediaProvider");
  return ctx;
};