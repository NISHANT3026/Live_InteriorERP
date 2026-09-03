import React, { useState } from "react";
import { Plus, Search, CheckSquare, Clock, AlertTriangle, PlayCircle, ClipboardCheck, Layers } from "lucide-react";
import { Task, Project, TaskStatus, TaskPriority } from "../types";

interface TaskListProps {
  tasks: Task[];
  projects: Project[];
  onAddTask: (taskData: any) => Promise<void>;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
}

export default function TaskList({ 
  tasks, 
  projects, 
  onAddTask,
  onUpdateTaskStatus 
}: TaskListProps) {
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().slice(0, 10);
  };
  
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState(getTomorrowDate);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filter tasks by columns dynamically for visual status boards!
  const todoTasks = tasks.filter(t => t.status === TaskStatus.TODO);
  const inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS);
  const reviewTasks = tasks.filter(t => t.status === TaskStatus.REVIEW);
  const doneTasks = tasks.filter(t => t.status === TaskStatus.DONE);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !selectedProjectId || !dueDate) {
      setError("Please input Title, Due Date, and select an active construction project");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onAddTask({
        projectId: selectedProjectId,
        title,
        description,
        priority,
        assignedTo,
        dueDate: new Date(dueDate).toISOString()
      });
      // reset
      setTitle("");
      setDescription("");
      setSelectedProjectId("");
      setPriority(TaskPriority.MEDIUM);
      setAssignedTo("");
      setDueDate(getTomorrowDate());
      setIsOpenAdd(false);
    } catch (err: any) {
      setError(err.message || "Failed to catalog task item");
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityColor = (prio: TaskPriority) => {
    switch (prio) {
      case TaskPriority.HIGH: return "text-red-700 bg-red-100 border-red-200";
      case TaskPriority.MEDIUM: return "text-amber-700 bg-amber-100 border-amber-200";
      default: return "text-blue-700 bg-blue-100 border-blue-205";
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">Supervisor Tasks &amp; Goals Board</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Map daily site accomplishments, timber grade selections, plumbing pipe inspections etc.</p>
        </div>

        <button
          onClick={() => setIsOpenAdd(true)}
          className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0"
        >
          <Plus size={14} />
          <span>New Daily Goal</span>
        </button>
      </div>

      {/* Structured Visual Columns Grid */}
      <div className="grid md:grid-cols-4 gap-4 items-start">
        
        {/* Column 1: TODO */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-slate-400 rounded-full"></span>
              <span>Needs Dispatch</span>
            </span>
            <span className="bg-white border border-slate-200 font-mono text-[9px] font-bold text-slate-500 px-2.5 py-0.5 rounded-full">
              {todoTasks.length}
            </span>
          </div>

          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
            {todoTasks.map(t => (
              <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 hover:border-slate-350 transition-all shadow-sm">
                <div>
                  <span className={`inline-block px-2 py-0.2 rounded text-[7px] font-extrabold uppercase border ${getPriorityColor(t.priority)}`}>
                    {t.priority} PRIORITY
                  </span>
                  <h4 className="font-extrabold text-xs text-slate-900 mt-1.5 leading-snug">{t.title}</h4>
                  {t.description && <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-normal">{t.description}</p>}
                </div>
                
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[9px] font-bold text-slate-500">
                  <span>To: <span className="text-slate-800">{t.assignedTo || "Site crew"}</span></span>
                  <button 
                    onClick={() => onUpdateTaskStatus(t.id, TaskStatus.IN_PROGRESS)}
                    className="flex items-center gap-0.5 text-blue-700 bg-blue-50 hover:bg-blue-100 px-1.5 py-0.5 rounded font-black cursor-pointer"
                  >
                    <span>WORK</span>
                    <PlayCircle size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: IN PROGRESS */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-black text-blue-700 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>
              <span>Active Work</span>
            </span>
            <span className="bg-white border border-slate-200 font-mono text-[9px] font-bold text-slate-500 px-2.5 py-0.5 rounded-full">
              {inProgressTasks.length}
            </span>
          </div>

          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
            {inProgressTasks.map(t => (
              <div key={t.id} className="bg-white border border-blue-200 rounded-xl p-3.5 space-y-3 hover:border-blue-300 transition-all shadow-sm">
                <div>
                  <span className={`inline-block px-2 py-0.2 rounded text-[7px] font-extrabold uppercase border ${getPriorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                  <h4 className="font-extrabold text-xs text-slate-900 mt-1.5 leading-snug">{t.title}</h4>
                  {t.description && <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-normal">{t.description}</p>}
                </div>
                
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[9px] font-bold text-slate-500">
                  <span>To: <span className="text-slate-800">{t.assignedTo || "Site crew"}</span></span>
                  <button 
                    onClick={() => onUpdateTaskStatus(t.id, TaskStatus.REVIEW)}
                    className="flex items-center gap-0.5 text-[#F4B400] bg-yellow-50 hover:bg-yellow-100 px-1.5 py-0.5 rounded font-black cursor-pointer"
                  >
                    <span>REVIEW</span>
                    <Clock size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: REVIEW */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
              <span>Needs Inspection</span>
            </span>
            <span className="bg-white border border-slate-200 font-mono text-[9px] font-bold text-slate-500 px-2.5 py-0.5 rounded-full">
              {reviewTasks.length}
            </span>
          </div>

          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
            {reviewTasks.map(t => (
              <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 hover:border-slate-350 transition-all shadow-sm">
                <div>
                  <span className={`inline-block px-2 py-0.2 rounded text-[7px] font-extrabold uppercase border ${getPriorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                  <h4 className="font-extrabold text-xs text-slate-900 mt-1.5 leading-snug">{t.title}</h4>
                  {t.description && <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-normal">{t.description}</p>}
                </div>
                
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[9px] font-bold text-slate-500">
                  <span>To: <span className="text-slate-800">{t.assignedTo || "Site crew"}</span></span>
                  <button 
                    onClick={() => onUpdateTaskStatus(t.id, TaskStatus.DONE)}
                    className="flex items-center gap-0.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded font-black cursor-pointer"
                  >
                    <span>PASS</span>
                    <ClipboardCheck size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 4: DONE */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
              <span>Passed Goals</span>
            </span>
            <span className="bg-white border border-slate-200 font-mono text-[9px] font-bold text-slate-500 px-2.5 py-0.5 rounded-full">
              {doneTasks.length}
            </span>
          </div>

          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
            {doneTasks.map(t => (
              <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 opacity-75 shadow-sm">
                <span className="inline-block px-2 py-0.2 rounded text-[7px] bg-slate-100 text-slate-500 border border-slate-200 font-bold uppercase">
                  ARCHIVED
                </span>
                <h4 className="font-extrabold text-xs text-slate-500 line-through leading-snug">{t.title}</h4>
                <p className="text-[9px] text-slate-400 font-bold">In-compliance Site inspection passed</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* --- ADD NEW GOAL DIALOG MODAL --- */}
      {isOpenAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm">Assign Site Assignment</h3>
                <p className="text-[10px] text-slate-450 mt-0.5">Assign raw daily works to company site supervisors or labor leads.</p>
              </div>
              <button onClick={() => setIsOpenAdd(false)} className="text-xs border border-slate-200 rounded px-1.5">✕</button>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              {error && (
                <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Parent Architectural Project *
                </label>
                <select
                  required
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer text-slate-800"
                >
                  <option value="">-- Choose target construction --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Goal Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Rough-in plumbing pressure gauge check"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Work Specifications Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details of materials to select or compliance standard regulations."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium text-slate-800 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Assigned Person Name
                  </label>
                  <input
                    type="text"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    placeholder="e.g. Subhash (Supervisor)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Goal Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer"
                  >
                    <option value={TaskPriority.LOW}>LOW</option>
                    <option value={TaskPriority.MEDIUM}>MEDIUM</option>
                    <option value={TaskPriority.HIGH}>HIGH SPECIAL</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Due Date *
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenAdd(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-[#1E3A8A] hover:bg-blue-850 text-white rounded-lg text-xs font-extrabold"
                >
                  {submitting ? "Writing data..." : "Add Goal Profile"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
