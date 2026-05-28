"use client";

import { Trophy, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

interface LeaderboardProps {
  leaderboard: any[];
}

export function Leaderboard({ leaderboard }: LeaderboardProps) {
  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2 text-white">
          <Trophy className="w-5 h-5 text-amber-400" /> Haftanın Liderleri
        </h3>
        <Link href="/leagues" className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center">
          TÜMÜ <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
      
      <CardContent>
        <div className="space-y-3">
          {leaderboard.map((user: any) => (
            <div key={user.rank} className={`flex items-center justify-between p-3 rounded-2xl ${user.isMe ? 'bg-cyan-500/20 border border-cyan-500/30' : 'bg-slate-900/50 border border-white/5'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black ${user.rank === 1 ? 'bg-amber-500 text-amber-950 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : user.rank === 2 ? 'bg-slate-300 text-slate-800' : user.rank === 3 ? 'bg-amber-700 text-amber-100' : 'bg-slate-800 text-slate-400'}`}>
                  {user.rank}
                </div>
                <span className={`font-bold ${user.isMe ? 'text-cyan-400' : 'text-slate-200'}`}>{user.name}</span>
              </div>
              <span className="font-black text-sm text-slate-300">{user.xp.toLocaleString('tr-TR')} XP</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
