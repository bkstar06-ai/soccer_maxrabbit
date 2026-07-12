import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Zap, 
  Cpu, 
  BarChart3, 
  Trophy, 
  Calendar, 
  Flame, 
  User, 
  Award,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  Sparkles,
  Info,
  Shield,
  Crown
} from "lucide-react";
import SkillLibrary from "./components/SkillLibrary";
import HomecourtCam from "./components/HomecourtCam";
import AICoach from "./components/AICoach";
import { TrainingSession, AnalysisReport } from "./types";
import { SKILLS_DATA } from "./data";

export default function App() {
  const [activeTab, setActiveTab] = useState<"library" | "webcam" | "upload" | "stats" | "levels">("library");
  const [selectedSkillId, setSelectedSkillId] = useState<string>("ball-taps");
  const [trainingHistory, setTrainingHistory] = useState<TrainingSession[]>([]);
  const [streakDays, setStreakDays] = useState<number>(5);
  const [showSavedNotification, setShowSavedNotification] = useState<boolean>(false);
  const [latestReport, setLatestReport] = useState<AnalysisReport | null>(null);
  const [simulatedTouches, setSimulatedTouches] = useState<number>(30);
  const [simulatedScore, setSimulatedScore] = useState<number>(85);

  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(() => {
    return localStorage.getItem("student_active_assignment_id") || null;
  });

  const [completedAssignmentIds, setCompletedAssignmentIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("student_completed_assignment_ids");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("student_completed_assignment_ids", JSON.stringify(completedAssignmentIds));
  }, [completedAssignmentIds]);

  const handleSelectAssignment = (assignmentId: string | null) => {
    setActiveAssignmentId(assignmentId);
    if (assignmentId) {
      localStorage.setItem("student_active_assignment_id", assignmentId);
      setSelectedSkillId(assignmentId);
    } else {
      localStorage.removeItem("student_active_assignment_id");
    }
  };

  // Load and pre-populate historical records from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("soccer_training_history");
    if (stored) {
      setTrainingHistory(JSON.parse(stored));
    } else {
      // High-quality initial mock sessions for a populated, premium look on first load
      const initialHistory: TrainingSession[] = [
        {
          id: "sess_1",
          skillId: "ball-taps",
          skillName: "제자리 볼탭",
          date: "2026-07-09",
          score: 85,
          repetitionCount: 48,
          duration: 30,
          tempoHz: 1.6
        },
        {
          id: "sess_2",
          skillId: "side-to-side",
          skillName: "인사이드 투 인사이드",
          date: "2026-07-10",
          score: 90,
          repetitionCount: 56,
          duration: 30,
          tempoHz: 1.9
        }
      ];
      setTrainingHistory(initialHistory);
      localStorage.setItem("soccer_training_history", JSON.stringify(initialHistory));
    }
  }, []);

  // Helper: Save new session run
  const saveSession = (session: {
    skillId: string;
    score: number;
    reps: number;
    tempo: number;
    duration: number;
    report?: AnalysisReport;
  }) => {
    const skillNames: Record<string, string> = {
      "ball-taps": "제자리 볼탭",
      "side-to-side": "인사이드 투 인사이드",
      "outside-touch": "아웃사이드-인사이드 컷 (반대로도 가능)",
      "dribble": "지그재그 콘 드리블",
      "figure-eight": "8자 드리블"
    };

    const newSess: TrainingSession = {
      id: `sess_${Date.now()}`,
      skillId: session.skillId,
      skillName: skillNames[session.skillId] || "복합 자유 개인기",
      date: new Date().toISOString().split("T")[0],
      score: Math.max(40, Math.min(100, Math.round(session.score / 5) * 5)),
      repetitionCount: session.reps,
      duration: session.duration,
      tempoHz: session.tempo
    };

    const updated = [newSess, ...trainingHistory];
    setTrainingHistory(updated);
    localStorage.setItem("soccer_training_history", JSON.stringify(updated));
    
    // Increment streak on a new training day
    setStreakDays(prev => prev + 1);

    // If this practice was the student's active assignment, complete it automatically!
    if (session.skillId === activeAssignmentId) {
      if (!completedAssignmentIds.includes(session.skillId)) {
        setCompletedAssignmentIds(prev => [...prev, session.skillId]);
      }
    }

    if (session.report) {
      setLatestReport(session.report);
    }
    
    // Redirect to stats / results page
    setActiveTab("stats");
    setShowSavedNotification(true);
    setTimeout(() => setShowSavedNotification(false), 5000);
  };

  // Triggered when user selects "Start Practice" inside the library
  const handleStartPractice = (skillId: string, mode: "webcam" | "upload") => {
    setSelectedSkillId(skillId);
    setActiveTab(mode);
  };

  // Helper: Calculate aggregates
  const totalTops = trainingHistory.reduce((sum, s) => sum + s.repetitionCount, 0);
  const avgScoreRaw = trainingHistory.length 
    ? trainingHistory.reduce((sum, s) => sum + s.score, 0) / trainingHistory.length 
    : 0;
  const avgScore = avgScoreRaw > 0 ? Math.max(40, Math.min(100, Math.round(avgScoreRaw / 5) * 5)) : 0;

  // Dynamic Level & XP calculations based on user's training
  const totalXp = trainingHistory.length > 0
    ? 2905 + trainingHistory.reduce((sum, s) => sum + (s.repetitionCount * 10) + (s.score * 5), 0)
    : 0;

  const getLevelInfo = (xp: number) => {
    const thresholds = [
      { level: 1, minXp: 0, maxXp: 200, className: "비기너 클래스 I" },
      { level: 2, minXp: 200, maxXp: 400, className: "비기너 클래스 II" },
      { level: 3, minXp: 400, maxXp: 700, className: "비기너 클래스 III" },
      { level: 4, minXp: 700, maxXp: 1000, className: "비기너 클래스 IV" },
      { level: 5, minXp: 1000, maxXp: 1400, className: "루키 클래스 I" },
      { level: 6, minXp: 1400, maxXp: 1800, className: "루키 클래스 II" },
      { level: 7, minXp: 1800, maxXp: 2200, className: "루키 클래스 III" },
      { level: 8, minXp: 2200, maxXp: 2600, className: "루키 클래스 IV" },
      { level: 9, minXp: 2600, maxXp: 3100, className: "아마추어 클래스 I" },
      { level: 10, minXp: 3100, maxXp: 3600, className: "아마추어 클래스 II" },
      { level: 11, minXp: 3600, maxXp: 4100, className: "아마추어 클래스 III" },
      { level: 12, minXp: 4100, maxXp: 6000, className: "아마추어 클래스 IV" },
      { level: 13, minXp: 6000, maxXp: 8000, className: "세미프로 클래스 I" },
      { level: 14, minXp: 8000, maxXp: 10000, className: "세미프로 클래스 II" },
      { level: 15, minXp: 10000, maxXp: 12500, className: "세미프로 클래스 III" },
      { level: 16, minXp: 12500, maxXp: 15000, className: "세미프로 클래스 IV" },
      { level: 17, minXp: 15000, maxXp: 18000, className: "프로 클래스 I" },
      { level: 18, minXp: 18000, maxXp: 21000, className: "프로 클래스 II" },
      { level: 19, minXp: 21000, maxXp: 25000, className: "프로 클래스 III" },
      { level: 20, minXp: 25000, maxXp: 30000, className: "프로 클래스 IV" },
    ];

    if (xp >= 30000) {
      const overflowXp = xp - 30000;
      const additionalLevels = Math.floor(overflowXp / 5000);
      const level = 20 + additionalLevels;
      const minXp = 30000 + additionalLevels * 5000;
      const maxXp = minXp + 5000;
      return {
        level,
        className: "월드클래스 마스터",
        minXp,
        maxXp,
        progress: Math.min(100, ((xp - minXp) / 5000) * 100),
      };
    }

    const current = thresholds.find(t => xp >= t.minXp && xp < t.maxXp) || thresholds[0];
    const range = current.maxXp - current.minXp;
    const progress = Math.min(100, ((xp - current.minXp) / range) * 100);

    return {
      level: current.level,
      className: current.className,
      minXp: current.minXp,
      maxXp: current.maxXp,
      progress,
    };
  };

  const levelInfo = getLevelInfo(totalXp);

  // Real-time mobile clock
  const [timeStr, setTimeStr] = useState<string>("21:37");
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, "0");
      const mins = now.getMinutes().toString().padStart(2, "0");
      setTimeStr(`${hrs}:${mins}`);
    };
    updateClock();
    const clockInterval = setInterval(updateClock, 10000);
    return () => clearInterval(clockInterval);
  }, []);

  const handleClearHistory = () => {
    if (window.confirm("정말로 모든 트레이닝 내역을 초기화하시겠습니까?")) {
      setTrainingHistory([]);
      setStreakDays(0);
      setLatestReport(null);
      localStorage.removeItem("soccer_training_history");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-zinc-950">
      
      {/* Mobile Frame Header Container */}
      <div className="max-w-6xl w-full mx-auto px-4 pt-4 shrink-0">
        
        {/* Mock iOS/Android Telemetry Bar */}
        <div className="bg-zinc-900/40 border-x border-t border-zinc-850 px-4 py-1.5 rounded-t-2xl flex justify-between items-center text-[10px] text-zinc-500 font-bold font-mono">
          <div className="flex items-center gap-1.5">
            <span>{timeStr}</span>
            <span className="text-emerald-500">● 5G LTE</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded">HOMECOURT ENGINE ON</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>

        {/* Global Nav Brand Bar */}
        <div className="bg-zinc-900 border-x border-b border-zinc-850 p-5 rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#CCFF00] text-zinc-950 font-black flex items-center justify-center text-xl shadow-lg shadow-[#CCFF00]/20 transform rotate-3 transition-transform hover:rotate-6">
              ⚽
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-zinc-100 flex items-center gap-2">
                <span className="uppercase italic">KICKPRO<span className="text-[#CCFF00]">AI</span></span>
                <span className="text-[9px] bg-[#CCFF00] text-zinc-950 px-1.5 py-0.5 rounded font-black uppercase tracking-widest">PRO</span>
              </h1>
              <p className="text-[10px] text-zinc-400 font-bold tracking-tight mt-0.5">
                AI 기반 실시간 스켈레톤 분석 & 제미나이 정밀 피드백 훈련 플랫폼
              </p>
            </div>
          </div>

          {/* Quick Stats & Active Assignment Widgets */}
          <div className="flex flex-wrap items-center gap-3 self-end sm:self-auto">
            {!activeAssignmentId ? (
              <div 
                onClick={() => setActiveTab("library")}
                className="flex items-center gap-2.5 bg-zinc-900/60 hover:bg-zinc-850/80 border border-zinc-850 px-3.5 py-2 rounded-xl text-xs cursor-pointer transition-all hover:border-[#CCFF00]/30 group"
              >
                <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-[#CCFF00] transition-colors">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-wider leading-none">선택된 평가 과제 없음</p>
                  <p className="text-xs text-zinc-300 font-bold mt-1 group-hover:text-zinc-100 transition-colors">
                    자율 선택하기 ⚽
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2 rounded-xl text-xs">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Trophy className="w-4 h-4 fill-emerald-400 animate-pulse" />
                </div>
                <div>
                  <p className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-wider leading-none">나의 제출 과제</p>
                  <p className="text-xs text-zinc-100 font-black mt-1">
                    {activeAssignmentId === "ball-taps" ? "제자리 볼탭" :
                     activeAssignmentId === "side-to-side" ? "인사이드 투 인사이드" :
                     activeAssignmentId === "outside-touch" ? "아웃사이드-인사이드 컷 (반대로도 가능)" :
                     activeAssignmentId === "dribble" ? "지그재그 콘 드리블" :
                     activeAssignmentId === "figure-eight" ? "8자 드리블" : "지정 과제"}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 bg-zinc-950/90 border border-zinc-850 p-2.5 rounded-xl">
              <div className="text-center px-3 border-r border-zinc-850">
                <div className="flex items-center justify-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
                  <span className="text-sm font-black text-[#CCFF00] italic">{streakDays}일 연속 🔥</span>
                </div>
                <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest">STREAK</p>
              </div>
              <div className="text-center px-3">
                <div className="flex items-center justify-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#CCFF00]" />
                  <span className="text-sm font-black text-zinc-100 italic">{avgScore}점</span>
                </div>
                <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest">AVG SCORE</p>
              </div>
            </div>
          </div>
        </div>

        {/* Core Tab Navigation */}
        <div className="flex border-b border-zinc-800/80 mt-4 overflow-x-auto no-scrollbar scroll-smooth gap-1">
          {[
            { id: "library", label: "기술 배움터", icon: BookOpen },
            { id: "webcam", label: "#평가 연습#", icon: Zap },
            { id: "upload", label: "AI 코치 비디오 분석", icon: Cpu },
            { id: "stats", label: "훈련 통계 & 결과", icon: BarChart3 },
            { id: "levels", label: "#레벨 구조#", icon: Crown }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-3.5 border-b-2 font-bold text-xs whitespace-nowrap transition-all ${
                  isActive
                    ? "border-emerald-500 text-emerald-400 bg-emerald-500/5"
                    : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50"
                }`}
                id={`tab-btn-${tab.id}`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-emerald-400" : "text-zinc-500"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Main Workspace Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4" id="main-content-stage">
        
        {/* Dynamic feedback notice alert */}
        <AnimatePresence>
          {showSavedNotification && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-emerald-500 text-zinc-950 p-3.5 rounded-xl font-bold text-xs text-center shadow-lg mb-4 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-zinc-950" />
              <span>새로운 AI 트레이닝 세션 데이터가 성공적으로 분석되어 대시보드에 업데이트되었습니다!</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === "library" && (
              <SkillLibrary 
                onSelectPractice={handleStartPractice}
                activeAssignmentId={activeAssignmentId}
                onSelectAssignment={handleSelectAssignment}
                completedAssignmentIds={completedAssignmentIds}
              />
            )}

            {activeTab === "webcam" && (
              <div className="space-y-4">
                {/* 5-Skill Selector Card for Student Evaluation Autonomy */}
                <div className="bg-zinc-900 border border-zinc-850 p-4 rounded-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-xs font-black text-zinc-100 flex items-center gap-1.5 uppercase tracking-wide">
                        <Zap className="w-4 h-4 text-[#CCFF00] fill-[#CCFF00]" />
                        <span>#평가 연습# 훈련 기술 선택</span>
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">자율적으로 연습하고 싶은 기술을 선택하세요. 실시간 카메라 보정이나 AI 시뮬레이터가 연동됩니다.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" id="cam-tab-skill-grid">
                    {SKILLS_DATA.map((skill) => {
                      const isSelected = selectedSkillId === skill.id;
                      const isCompleted = completedAssignmentIds.includes(skill.id);
                      const isAssignment = activeAssignmentId === skill.id;

                      return (
                        <button
                          key={skill.id}
                          onClick={() => setSelectedSkillId(skill.id)}
                          className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between h-[84px] cursor-pointer ${
                            isSelected
                              ? "bg-emerald-500/10 border-emerald-500/50 shadow-md shadow-emerald-500/5"
                              : "bg-zinc-950/60 border-zinc-850 hover:bg-zinc-900/80 hover:border-zinc-800"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black text-zinc-200 line-clamp-1 block leading-tight">
                              {skill.name}
                            </span>
                            <span className="text-[9px] text-zinc-500 font-bold block">{skill.difficulty} 난이도</span>
                          </div>

                          <div className="flex items-center justify-between w-full mt-2">
                            {isAssignment && (
                              <span className="bg-[#CCFF00]/10 text-[#CCFF00] text-[8px] font-black px-1.5 py-0.5 rounded border border-[#CCFF00]/25 shrink-0 leading-none">
                                나의 과제
                              </span>
                            )}
                            {isCompleted ? (
                              <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-0.5 ml-auto">
                                <Trophy className="w-2.5 h-2.5 fill-emerald-400" />
                                완료
                              </span>
                            ) : (
                              <span className="text-[9px] text-zinc-500 ml-auto font-medium">연습하기</span>
                            )}
                          </div>

                          {isSelected && (
                            <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <HomecourtCam 
                  selectedSkillId={selectedSkillId}
                  onSessionComplete={(session) => {
                    saveSession(session);
                  }}
                  onSelectSkill={(skillId) => {
                    setSelectedSkillId(skillId);
                  }}
                />
              </div>
            )}

            {activeTab === "upload" && (
              <AICoach 
                initialSkillId={selectedSkillId}
                onAnalysisSuccess={(sess) => {
                  saveSession({
                    skillId: sess.skillId,
                    score: sess.score,
                    reps: sess.repetitionCount,
                    tempo: sess.tempoHz,
                    duration: sess.duration,
                  });
                }}
              />
            )}

            {activeTab === "stats" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="stats-dashboard-view">
                
                {/* Left side: Profile Summary (4/12) */}
                <div className="md:col-span-4 space-y-4">
                  {/* User Level Card */}
                  <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-2xl shadow-xl space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-2xl">
                        🏃‍♂️
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-1">
                          <span>bkstar3628</span>
                          <span className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-800/40 px-1.5 py-0.5 rounded">LEVEL {levelInfo.level}</span>
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-medium">bkstar3628@gmail.com</p>
                      </div>
                    </div>

                    {/* Progress Level bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold">
                        <span>{levelInfo.className}</span>
                        <span>XP {totalXp.toLocaleString()} / {levelInfo.maxXp.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850">
                        <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${levelInfo.progress}%` }} />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/60 grid grid-cols-2 gap-2 text-center">
                      <div className="bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-850">
                        <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">총 훈련 터치</p>
                        <p className="text-lg font-black font-mono text-zinc-100 mt-0.5">{totalTops}회</p>
                      </div>
                      <div className="bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-850">
                        <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">이수 과목수</p>
                        <p className="text-lg font-black font-mono text-emerald-400 mt-0.5">{trainingHistory.length}개</p>
                      </div>
                    </div>
                  </div>

                  {/* High Quality Tips card */}
                  <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-850 p-5 rounded-2xl shadow-xl space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-400" />
                      <span>오늘의 AI 개인기 처방전</span>
                    </h4>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      💡 양발 대칭 밸런스 점수가 84%입니다. 주발에 비해 왼발 발등을 곧게 세우는 힘이 미약하므로, 제자리 볼탭 훈련을 왼발로 5회 더 딛고 일어서는 세트 훈련을 강화하십시오.
                    </p>
                    <button
                      onClick={() => handleStartPractice("ball-taps", "webcam")}
                      className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-bold py-2 rounded-xl text-xs transition-all flex items-center justify-center gap-1"
                    >
                      <span>볼탭 보완 연습 시작</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Right side: Session Records & Detailed Review (8/12) */}
                <div className="md:col-span-8 space-y-4">
                  
                  {/* Detailed Analysis Report Review panel */}
                  {latestReport && (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4.5 h-4.5 text-emerald-400 fill-emerald-400" />
                        <h3 className="text-sm font-bold text-zinc-100">최근 생성된 AI 코치 상세 피드백 레포트</h3>
                      </div>
                      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 text-xs text-zinc-300 leading-relaxed">
                        {latestReport.tacticalInsight}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="bg-zinc-950/40 border border-zinc-850 p-3 rounded-xl">
                          <p className="text-[10px] text-emerald-400 font-bold">✓ 잘하는 점</p>
                          <ul className="list-disc pl-4 text-[11px] text-zinc-400 mt-1 space-y-1">
                            {latestReport.positives.map((p, idx) => (
                              <li key={idx}>{p}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-zinc-950/40 border border-zinc-850 p-3 rounded-xl">
                          <p className="text-[10px] text-amber-400 font-bold">⚠ 보완할 점</p>
                          <ul className="list-disc pl-4 text-[11px] text-zinc-400 mt-1 space-y-1">
                            {latestReport.corrections.map((c, idx) => (
                              <li key={idx}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Training History List */}
                  <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-5 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4.5 h-4.5 text-emerald-400" />
                        <h3 className="text-sm font-bold text-zinc-100">훈련 연습 기록 보관함</h3>
                      </div>
                      {trainingHistory.length > 0 && (
                        <button
                          onClick={handleClearHistory}
                          className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors font-bold"
                        >
                          기록 초기화
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                      {trainingHistory.length === 0 ? (
                        <div className="text-center py-12 text-zinc-500">
                          <Info className="w-8 h-8 mx-auto text-zinc-600 mb-2" />
                          <p className="text-xs">아직 완료한 AI 훈련 기록이 없습니다.</p>
                          <p className="text-[10px] text-zinc-600 mt-1">기술 배움터 탭에서 기술을 보고 훈련을 측정해 보세요!</p>
                        </div>
                      ) : (
                        trainingHistory.map((sess) => (
                          <div
                            key={sess.id}
                            className="bg-zinc-950/80 border border-zinc-850/80 p-4 rounded-xl flex items-center justify-between gap-4 hover:border-zinc-700 transition-all"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="bg-zinc-900 text-zinc-400 border border-zinc-800 text-[9px] font-mono px-2 py-0.5 rounded font-bold">
                                  {sess.date}
                                </span>
                                <span className="text-[10px] text-emerald-400 font-bold">
                                  {sess.tempoHz} Hz (템포)
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-zinc-200 truncate">
                                {sess.skillName}
                              </h4>
                              <p className="text-[10px] text-zinc-500">
                                30초 동안 {sess.repetitionCount}회 터치 수행
                              </p>
                            </div>

                            {/* Score circular visual bar */}
                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-right">
                                <p className="text-[10px] text-zinc-500 font-medium">자세 점수</p>
                                <p className="text-sm font-black text-emerald-400 font-mono">{sess.score}점</p>
                              </div>
                              <div className="w-1.5 h-8 bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                  className="bg-gradient-to-t from-emerald-600 to-emerald-400 w-full rounded-full"
                                  style={{ height: `${sess.score}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {activeTab === "levels" && (
              <div className="space-y-6 animate-fade-in" id="levels-tab-view">
                
                {/* Header Card */}
                <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-3xl shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
                  <div className="absolute -top-16 -right-16 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-[#CCFF00]/5 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#CCFF00] to-emerald-400 text-zinc-950 font-black flex items-center justify-center text-3xl shrink-0 shadow-lg shadow-emerald-500/10">
                    👑
                  </div>
                  <div className="flex-1 text-center md:text-left space-y-1">
                    <span className="text-[10px] text-[#CCFF00] font-black uppercase tracking-widest bg-[#CCFF00]/10 border border-[#CCFF00]/20 px-2.5 py-0.5 rounded-full">KICKPRO AI 레벨 마일스톤</span>
                    <h2 className="text-xl font-black text-zinc-100 tracking-tight mt-1.5">KICKPRO AI 성장 클래스 & 레벨 로드맵 공지</h2>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      연습하고 기록을 등록할 때마다 XP(경험치)가 쌓여 자동으로 상위 클래스와 명예 칭호를 획득할 수 있는 시스템입니다. 자율적으로 축구 연습을 소화해 최상위 마스터 등급에 도전해 보세요!
                    </p>
                  </div>
                </div>

                {/* Current My Level Section & XP Progress Card */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left Side: My Current Rank (5/12 columns) */}
                  <div className="lg:col-span-5 bg-zinc-900 border border-zinc-850 p-5 rounded-2xl shadow-lg flex flex-col justify-between gap-5">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-extrabold block">현재 나의 성장 랭크</span>
                      <div className="flex items-center gap-3 mt-2.5">
                        <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-black text-xl">
                          🏅
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-zinc-100 flex items-center gap-1.5">
                            <span>LEVEL {levelInfo.level}</span>
                            <span className="text-[10px] text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-md border border-cyan-800/40">
                              {levelInfo.className}
                            </span>
                          </h3>
                          <p className="text-[11px] text-zinc-500 font-medium mt-0.5">bkstar3628@gmail.com</p>
                        </div>
                      </div>

                      {/* Bar graph */}
                      <div className="space-y-1.5 mt-5">
                        <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold">
                          <span>경험치(XP) 진척도</span>
                          <span>{totalXp.toLocaleString()} / {levelInfo.maxXp.toLocaleString()} XP</span>
                        </div>
                        <div className="w-full h-3.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850 p-0.5">
                          <div 
                            className="bg-gradient-to-r from-emerald-500 to-[#CCFF00] h-full rounded-full transition-all duration-500" 
                            style={{ width: `${levelInfo.progress}%` }} 
                          />
                        </div>
                        <p className="text-[10px] text-zinc-500 text-right font-medium">
                          다음 랭크업까지 <strong className="text-emerald-400">{(levelInfo.maxXp - totalXp).toLocaleString()} XP</strong> 남았습니다!
                        </p>
                      </div>
                    </div>

                    <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-850/80 space-y-2">
                      <span className="text-[9px] text-[#CCFF00] font-black uppercase tracking-wider block">XP 경험치 획득 공식안내 ⚽</span>
                      <ul className="text-[11px] text-zinc-400 space-y-1.5">
                        <li className="flex justify-between items-center">
                          <span>• 훈련 성공 터치 (1회당)</span>
                          <span className="text-zinc-200 font-mono font-bold">+10 XP</span>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>• AI 전술 자세 평가 점수 (1점당)</span>
                          <span className="text-zinc-200 font-mono font-bold">+5 XP</span>
                        </li>
                        <li className="flex justify-between items-center">
                          <span>• 매일 꾸준한 연속 훈련 (출석)</span>
                          <span className="text-emerald-400 font-mono font-bold">+50 XP 보너스</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Right Side: Interactive XP Growth Simulator (7/12 columns) */}
                  <div className="lg:col-span-7 bg-zinc-900 border border-zinc-850 p-5 rounded-2xl shadow-lg space-y-4">
                    <div>
                      <h3 className="text-xs font-black text-zinc-100 flex items-center gap-1.5 uppercase tracking-wide">
                        <Sparkles className="w-4 h-4 text-[#CCFF00] fill-[#CCFF00]" />
                        <span>🏆 나의 성장 시뮬레이터</span>
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        앞으로 더 연습할 성공 터치 수와 훈련 평가 점수를 조절해 보며 나의 미래 레벨 성장을 시뮬레이션으로 미리 확인해 보세요!
                      </p>
                    </div>

                    <div className="space-y-4 pt-2">
                      {/* Touches slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-400 font-bold">가상 성공 터치 수</span>
                          <span className="text-[#CCFF00] font-black font-mono">{simulatedTouches}회 (+{simulatedTouches * 10} XP)</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="500" 
                          step="10" 
                          value={simulatedTouches}
                          onChange={(e) => setSimulatedTouches(Number(e.target.value))}
                          className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-zinc-950 rounded-lg appearance-none"
                        />
                        <div className="flex justify-between text-[9px] text-zinc-600 font-mono">
                          <span>0회</span>
                          <span>250회</span>
                          <span>500회</span>
                        </div>
                      </div>

                      {/* Score slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-400 font-bold">가상 자세 평가 점수</span>
                          <span className="text-cyan-400 font-black font-mono">{simulatedScore}점 (+{simulatedScore * 5} XP)</span>
                        </div>
                        <input 
                          type="range" 
                          min="40" 
                          max="100" 
                          step="5" 
                          value={simulatedScore}
                          onChange={(e) => setSimulatedScore(Number(e.target.value))}
                          className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-zinc-950 rounded-lg appearance-none"
                        />
                        <div className="flex justify-between text-[9px] text-zinc-600 font-mono">
                          <span>40점 (보완)</span>
                          <span>70점 (양호)</span>
                          <span>100점 (완벽)</span>
                        </div>
                      </div>

                      {/* Simulation Result Box */}
                      {(() => {
                        const simulatedXpIncrease = (simulatedTouches * 10) + (simulatedScore * 5);
                        const simulatedTotalXp = totalXp + simulatedXpIncrease;
                        const simulatedLevelInfo = getLevelInfo(simulatedTotalXp);
                        return (
                          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest">가상 훈련 시뮬레이션 결과</p>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-black text-zinc-200">훈련 시 미래 레벨:</span>
                                <span className="text-xs font-black text-[#CCFF00] bg-[#CCFF00]/10 border border-[#CCFF00]/20 px-2 py-0.5 rounded">
                                  LEVEL {simulatedLevelInfo.level}
                                </span>
                                <span className="text-xs text-emerald-400 font-bold">
                                  {simulatedLevelInfo.className}
                                </span>
                              </div>
                              <p className="text-[10px] text-zinc-400">
                                훈련 완료 시 <strong className="text-emerald-400">+{simulatedXpIncrease.toLocaleString()} XP</strong>가 누적되어 클래스가 상승합니다!
                              </p>
                            </div>

                            <div className="text-center bg-zinc-900 border border-zinc-800 p-2.5 rounded-lg shrink-0 w-full sm:w-auto min-w-[110px]">
                              <span className="text-[9px] text-zinc-500 font-black block">최종 누적 XP</span>
                              <span className="text-xs font-black font-mono text-zinc-100">{simulatedTotalXp.toLocaleString()} XP</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                </div>

                {/* Full Tier List Roadmap */}
                <div className="bg-zinc-900 border border-zinc-850 p-6 rounded-3xl shadow-xl space-y-4">
                  <div>
                    <h3 className="text-sm font-black text-zinc-100 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500 fill-amber-500/20" />
                      <span>KICKPRO 성장 클래스 & 랭크 체계 (총 20레벨 + @)</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      KICKPRO AI 축구교실에 도입된 총 6가지 상징 클래스 티어 구조와 활성화 설명서입니다.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      {
                        title: "🌱 비기너 클래스",
                        level: "LEVEL 1 ~ 4",
                        xp: "0 ~ 1,000 XP",
                        desc: "기본적인 축구 개인기의 발볼 컨트롤 및 발바닥 중심 이동을 성실하게 입문하는 단계입니다.",
                        badgeColor: "text-emerald-400 bg-emerald-500/5 border-emerald-500/10",
                      },
                      {
                        title: "⚡ 루키 클래스",
                        level: "LEVEL 5 ~ 8",
                        xp: "1,000 ~ 2,600 XP",
                        desc: "실시간 분석 화면의 박자와 소리 가이드에 발맞춰 일정한 주파수 템포를 점차 유지하는 단계입니다.",
                        badgeColor: "text-amber-400 bg-amber-500/5 border-amber-500/10",
                      },
                      {
                        title: "🏆 아마추어 클래스",
                        level: "LEVEL 9 ~ 12",
                        xp: "2,600 ~ 6,000 XP",
                        desc: "양발을 유연하고 골고루 사용하며, 끊김 없이 리드미컬하고 안정된 연속 볼 터치를 수행하는 단계입니다.",
                        badgeColor: "text-cyan-400 bg-cyan-500/5 border-cyan-500/10",
                      },
                      {
                        title: "🔥 세미프로 클래스",
                        level: "LEVEL 13 ~ 16",
                        xp: "6,000 ~ 15,000 XP",
                        desc: "지그재그 콘 드리블 및 8자 드리블 등 고난이도 전환 기량까지 소화 가능한 탄탄한 테크니션 클래스입니다.",
                        badgeColor: "text-orange-400 bg-orange-500/5 border-orange-500/10",
                      },
                      {
                        title: "👑 프로 클래스",
                        level: "LEVEL 17 ~ 20",
                        xp: "15,000 ~ 30,000 XP",
                        desc: "실제 경기 상황의 속도에 준하는 신속한 발놀림과 완벽한 볼 제어 정확도를 동시에 발휘하는 엘리트 클래스입니다.",
                        badgeColor: "text-[#CCFF00] bg-[#CCFF00]/5 border-[#CCFF00]/10",
                      },
                      {
                        title: "🌌 월드클래스 마스터",
                        level: "LEVEL 21 이상",
                        xp: "30,000+ XP",
                        desc: "수많은 트레이닝 완수로 제미나이 AI 코치로부터 최고의 평가 등급을 받아 능력을 입증한 최정상 랭커입니다.",
                        badgeColor: "text-purple-400 bg-purple-500/5 border-purple-500/10",
                      },
                    ].map((tier, idx) => {
                      const isMyTier = levelInfo.className.includes(tier.title.split(" ")[1]);
                      return (
                        <div 
                          key={idx} 
                          className={`p-4 rounded-2xl border bg-zinc-950/60 flex flex-col justify-between space-y-3 transition-all hover:border-zinc-700 hover:scale-[1.01] ${
                            isMyTier
                              ? "ring-1 ring-emerald-500/50 border-emerald-500/40 bg-emerald-500/10"
                              : ""
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-start">
                              <h4 className="text-xs font-black text-zinc-100 flex items-center gap-1">{tier.title}</h4>
                              <span className="text-[9px] text-zinc-500 font-mono font-bold">{tier.xp}</span>
                            </div>
                            <span className={`inline-block text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${tier.badgeColor}`}>
                              {tier.level}
                            </span>
                            <p className="text-[11px] text-zinc-400 leading-relaxed pt-1">{tier.desc}</p>
                          </div>

                          {isMyTier && (
                            <div className="text-[10px] text-emerald-400 font-black flex items-center gap-1.5 pt-1.5 border-t border-emerald-500/10">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              <span>나의 현재 클래스 티어</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}
          </motion.div>
        </AnimatePresence>

      </main>

      {/* Persistent Footer and Credits */}
      <footer className="shrink-0 bg-zinc-950 border-t border-zinc-900 py-6 text-center text-[10px] text-zinc-600 space-y-1.5 px-4 mt-12">
        <p className="font-bold uppercase tracking-wider text-zinc-500 font-mono">SOCCER AI TRAINING COMPANION v2.5</p>
        <p className="max-w-md mx-auto leading-relaxed">
          본 플랫폼은 Homecourt의 컴퓨터 비전과 실시간 물리 트래킹 메커니즘을 모티프로 작동합니다. 사용자가 업로드한 훈련 영상은 Google Gemini 3.5 Flash에 의해 정밀 전술 피드백으로 파싱됩니다.
        </p>
        <p>© 2026 AI Studio. Designed for Professional Soccer Skill Acquisition.</p>
      </footer>

    </div>
  );
}
