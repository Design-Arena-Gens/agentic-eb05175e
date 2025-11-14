'use client';

import { useMemo, useState } from "react";
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Circle,
  GripVertical,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  CheckCircle2,
  Dot,
} from "lucide-react";
import clsx from "clsx";
import TimerStopwatchWidget from "./TimerStopwatchWidget";

type Task = {
  id: string;
  time: string;
  title: string;
  notes: string[];
  progress: number;
  isActive: boolean;
  isComplete: boolean;
};

const initialTasks: Task[] = [
  {
    id: "task-1",
    time: "07:30",
    title: "Mindful Morning Reset",
    notes: ["10 min meditation", "Matcha ritual", "Set daily intention"],
    progress: 80,
    isActive: false,
    isComplete: true,
  },
  {
    id: "task-2",
    time: "09:00",
    title: "Product Deep Work",
    notes: ["Write dashboard spec", "Share milestone update"],
    progress: 55,
    isActive: true,
    isComplete: false,
  },
  {
    id: "task-3",
    time: "11:30",
    title: "Premium UI Reviews",
    notes: [
      "Audit dashboard spacing",
      "Pixel tune component states",
      "Capture follow-ups",
    ],
    progress: 30,
    isActive: false,
    isComplete: false,
  },
  {
    id: "task-4",
    time: "15:00",
    title: "Team Sync + Decisions",
    notes: ["Project health scan", "Assign next sprints", "Document actions"],
    progress: 10,
    isActive: false,
    isComplete: false,
  },
  {
    id: "task-5",
    time: "19:00",
    title: "Evening Closure",
    notes: ["Journal three wins", "Reset workspace", "Plan tomorrow"],
    progress: 0,
    isActive: false,
    isComplete: false,
  },
];

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

type SortableCardProps = {
  task: Task;
  isSelected: boolean;
  editMode: boolean;
  onSelect: (id: string) => void;
  onToggleActive: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onProgressChange: (id: string, progress: number) => void;
  onTaskUpdate: (id: string, updates: Partial<Task>) => void;
};

function SortableTaskCard({
  task,
  isSelected,
  editMode,
  onSelect,
  onToggleActive,
  onToggleComplete,
  onProgressChange,
  onTaskUpdate,
}: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleNotesChange = (value: string) => {
    const lines = value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    onTaskUpdate(task.id, { notes: lines.length ? lines : [""] });
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      onClick={() => onSelect(task.id)}
      className={clsx(
        "relative flex flex-col gap-4 rounded-3xl border border-[rgba(15,23,42,0.04)] bg-[var(--card)] p-6 shadow-[var(--shadow-card)] transition-all",
        "before:absolute before:left-[-20px] before:top-1/2 before:h-[12px] before:w-[12px] before:-translate-y-1/2 before:rounded-full before:bg-white before:shadow-[0_0_0_4px_rgba(8,112,255,0.12)]",
        isSelected && "ring-2 ring-[rgba(8,112,255,0.18)]",
        isDragging && "scale-[0.99] opacity-90 shadow-[0_32px_48px_rgba(8,112,255,0.08)]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Drag to reorder"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[var(--muted)] shadow-[0_8px_16px_rgba(15,23,42,0.04)] transition-colors hover:text-[var(--accent)]"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div className="flex flex-col">
            {editMode ? (
              <input
                className="w-24 border-none bg-transparent text-sm font-semibold tracking-[0.08em] text-[var(--muted)] outline-none"
                value={task.time}
                onChange={(event) =>
                  onTaskUpdate(task.id, { time: event.target.value })
                }
              />
            ) : (
              <span className="text-sm font-semibold tracking-[0.08em] text-[var(--muted)]">
                {task.time}
              </span>
            )}
            {editMode ? (
              <input
                className="mt-2 rounded-2xl bg-white/80 px-3 py-2 text-lg font-semibold text-[var(--foreground)] shadow-inner shadow-[rgba(15,23,42,0.04)] outline-none"
                value={task.title}
                onChange={(event) =>
                  onTaskUpdate(task.id, { title: event.target.value })
                }
              />
            ) : (
              <h3 className="mt-2 text-xl font-semibold text-[var(--foreground)]">
                {task.title}
              </h3>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleComplete(task.id);
          }}
          className={clsx(
            "flex h-10 items-center gap-2 rounded-full border px-4 transition-colors",
            task.isComplete
              ? "border-transparent bg-[rgba(8,112,255,0.1)] text-[var(--accent)]"
              : "border-[rgba(15,23,42,0.06)] text-[var(--muted)] hover:border-[rgba(8,112,255,0.3)] hover:text-[var(--accent)]"
          )}
        >
          {task.isComplete ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Circle className="h-4 w-4" />
          )}
          <span className="text-sm font-medium">
            {task.isComplete ? "Completed" : "Mark done"}
          </span>
        </button>
      </div>

      <div className="rounded-3xl bg-white/60 p-4 shadow-inner shadow-[0_1px_0_rgba(15,23,42,0.04)]">
        {editMode ? (
          <textarea
            value={task.notes.join("\n")}
            onChange={(event) => handleNotesChange(event.target.value)}
            className="h-24 w-full resize-none rounded-2xl border border-transparent bg-white/70 px-4 py-3 text-sm text-[var(--muted)] shadow-inner shadow-[rgba(15,23,42,0.04)] outline-none focus:border-[rgba(8,112,255,0.26)] focus:text-[var(--foreground)]"
          />
        ) : (
          <ul className="space-y-2">
            {task.notes.map((note, index) => (
              <li
                key={`${task.id}-note-${index}`}
                className="flex items-center gap-2 text-sm text-[var(--muted)]"
              >
                <Dot className="h-4 w-4 text-[var(--accent)]" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleActive(task.id);
            }}
            className={clsx(
              "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-[0_12px_24px_rgba(15,23,42,0.08)] transition-colors",
              task.isActive
                ? "bg-[var(--accent)] text-white hover:bg-[#055bcc]"
                : "bg-white text-[var(--accent)] hover:bg-[rgba(8,112,255,0.08)]"
            )}
          >
            {task.isActive ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            <span>{task.isActive ? "Pause" : "Start"}</span>
          </button>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-72">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--muted)]">
            <span>Progress</span>
            <span>{task.progress}%</span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-[rgba(15,23,42,0.06)]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[rgba(8,112,255,0.9)] via-[rgba(8,112,255,0.7)] to-[rgba(8,112,255,0.6)] transition-all"
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={task.progress}
            onChange={(event) =>
              onProgressChange(task.id, Number(event.target.value))
            }
            className="accent-[var(--accent)]"
          />
        </div>
      </div>
    </article>
  );
}

export default function DailyDashboard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string>(initialTasks[1].id);
  const [editMode, setEditMode] = useState(false);
  const [streak, setStreak] = useState(32);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const completionScore = useMemo(() => {
    const completed = tasks.filter((task) => task.isComplete).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks]);

  const flowProgress = useMemo(() => {
    const total = tasks.reduce((sum, task) => sum + task.progress, 0);
    return Math.round(total / tasks.length);
  }, [tasks]);

  const activeTask = tasks.find((task) => task.id === selectedTaskId) ?? tasks[0];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setTasks((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      return arrayMove(items, oldIndex, newIndex);
    });
  };

  const handleToggleActive = (id: string) => {
    setTasks((items) =>
      items.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item
      )
    );
  };

  const handleToggleComplete = (id: string) => {
    setTasks((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              isComplete: !item.isComplete,
              progress: item.isComplete ? item.progress : 100,
            }
          : item
      )
    );
  };

  const handleProgressChange = (id: string, progress: number) => {
    setTasks((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, progress, isComplete: progress === 100 }
          : item
      )
    );
  };

  const handleTaskUpdate = (id: string, updates: Partial<Task>) => {
    setTasks((items) =>
      items.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleAddTask = () => {
    const lastTime = tasks[tasks.length - 1]?.time ?? "20:00";
    const [hourStr, minuteStr] = lastTime.split(":");
    const newHour = Math.min(Number(hourStr) + 1, 23);
    const newTask: Task = {
      id: `task-${Date.now()}`,
      time: `${newHour.toString().padStart(2, "0")}:${minuteStr}`,
      title: "Untitled focus slot",
      notes: ["Tap to add notes"],
      progress: 0,
      isActive: false,
      isComplete: false,
    };
    setTasks((items) => [...items, newTask]);
    setSelectedTaskId(newTask.id);
    setEditMode(true);
  };

  const handleDeleteTask = () => {
    if (!selectedTaskId) return;
    const currentIndex = tasks.findIndex((task) => task.id === selectedTaskId);
    const updated = tasks.filter((item) => item.id !== selectedTaskId);
    setTasks(updated);
    if (updated.length === 0) {
      setSelectedTaskId("");
      return;
    }
    const fallbackIndex = Math.min(
      Math.max(currentIndex - 1, 0),
      updated.length - 1
    );
    setSelectedTaskId(updated[fallbackIndex]?.id ?? updated[0].id);
  };

  const today = useMemo(() => formatDate(new Date()), []);

  return (
    <div className="relative z-0 min-h-screen bg-[var(--background)] px-4 pb-20 pt-16 sm:px-8 lg:px-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium uppercase tracking-[0.32em] text-[var(--muted)]">
                Today
              </span>
              <h1 className="text-4xl font-semibold text-[var(--foreground)]">
                {today}
              </h1>
            </div>
            <div className="flex items-center gap-6">
              <ProgressRing label="Daily Progress" value={flowProgress} />
              <StreakCounter
                streak={streak}
                onIncrement={() => setStreak((value) => value + 1)}
              />
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleAddTask}
              className="glass-sheen flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-[1px]"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
            <button
              type="button"
              onClick={() => setEditMode((value) => !value)}
              className={clsx(
                "glass-sheen flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all hover:-translate-y-[1px]",
                editMode
                  ? "bg-[rgba(8,112,255,0.08)] text-[var(--accent)] shadow-[0_16px_32px_rgba(8,112,255,0.12)]"
                  : "bg-white text-[var(--foreground)] shadow-[var(--shadow-soft)]"
              )}
            >
              <Pencil className="h-4 w-4" />
              {editMode ? "Editing" : "Edit Task"}
            </button>
            <button
              type="button"
              onClick={handleDeleteTask}
              className="glass-sheen flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#ff3b30] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-[1px]"
            >
              <Trash2 className="h-4 w-4" />
              Delete Task
            </button>
            <span className="ml-auto flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--muted)] shadow-[var(--shadow-soft)]">
              <GripVertical className="h-4 w-4 text-[var(--accent)]" />
              Drag to reorder
            </span>
          </nav>
        </header>

        <section className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="relative">
            <div className="absolute left-[29px] top-0 h-full w-[2px] bg-gradient-to-b from-[rgba(8,112,255,0.2)] via-[rgba(8,112,255,0.08)] to-transparent" />
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <SortableContext
                items={tasks.map((task) => task.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-6">
                  {tasks.map((task) => (
                    <SortableTaskCard
                      key={task.id}
                      task={task}
                      isSelected={task.id === selectedTaskId}
                      editMode={editMode}
                      onSelect={setSelectedTaskId}
                      onToggleActive={handleToggleActive}
                      onToggleComplete={handleToggleComplete}
                      onProgressChange={handleProgressChange}
                      onTaskUpdate={handleTaskUpdate}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="flex flex-col gap-6 rounded-[32px] bg-white p-6 shadow-[var(--shadow-soft)]">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                Focus Highlights
              </h2>
              <div className="space-y-5">
                <InsightRow
                  title="Completion"
                  value={`${completionScore}%`}
                  hint="Cards marked complete"
                />
                <InsightRow
                  title="Active block"
                  value={activeTask?.title ?? "–"}
                  hint={activeTask ? `Started at ${activeTask.time}` : "None"}
                  accent
                />
                <InsightRow
                  title="Momentum score"
                  value={`${flowProgress}%`}
                  hint="Average progress today"
                />
              </div>
            </div>

            <TimerStopwatchWidget />
          </aside>
        </section>
      </div>
    </div>
  );
}

type ProgressRingProps = {
  label: string;
  value: number;
};

function ProgressRing({ label, value }: ProgressRingProps) {
  const radius = 44;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] text-[rgba(8,112,255,0.12)]"
      >
        <circle
          stroke="currentColor"
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="url(#progressGradient)"
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f9bff" />
            <stop offset="100%" stopColor="#0870ff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-xl font-semibold text-[var(--foreground)]">
          {value}%
        </span>
        <span className="text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">
          {label}
        </span>
      </div>
    </div>
  );
}

type StreakCounterProps = {
  streak: number;
  onIncrement: () => void;
};

function StreakCounter({ streak, onIncrement }: StreakCounterProps) {
  return (
    <button
      type="button"
      onClick={onIncrement}
      className="glass-sheen flex flex-col items-start gap-1 rounded-[28px] bg-white px-6 py-4 text-left shadow-[var(--shadow-soft)] transition-all hover:-translate-y-[1px]"
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[var(--muted)]">
        Streak
      </span>
      <span className="text-2xl font-semibold text-[var(--foreground)]">
        {streak} days
      </span>
      <span className="text-xs text-[var(--muted)]">Tap to celebrate the win</span>
    </button>
  );
}

type InsightRowProps = {
  title: string;
  value: string;
  hint: string;
  accent?: boolean;
};

function InsightRow({ title, value, hint, accent }: InsightRowProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-col">
        <span className="text-sm font-medium text-[var(--muted)]">{title}</span>
        <span className="text-xs text-[rgba(15,23,42,0.45)]">{hint}</span>
      </div>
      <span
        className={clsx(
          "text-lg font-semibold",
          accent ? "text-[var(--accent)]" : "text-[var(--foreground)]"
        )}
      >
        {value}
      </span>
    </div>
  );
}
