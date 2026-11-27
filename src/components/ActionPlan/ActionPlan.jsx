import {
  Sun, Dumbbell, GraduationCap, DoorOpen, SprayCan, ShieldCheck,
  GlassWater, Wind, Check, Circle, AlertTriangle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getActionPlan, cityAirData, getAqiLevel } from '../../data/demoData';
import './ActionPlan.css';

const iconMap = {
  Sun, Dumbbell, GraduationCap, DoorOpen, SprayCanIcon: SprayCan,
  ShieldCheck, GlassWater, Wind,
};

const priorityConfig = {
  critical: { label: 'Urgent', color: '#E53935', bg: '#FFEBEE' },
  high: { label: 'Important', color: '#FF9800', bg: '#FFF3E0' },
  medium: { label: 'Suggested', color: '#4A9B7F', bg: '#EDF7F2' },
  low: { label: 'Optional', color: '#8A9B92', bg: '#F0F4F2' },
};

export default function ActionPlan() {
  const { currentCity, currentSeverity, completedTasks, toggleTask } = useApp();
  const tasks = getActionPlan('delhi');
  const level = currentSeverity;
  const completedCount = tasks.filter((t) => completedTasks.includes(t.id)).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <section className="action-plan section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Today's Action Plan</h2>
            <p className="section-subtitle">
              Personalized safety checklist based on current air quality
            </p>
          </div>
          <div className="plan-progress">
            <div className="progress-text">
              <span>{completedCount}/{tasks.length} completed</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="action-tasks">
          {tasks.map((task, index) => {
            const Icon = iconMap[task.icon] || AlertTriangle;
            const isCompleted = completedTasks.includes(task.id);
            const priority = priorityConfig[task.priority] || priorityConfig.medium;

            return (
              <div
                key={task.id}
                className={`action-task card ${isCompleted ? 'completed' : ''}`}
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={() => toggleTask(task.id)}
              >
                <button
                  className={`task-checkbox ${isCompleted ? 'checked' : ''}`}
                  aria-label={`Mark "${task.title}" as ${isCompleted ? 'incomplete' : 'complete'}`}
                >
                  {isCompleted ? <Check size={14} strokeWidth={3} /> : <Circle size={14} />}
                </button>

                <div className="task-icon" style={{ color: level.color + 'cc' }}>
                  <Icon size={20} />
                </div>

                <div className="task-content">
                  <div className="task-title-row">
                    <span className="task-title">{task.title}</span>
                    <span
                      className="task-priority-badge"
                      style={{ background: priority.bg, color: priority.color }}
                    >
                      {priority.label}
                    </span>
                  </div>
                  <p className="task-description">{task.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
