import React from "react";
import { BellRing, ShieldCheck, Mail, AlertTriangle, CheckSquare, Sparkles } from "lucide-react";
import { Notification, NotificationType } from "../types";

interface NotificationsLogProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => Promise<void>;
  onMarkAllAsRead?: () => Promise<void>;
}

export default function NotificationsLog({ notifications, onMarkAsRead, onMarkAllAsRead }: NotificationsLogProps) {
  
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.SUCCESS: return <ShieldCheck className="text-emerald-600" size={16} />;
      case NotificationType.ALERT: return <AlertTriangle className="text-red-650" size={16} />;
      default: return <BellRing className="text-blue-650" size={16} />;
    }
  };

  const getBgColor = (read: boolean) => {
    return read ? "bg-slate-50 opacity-70 border-slate-200" : "bg-[#FAF9F6] border-amber-500/10";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">System Events Logging Console</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Complete chronological record of quotation approvals, workspace logs, and partial client bills received.</p>
        </div>
        {notifications.some((notif) => !notif.isRead) && (
          <button
            onClick={onMarkAllAsRead}
            className="self-start rounded-lg border border-slate-200 bg-white px-4 py-2 text-[10px] font-black text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <div 
              key={notif.id}
              className={`p-5 border-l-4 flex justify-between items-start gap-4 transition-all ${getBgColor(notif.isRead)} ${
                notif.isRead ? "border-l-slate-300" : "border-l-amber-500"
              }`}
            >
              <div className="flex gap-3.5 items-start">
                <div className="p-2 bg-white rounded-full border border-slate-150 shrink-0 shadow-sm">
                  {getIcon(notif.type)}
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-slate-900">{notif.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{notif.message}</p>
                  <span className="text-[9px] font-bold text-slate-400 block mt-2">
                    {new Date(notif.createdAt).toLocaleTimeString()} • ISO LOG
                  </span>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  onClick={() => onMarkAsRead(notif.id)}
                  className="px-3 py-1 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-[10px] font-black text-slate-700 rounded-lg shrink-0 transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  Dismiss Log
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold">
            Chronological system logging is completely quiet. Enjoy your clean active floor renovations!
          </div>
        )}
      </div>

    </div>
  );
}
