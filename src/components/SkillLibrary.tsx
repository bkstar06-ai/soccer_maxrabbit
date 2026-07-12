import { useState, useRef } from "react";
import { Skill } from "../types";
import { SKILLS_DATA } from "../data";
import { 
  Play, 
  Pause, 
  Trophy, 
  Sparkles, 
  Clock, 
  Sliders, 
  CheckCircle2, 
  Flame, 
  Award,
  BookOpen,
  Zap
} from "lucide-react";

interface SkillLibraryProps {
  onSelectPractice: (skillId: string, mode: "webcam" | "upload") => void;
  activeAssignmentId?: string | null;
  onSelectAssignment?: (assignmentId: string | null) => void;
  completedAssignmentIds?: string[];
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    const videoId = match[2];
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1&rel=0`;
  }
  return null;
}

export default function SkillLibrary({ 
  onSelectPractice,
  activeAssignmentId = null,
  onSelectAssignment,
  completedAssignmentIds = []
}: SkillLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [activeSkill, setActiveSkill] = useState<Skill | null>(SKILLS_DATA[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Filters
  const filteredSkills = SKILLS_DATA.filter((skill) => {
    const categoryMatch = selectedCategory === "all" || skill.category === selectedCategory;
    const difficultyMatch = selectedDifficulty === "all" || skill.difficulty === selectedDifficulty;
    return categoryMatch && difficultyMatch;
  });

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Playback error:", err));
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="skill-library-view">
      {/* Left Column: Skill List (5/12 width on tablet and up) */}
      <div className="md:col-span-5 space-y-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-zinc-100">기술 카테고리 필터</h3>
          </div>
          
          {/* Category Filters */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {[
              { id: "all", label: "전체" },
              { id: "control", label: "볼감각" },
              { id: "dribble", label: "드리블" },
              { id: "agility", label: "민첩성" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  selectedCategory === cat.id
                    ? "bg-emerald-500 text-zinc-950 font-semibold shadow-md"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-750 hover:text-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Difficulty Filters */}
          <div className="flex items-center gap-1.5 pt-2.5 border-t border-zinc-800/80">
            <span className="text-[11px] text-zinc-500 font-medium mr-1.5">난이도:</span>
            {[
              { id: "all", label: "전체" },
              { id: "초급", label: "초급" },
              { id: "중급", label: "중급" },
              { id: "고급", label: "고급" },
            ].map((diff) => (
              <button
                key={diff.id}
                onClick={() => setSelectedDifficulty(diff.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  selectedDifficulty === diff.id
                    ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/30"
                    : "bg-transparent text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>

        {/* Skill Items List */}
        <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {filteredSkills.length === 0 ? (
            <div className="text-center py-10 bg-zinc-900/50 border border-dashed border-zinc-800 rounded-2xl">
              <p className="text-sm text-zinc-500">필터 조건에 부합하는 트레이닝 코스가 없습니다.</p>
            </div>
          ) : (
            filteredSkills.map((skill) => {
              const isSelected = activeSkill?.id === skill.id;
              return (
                <div
                  key={skill.id}
                  onClick={() => {
                    setActiveSkill(skill);
                    setIsPlaying(false);
                    setPlaybackRate(1.0);
                  }}
                  className={`relative p-4 rounded-2xl border transition-all cursor-pointer group overflow-hidden ${
                    isSelected
                      ? "bg-zinc-800/90 border-emerald-500/80 shadow-lg shadow-emerald-500/5"
                      : "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
                  }`}
                  id={`skill-card-${skill.id}`}
                >
                  {/* Category Accent Indicator */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    skill.difficulty === "초급" ? "bg-cyan-400" :
                    skill.difficulty === "중급" ? "bg-amber-400" : "bg-rose-500"
                  }`} />

                  <div className="flex justify-between items-start pl-1">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-bold ${
                          skill.difficulty === "초급" ? "bg-cyan-950 text-cyan-400 border border-cyan-800/40" :
                          skill.difficulty === "중급" ? "bg-amber-950 text-amber-400 border border-amber-800/40" :
                          "bg-rose-950 text-rose-400 border border-rose-800/40"
                        }`}>
                          {skill.difficulty}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-medium">
                          {skill.category === "control" ? "볼감각 & 조절" :
                           skill.category === "dribble" ? "돌파 드리블" : "민첩성 & 풋워크"}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors">
                        {skill.name} <span className="text-zinc-500 text-xs font-normal">({skill.engName})</span>
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {activeAssignmentId === skill.id && (
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold flex items-center gap-0.5 animate-pulse ${
                          completedAssignmentIds.includes(skill.id)
                            ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/30"
                            : "bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/25"
                        }`}>
                          <Trophy className="w-2.5 h-2.5 fill-current" />
                          <span>{completedAssignmentIds.includes(skill.id) ? "과제제출 완료" : "제출과제"}</span>
                        </span>
                      )}
                      <Flame className={`w-4 h-4 transition-all ${
                        isSelected ? "text-emerald-400 scale-110" : "text-zinc-600 group-hover:text-zinc-400"
                      }`} />
                    </div>
                  </div>
                  
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-2 pl-1">
                    {skill.description}
                  </p>

                  <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-zinc-850 text-[11px] text-zinc-500 pl-1">
                    <span className="flex items-center gap-1 text-emerald-400/90 font-medium">
                      <Trophy className="w-3.5 h-3.5" />
                      {skill.targetReps}
                    </span>
                    <span className="flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {skill.duration}초 추천
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Active Video Player & Coaching Guide (7/12 width) */}
      <div className="md:col-span-7">
        {activeSkill ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full">
            {/* Header / Meta */}
            <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">코칭 가이드 & 튜토리얼</span>
                </div>
                <h3 className="text-lg font-bold text-zinc-100 mt-0.5">
                  {activeSkill.name} <span className="text-zinc-500 text-sm font-normal">({activeSkill.engName})</span>
                </h3>
              </div>
              <div className="bg-emerald-400/10 border border-emerald-400/20 px-3 py-1.5 rounded-xl text-center">
                <p className="text-[9px] text-zinc-400 font-medium uppercase leading-none">권장 목표</p>
                <p className="text-xs text-emerald-400 font-bold mt-1 font-mono">{activeSkill.targetReps.split(" ")[0]}</p>
              </div>
            </div>

            {/* Premium Video Stage */}
            <div className="relative bg-black aspect-video flex items-center justify-center group overflow-hidden">
              {getYouTubeEmbedUrl(activeSkill.videoUrl) ? (
                <iframe
                  src={getYouTubeEmbedUrl(activeSkill.videoUrl)!}
                  className="w-full h-full border-0 absolute inset-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  title={activeSkill.name}
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    src={activeSkill.videoUrl}
                    loop
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />

                  {/* Centered Play Overlays */}
                  {!isPlaying && (
                    <div 
                      onClick={handlePlayPause}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer group-hover:bg-black/50 transition-all"
                    >
                      <button className="w-16 h-16 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-transform transform hover:scale-110">
                        <Play className="w-7 h-7 fill-zinc-950 ml-1" />
                      </button>
                    </div>
                  )}

                  {/* Dynamic slow motion indicator watermarks */}
                  {playbackRate !== 1.0 && (
                    <div className="absolute top-4 left-4 bg-emerald-500/90 text-zinc-950 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 fill-zinc-950" />
                      SLO-MO {playbackRate}x 배속 분석 중
                    </div>
                  )}

                  {/* Control Overlays Bottom bar (fades on hover) */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={handlePlayPause}
                      className="p-2 rounded-lg bg-zinc-800/85 hover:bg-zinc-700 text-zinc-100 transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-zinc-100" /> : <Play className="w-4 h-4 fill-zinc-100 ml-0.5" />}
                    </button>

                    <div className="flex items-center gap-1.5 ml-auto bg-zinc-900/90 border border-zinc-800/50 rounded-xl p-1">
                      <span className="text-[10px] font-semibold text-zinc-500 px-2">배속:</span>
                      {[0.5, 0.75, 1.0, 1.5].map((rate) => (
                        <button
                          key={rate}
                          onClick={() => handleRateChange(rate)}
                          className={`text-[11px] font-mono font-bold px-2 py-1 rounded-lg transition-all ${
                            playbackRate === rate
                              ? "bg-emerald-500 text-zinc-950"
                              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                          }`}
                        >
                          {rate === 1.0 ? "1x(기본)" : `${rate}x`}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Instruction Panels */}
            <div className="p-5 flex-1 overflow-y-auto space-y-5 bg-zinc-900/40">
              {/* Detailed Description */}
              <div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {activeSkill.description}
                </p>
              </div>

              {/* Assignment Choice Block (Matches Student View Requirement) */}
              <div className={`p-4 rounded-2xl border transition-all ${
                activeAssignmentId === activeSkill.id
                  ? "bg-emerald-950/20 border-emerald-500/40 shadow-lg shadow-emerald-500/5"
                  : "bg-zinc-950/80 border-zinc-850"
              }`} id={`assignment-selector-${activeSkill.id}`}>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-[10px] font-black tracking-widest text-zinc-500 font-mono">HOMECOURT ENGINE V2.5</span>
                  {activeAssignmentId === activeSkill.id ? (
                    <span className="bg-emerald-400/10 text-emerald-400 border border-emerald-400/30 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0 animate-pulse">
                      <Trophy className="w-3 h-3 fill-emerald-400" />
                      <span>현재 평가 과제 선택됨</span>
                    </span>
                  ) : (
                    <span className="bg-zinc-850 border border-zinc-800 text-zinc-500 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                      일반 연습 모드
                    </span>
                  )}
                </div>

                <div className="space-y-1 mb-4">
                  <h4 className="text-sm font-black text-zinc-100">
                    {activeSkill.name}
                  </h4>
                  <p className="text-[10px] text-zinc-500 font-bold">{activeSkill.difficulty} 난이도</p>
                </div>

                <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-850 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                    <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                    <span>연습 달성 과제</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-bold">
                    💡 {activeSkill.targetReps}
                  </p>
                </div>

                {onSelectAssignment && (
                  <div className="mt-4 pt-3.5 border-t border-zinc-850/80 flex items-center justify-between gap-2">
                    {activeAssignmentId === activeSkill.id ? (
                      <>
                        <p className="text-[11px] text-emerald-400 font-semibold">
                          {completedAssignmentIds.includes(activeSkill.id) 
                            ? "✓ 과제가 성공적으로 제출되었습니다! (완료)" 
                            : "✓ 현재 제출 지정 과제입니다. 평가 연습을 시작하세요!"}
                        </p>
                        <button
                          onClick={() => onSelectAssignment(null)}
                          className="text-[10px] text-zinc-500 hover:text-red-400 font-semibold underline shrink-0 transition-colors"
                        >
                          과제 선택 해제
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => onSelectAssignment(activeSkill.id)}
                        className="w-full bg-[#CCFF00] hover:bg-[#B3E000] text-zinc-950 font-extrabold py-2.5 px-4 rounded-xl text-xs uppercase transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-[#CCFF00]/10 hover:scale-[1.01]"
                      >
                        <Trophy className="w-3.5 h-3.5 fill-zinc-950" />
                        <span>이 과제를 나의 평가 과제로 선택하기</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Coaching Checklist */}
              <div className="space-y-2.5">
                <h4 className="text-xs uppercase font-bold tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  프로 코치 핵심 포인트
                </h4>
                <div className="space-y-2">
                  {activeSkill.coachingPoints.map((point, index) => (
                    <div key={index} className="flex items-start gap-2.5 bg-zinc-850/40 border border-zinc-800/40 p-3 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-zinc-300 leading-relaxed">{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pro Trainer Advanced Tips */}
              <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl">
                <h5 className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 mb-1.5">
                  <Zap className="w-3.5 h-3.5 fill-emerald-400" />
                  실전 트레이너 고급 노하우
                </h5>
                <ul className="list-disc pl-4 text-xs text-zinc-400 space-y-1">
                  {activeSkill.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Bottom Section */}
            <div className="p-4 bg-zinc-950 border-t border-zinc-850 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onSelectPractice(activeSkill.id, "webcam")}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 px-4 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/10 flex items-center justify-center gap-2 text-sm"
              >
                <Zap className="w-4 h-4 fill-zinc-950" />
                <span>Homecourt 카메라 트레이닝 시작</span>
              </button>
              
              <button
                onClick={() => onSelectPractice(activeSkill.id, "upload")}
                className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-750 text-zinc-200 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
              >
                <span>연습영상 업로드하여 AI 분석</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-zinc-900 border border-zinc-800 rounded-2xl">
            <p className="text-zinc-500 text-sm">왼쪽 목록에서 기술을 선택하면 고화질 튜토리얼 코치 가이드가 시작됩니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
