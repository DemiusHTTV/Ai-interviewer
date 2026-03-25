import React from "react"
import infoActive from "./assets/info_active.svg";
import infoDisabled from "./assets/info_disabled.svg";
import micActive from "./assets/mic_active.svg";
import micDisabled from "./assets/mic_disabled.svg";
import cameraActive from "./assets/camera_active.svg";
import cameraDisabled from "./assets/camera_disabled.svg";
import userActive from "./assets/user_active.svg";
import userDisabled from "./assets/user_disabled.svg";
import doneIcon from "./assets/done.svg";
import "../styles/step-card.css";

interface StepCard {
  title: Title;
  status: StatusTitleSvg;
}
const title = ['Перед Интервью','Микрофон','Камера', 'Начало Интервью'] as const;
type Title = typeof title[number];
type StatusTitleSvg = 'active'|'disabled'|'done'

const iconsForTitle={
  'Перед Интервью': {
    active: infoActive,
    disabled: infoDisabled,
    done: doneIcon
  },
  'Микрофон': {
    active: micActive,
    disabled: micDisabled,
    done: doneIcon
  },
  'Камера': {
    active: cameraActive,
    disabled: cameraDisabled,
    done: doneIcon
  },
  'Начало Интервью': {
    active: userActive,
    disabled: userDisabled,
    done: doneIcon
  }
} satisfies Record<Title,{ active: string; disabled: string; done:string }>

type StepCardProps = {
  title: Title;
  status: StatusTitleSvg;
  onClick?: () => void;
};

export const StepCard: React.FC<StepCardProps> = ({ title, status, onClick }) => (
  <button className={`step ${status}`} onClick={onClick} disabled={!onClick}>
    <img src={iconsForTitle[title][status]} alt="" className="icon" />
    <span className="label">{title}</span>
    {status === "active" && <span className="underline" />}
  </button>
);

type StepBarProps = {
  active: Title;
  completed?: Title[];
  onStepClick?: (t: Title) => void;
};

export const StepBar: React.FC<StepBarProps> = ({ active, completed = [], onStepClick }) => (
  <nav className="stepbar">
    {title.map((t) => {
      const status: StatusTitleSvg = completed.includes(t) && t !== active ? 'done' : t === active ? 'active' : 'disabled';
      return <StepCard key={t} title={t} status={status} onClick={() => onStepClick?.(t)} />;
    })}
  </nav>
);

export { title as stepTitles };
