"use client";

import { useState } from "react";
import { 
  Calendar, Clock, MapPin, User, BookOpen, ChevronRight
} from "lucide-react";

const days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma"];

// Mock Veriler
const mockSchedule = [
  { id: "L1", time: "08:30 - 09:10", subject: "Matematik", teacher: "Ahmet Y.", room: "Derslik 12", type: "core" },
  { id: "L2", time: "09:25 - 10:05", subject: "Matematik", teacher: "Ahmet Y.", room: "Derslik 12", type: "core" },
  { id: "L3", time: "10:20 - 11:00", subject: "Tarih", teacher: "Mustafa K.", room: "Derslik 12", type: "social" },
  { id: "L4", time: "11:15 - 11:55", subject: "Fizik", teacher: "Ayşe D.", room: "Laboratuvar", type: "science" },
  { id: "L5", time: "13:00 - 13:40", subject: "İngilizce", teacher: "John D.", room: "Dil Sınıfı", type: "language" },
  { id: "L6", time: "13:55 - 14:35", subject: "Beden Eğitimi", teacher: "Caner T.", room: "Spor Salonu", type: "sport" },
];

export default function ParentSchedulePage() {
  const [activeDay, setActiveDay] = useState("Pazartesi");

  const getSubjectColor = (type: string) => {
    switch (type) {
      case "core": return "border-l-indigo-500 bg-indigo-500/10 text-indigo-400";
      case "science": return "border-l-cyan-500 bg-cyan-500/10 text-cyan-400";
      case "social": return "border-l-amber-500 bg-amber-500/10 text-amber-400";
      case "language": return "border-l-rose-500 bg-rose-500/10 text-rose-400";
      default: return "border-l-emerald-500 bg-emerald-500/10 text-emerald-400";
    }
  };

  return (
    <div className="flex-1 p-6 md:p-8 min-h-screen overflow-y-auto pt-24 md:pt-8 bg-[#0a0f1c]">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">Ders Programı</h1>
          <p className="text-sm text-slate-400">Öğrencinizin günlük ders akışı ve branş öğretmenleri.</p>
        </div>

        {/* Day Selector (Mobile friendly scroll) */}
        <div className="flex overflow-x-auto pb-2 -mx-6 px-6 md:mx-0 md:px-0 hide-scrollbar gap-2">
          {days.map((day) => (
            <button 
              key={day}
              onClick={() => setActiveDay(day)}
              className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeDay === day 
                ? "bg-cyan-500 text-[#0a0f1c] shadow-[0_0_15px_rgba(34,211,238,0.4)]" 
                : "bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Schedule List */}
        <div className="flex flex-col gap-4 mt-2">
          {mockSchedule.map((lesson) => (
            <div key={lesson.id} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-slate-900/80">
              
              <div className="flex items-center gap-4">
                {/* Time Badge */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-center shrink-0 w-24">
                  <Clock className="w-4 h-4 text-cyan-400 mb-1" />
                  <span className="text-xs font-bold text-white">{lesson.time.split(' - ')[0]}</span>
                  <span className="text-[10px] text-slate-500">{lesson.time.split(' - ')[1]}</span>
                </div>

                {/* Lesson Info */}
                <div className="flex flex-col gap-1">
                  <h3 className={`text-base font-bold pl-2 border-l-2 ${getSubjectColor(lesson.type).split(' ')[0]} ${getSubjectColor(lesson.type).split(' ')[2]}`}>
                    {lesson.subject}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 pl-2.5">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" /> {lesson.teacher}</span>
                    <span className="hidden md:flex items-center gap-1"><MapPin className="w-3 h-3" /> {lesson.room}</span>
                  </div>
                </div>
              </div>

              {/* Mobile details indicator */}
              <div className="hidden md:flex items-center gap-2 text-xs font-medium bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-400">
                Detaylar <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          ))}
          
          <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-xs text-amber-400/90 leading-relaxed">
              Öğrencinizin <strong>Çarşamba</strong> günü gerçekleşecek olan Deneme Sınavı için yanında yumuşak uçlu kurşun kalem bulundurmasını rica ederiz.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
