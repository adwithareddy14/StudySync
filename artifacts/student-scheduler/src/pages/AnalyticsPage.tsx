import { useMemo } from "react";
import type { UserProfile } from "@/lib/data";
import { loadTasks, getUserStats } from "@/lib/storage";

interface Props { profile: UserProfile; }

export default function AnalyticsPage({ profile }: Props) {
  const { tasks, stats, weekData, topCat, completionRate, dailyAvg, areasForImprovement } = useMemo(() => {
    const tasks = loadTasks(profile.id);
    const stats = getUserStats(profile.id);
    const done = tasks.filter(t=>t.completed);
    const total = tasks.length;
    const completionRate = total>0 ? Math.round(done.length/total*100) : 0;

    // Week data — last 7 days
    const weekData: {day:string; count:number}[] = [];
    for(let i=6;i>=0;i--) {
      const d = new Date(Date.now()-i*86400000);
      const dk = d.toISOString().slice(0,10);
      const count = done.filter(t=>t.completedAt?.startsWith(dk)).length;
      weekData.push({ day:d.toLocaleDateString("en-US",{weekday:"short"}), count });
    }
    const maxCount = Math.max(...weekData.map(w=>w.count), 1);

    // Top category
    const catCount: Record<string,number> = {};
    done.forEach(t=>{ catCount[t.category]=(catCount[t.category]||0)+1; });
    const topCat = Object.entries(catCount).sort((a,b)=>b[1]-a[1])[0]?.[0] ?? "Study";

    // Daily average — over the last 30 days
    const days30 = 30;
    const activeDays = Math.max(1, new Set(done.map(t=>t.completedAt?.slice(0,10)).filter(Boolean)).size);
    const dailyAvg = Math.round((done.length/days30)*10)/10;

    // Areas for improvement — categories with no completions
    const allCats = ["Study","Exercise","Work","Personal","Health"];
    const areasForImprovement = allCats.filter(c=>!catCount[c]||catCount[c]===0);

    return { tasks, stats, weekData, maxCount, topCat, completionRate, dailyAvg, areasForImprovement };
  }, [profile.id]);

  const statCards = [
    { label:"Completion Rate", value:`${completionRate}%`, sub:"All time average", icon:<ArrowUpIcon className="text-primary" /> },
    { label:"Tasks Done",      value:loadTasks(profile.id).filter(t=>t.completed).length, sub:`Out of ${loadTasks(profile.id).length} total`, icon:<CheckIcon className="text-primary" /> },
    { label:"Daily Average",   value:dailyAvg.toFixed(1), sub:"Tasks completed per day", icon:<TrendIcon className="text-primary" /> },
    { label:"Top Category",    value:topCat, sub:"Most productive area", icon:<StarIcon className="text-primary" /> },
  ];

  const weekTasks = loadTasks(profile.id);
  const weekDone = weekTasks.filter(t=>t.completed);
  const weekData2 = (() => {
    const arr: {day:string;count:number}[] = [];
    for(let i=6;i>=0;i--) {
      const d=new Date(Date.now()-i*86400000);
      const dk=d.toISOString().slice(0,10);
      arr.push({ day:d.toLocaleDateString("en-US",{weekday:"short"}), count:weekDone.filter(t=>t.completedAt?.startsWith(dk)).length });
    }
    return arr;
  })();
  const maxBar = Math.max(...weekData2.map(w=>w.count),1);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm">Monitor your performance and identify areas for improvement.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map((s,i)=>(
          <div key={i} className="bg-card border border-card-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-muted-foreground">{s.label}</span>
              {s.icon}
            </div>
            <p className="text-2xl font-display font-extrabold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly performance */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <h2 className="font-display font-bold text-sm text-foreground mb-0.5">Weekly Performance</h2>
          <p className="text-xs text-muted-foreground mb-5">Task completion over the last 7 days</p>
          <div className="flex items-end gap-2 h-40">
            {weekData2.map((w,i)=>(
              <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                <div className="flex-1 w-full flex items-end">
                  <div className="w-full bg-primary/80 rounded-t transition-all duration-700" style={{height:`${(w.count/maxBar)*100}%`,minHeight:w.count>0?"12px":"2px",opacity:w.count>0?1:0.2}} />
                </div>
                <span className="text-xs text-muted-foreground">{w.day}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>0</span><span>{maxBar}</span>
          </div>
        </div>

        {/* Areas for improvement */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-0.5">
            <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            <h2 className="font-display font-bold text-sm text-foreground">Areas for Improvement</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-5">Based on skipped tasks and completion rates</p>
          {areasForImprovement.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <svg className="w-10 h-10 text-green-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <p className="text-sm text-muted-foreground">No weak areas detected yet. Keep up the consistent work!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {areasForImprovement.map(area=>(
                <div key={area} className="flex items-center gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                  <svg className="w-4 h-4 text-amber-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{area}</p>
                    <p className="text-xs text-muted-foreground">No tasks completed in this category</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* XP breakdown */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <h2 className="font-display font-bold text-sm text-foreground mb-4">XP Breakdown</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label:"From Tasks",   xp:weekDone.length*10,    color:"bg-primary" },
            { label:"From Puzzles", xp:getUserStats(profile.id).xp - weekDone.length*10, color:"bg-violet-500" },
            { label:"Total XP",     xp:getUserStats(profile.id).xp, color:"bg-indigo-500" },
          ].map(x=>(
            <div key={x.label} className="text-center">
              <div className={`text-2xl font-display font-extrabold text-foreground`}>{Math.max(0,x.xp)}</div>
              <div className="text-xs text-muted-foreground mt-1">{x.label}</div>
              <div className={`h-1 ${x.color} rounded-full mt-2 mx-auto w-12`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ArrowUpIcon({className=""}:{className?:string}) {
  return <svg className={`w-5 h-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7m0 0H7m10 0v10"/></svg>;
}
function CheckIcon({className=""}:{className?:string}) {
  return <svg className={`w-5 h-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
}
function TrendIcon({className=""}:{className?:string}) {
  return <svg className={`w-5 h-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>;
}
function StarIcon({className=""}:{className?:string}) {
  return <svg className={`w-5 h-5 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="3"/><path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>;
}
