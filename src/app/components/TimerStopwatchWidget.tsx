'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer, TimerIcon } from "lucide-react";
import clsx from "clsx";

type Mode = "timer" | "stopwatch";

const TIMER_PRESETS = [15, 25, 45];

export default function TimerStopwatchWidget() {
  const [mode, setMode] = useState<Mode>("timer");
  const [isRunning, setIsRunning] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerRemaining, setTimerRemaining] = useState(timerMinutes * 60 * 1000);
  const [stopwatchElapsed, setStopwatchElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const lastTimestampRef = useRef<number | null>(null);

  const applyTimerMinutes = (minutes: number) => {
    setTimerMinutes(minutes);
    if (!isRunning || mode !== "timer") {
      setTimerRemaining(minutes * 60 * 1000);
    }
  };

  useEffect(() => {
    if (!isRunning) {
      lastTimestampRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = now;
      }
      const delta = now - (lastTimestampRef.current ?? now);
      lastTimestampRef.current = now;

      if (mode === "timer") {
        setTimerRemaining((prev) => {
          const next = Math.max(prev - delta, 0);
          if (next === 0) {
            setIsRunning(false);
            return 0;
          }
          return next;
        });
      } else {
        setStopwatchElapsed((prev) => prev + delta);
      }

      if (isRunning) {
        requestAnimationFrame(tick);
      }
    };

    const frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isRunning, mode]);

  const timerProgress = useMemo(() => {
    if (mode !== "timer") return 0;
    const duration = timerMinutes * 60 * 1000;
    return duration === 0 ? 0 : 100 - (timerRemaining / duration) * 100;
  }, [mode, timerMinutes, timerRemaining]);

  const displayTime = useMemo(() => {
    const time = mode === "timer" ? timerRemaining : stopwatchElapsed;
    const totalMilliseconds = Math.max(time, 0);
    const minutes = Math.floor(totalMilliseconds / 60000);
    const seconds = Math.floor((totalMilliseconds % 60000) / 1000);
    const milliseconds = Math.floor((totalMilliseconds % 1000) / 10);
    return {
      minutes: minutes.toString().padStart(2, "0"),
      seconds: seconds.toString().padStart(2, "0"),
      milliseconds: milliseconds.toString().padStart(2, "0"),
    };
  }, [mode, timerRemaining, stopwatchElapsed]);

  const handleModeToggle = (nextMode: Mode) => {
    if (mode === nextMode) return;
    setIsRunning(false);
    setMode(nextMode);
    if (nextMode === "timer") {
      setTimerRemaining(timerMinutes * 60 * 1000);
    }
  };

  const handleReset = () => {
    if (mode === "timer") {
      setTimerRemaining(timerMinutes * 60 * 1000);
    } else {
      setStopwatchElapsed(0);
      setLaps([]);
    }
    setIsRunning(false);
  };

  const handleAddLap = () => {
    if (mode === "stopwatch" && isRunning) {
      setLaps((current) => [stopwatchElapsed, ...current].slice(0, 5));
    }
  };

  const handlePresetSelect = (minutes: number) => {
    applyTimerMinutes(minutes);
  };

  return (
    <section className="glass-sheen flex flex-col gap-6 rounded-[32px] bg-white p-6 shadow-[var(--shadow-soft)]">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(8,112,255,0.08)] text-[var(--accent)] shadow-[0_8px_16px_rgba(8,112,255,0.18)]">
            <Timer className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Timer & Stopwatch
            </h2>
            <p className="text-xs text-[var(--muted)]">Apple clock inspired</p>
          </div>
        </div>
        <div className="flex rounded-full bg-[rgba(15,23,42,0.04)] p-1">
          <button
            type="button"
            onClick={() => handleModeToggle("timer")}
            className={clsx(
              "rounded-full px-4 py-2 text-xs font-semibold transition-all",
              mode === "timer"
                ? "bg-white text-[var(--accent)] shadow-[0_12px_24px_rgba(8,112,255,0.15)]"
                : "text-[var(--muted)]"
            )}
          >
            Timer
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle("stopwatch")}
            className={clsx(
              "rounded-full px-4 py-2 text-xs font-semibold transition-all",
              mode === "stopwatch"
                ? "bg-white text-[var(--accent)] shadow-[0_12px_24px_rgba(8,112,255,0.15)]"
                : "text-[var(--muted)]"
            )}
          >
            Stopwatch
          </button>
        </div>
      </header>

      <div className="flex items-center gap-6">
        <CircularDisplay
          mode={mode}
          progress={timerProgress}
          isRunning={isRunning}
        />
        <div className="flex flex-col gap-3">
          <div className="flex items-end gap-2 font-mono text-5xl font-semibold text-[var(--foreground)]">
            <span>{displayTime.minutes}</span>
            <span>:</span>
            <span>{displayTime.seconds}</span>
            <span className="text-2xl text-[var(--muted)]">
              .{displayTime.milliseconds}
            </span>
          </div>

          {mode === "timer" ? (
            <div className="flex flex-wrap items-center gap-2">
              {TIMER_PRESETS.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => handlePresetSelect(minutes)}
                  className={clsx(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition-all",
                    timerMinutes === minutes
                      ? "border-transparent bg-[rgba(8,112,255,0.1)] text-[var(--accent)]"
                      : "border-[rgba(15,23,42,0.08)] text-[var(--muted)] hover:text-[var(--accent)]"
                  )}
                >
                  {minutes} min
                </button>
              ))}
              <label className="ml-1 flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs text-[var(--muted)] shadow-inner shadow-[rgba(15,23,42,0.04)]">
                Custom
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={timerMinutes}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isNaN(value)) return;
                    applyTimerMinutes(Math.max(1, Math.min(180, value)));
                  }}
                  className="w-16 rounded-full border-none bg-transparent text-right text-sm font-semibold text-[var(--foreground)] outline-none"
                />
              </label>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddLap}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[var(--accent)] shadow-[0_12px_24px_rgba(8,112,255,0.12)] transition-all hover:-translate-y-[1px]"
              >
                Lap
              </button>
              <span className="text-xs text-[var(--muted)]">
                {laps.length} laps captured
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setIsRunning((value) => !value)}
          className={clsx(
            "glass-sheen flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-all",
            isRunning
              ? "bg-[rgba(255,59,48,0.12)] text-[#ff3b30]"
              : "bg-[var(--accent)] text-white shadow-[0_20px_40px_rgba(8,112,255,0.22)]"
          )}
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Start
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="glass-sheen flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--muted)] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-[1px]"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
        {mode === "stopwatch" && (
          <button
            type="button"
            onClick={handleAddLap}
            className="glass-sheen flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--accent)] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-[1px]"
          >
            <TimerIcon className="h-4 w-4" />
            Lap Split
          </button>
        )}
      </div>

      {mode === "stopwatch" && laps.length > 0 && (
        <ul className="flex flex-col gap-2 rounded-3xl bg-white/80 p-4 text-sm text-[var(--muted)] shadow-inner shadow-[0_1px_0_rgba(15,23,42,0.04)]">
          {laps.map((lap, index) => {
            const minutes = Math.floor(lap / 60000)
              .toString()
              .padStart(2, "0");
            const seconds = Math.floor((lap % 60000) / 1000)
              .toString()
              .padStart(2, "0");
            const milliseconds = Math.floor((lap % 1000) / 10)
              .toString()
              .padStart(2, "0");
            return (
              <li
                key={`lap-${index}`}
                className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 shadow-[0_10px_20px_rgba(15,23,42,0.04)]"
              >
                <span className="text-xs uppercase tracking-[0.24em] text-[rgba(15,23,42,0.45)]">
                  Lap {laps.length - index}
                </span>
                <span className="font-mono text-sm font-semibold text-[var(--foreground)]">
                  {minutes}:{seconds}.{milliseconds}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

type CircularDisplayProps = {
  mode: Mode;
  progress: number;
  isRunning: boolean;
};

function CircularDisplay({ mode, progress, isRunning }: CircularDisplayProps) {
  const radius = 70;
  const stroke = 12;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative">
      <svg
        width={radius * 2}
        height={radius * 2}
        className={clsx(
          "drop-shadow-[0_20px_40px_rgba(15,23,42,0.12)]",
          mode === "stopwatch" &&
            isRunning &&
            "animate-[pulse_2.4s_ease-in-out_infinite]"
        )}
      >
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5ff" />
            <stop offset="100%" stopColor="#0870ff" />
          </linearGradient>
        </defs>
        <circle
          stroke="rgba(8,112,255,0.12)"
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {mode === "timer" ? (
          <circle
            stroke="url(#ringGradient)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={offset}
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-500 ease-out"
          />
        ) : (
          <circle
            stroke="url(#ringGradient)"
            strokeWidth={stroke}
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className={clsx(
              "opacity-60 transition-opacity duration-500",
              isRunning ? "opacity-100" : "opacity-60"
            )}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={isRunning ? circumference * 0.1 : circumference}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="rounded-full bg-white px-4 py-1 text-xs font-semibold uppercase tracking-[0.26em] text-[var(--muted)] shadow-[0_12px_24px_rgba(15,23,42,0.08)]">
          {mode === "timer" ? "Focus" : "Flow"}
        </span>
      </div>
    </div>
  );
}
