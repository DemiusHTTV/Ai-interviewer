import React, { useState } from "react";

export const BeforeInterview: React.FC =()=>{
    const [agree, setAgree] = useState(false);
    return (
        <div className="before-page">
     
      <main className="before-card">
        <h1>Перед интервью</h1>
        <p>
          Перед началом экзамена необходимо подготовить рабочее место. Подготовка не учитывается
          в общем времени собеседования и займет около 5 минут
        </p>

        <label className="agree-row">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
          />
          <span>
            Я ознакомился и даю согласие с{" "}
            <a href="#" target="_blank" rel="noreferrer">
              Пользовательским соглашением
            </a>
          </span>
        </label>

        <button className="primary-btn" disabled={!agree}>
          Продолжить
        </button>
      </main>
    </div>
    );
};