import { useState, useRef, ChangeEvent, DragEvent } from "react";
import { Skill, AnalysisReport } from "../types";
import { SKILLS_DATA } from "../data";
import { 
  Upload, 
  Sparkles, 
  Cpu, 
  TrendingUp, 
  Lightbulb, 
  CheckCircle, 
  AlertTriangle, 
  RotateCcw, 
  FileVideo, 
  AlertCircle,
  Clock,
  Gauge,
  Flame,
  Wand2,
  Trophy
} from "lucide-react";

interface AICoachProps {
  initialSkillId?: string;
  onAnalysisSuccess?: (session: any) => void;
}

export default function AICoach({ initialSkillId, onAnalysisSuccess }: AICoachProps) {
  const [selectedSkillId, setSelectedSkillId] = useState<string>(initialSkillId || SKILLS_DATA[0].id);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [apiSource, setApiSource] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSkill = SKILLS_DATA.find(s => s.id === selectedSkillId) || SKILLS_DATA[0];

  // Simulated soccer analysis steps for loading screen
  const ANALYSIS_STEPS = [
    "동작 비디오 파일 바이너리 체크 중...",
    "스켈레톤 랜드마크 프레임 추출 중...",
    "양 무릎 굽힘 각도 및 무게 중심 궤적 추적 중...",
    "발끝 공 접촉 면적과 임팩트 시간 연산 중...",
    "제미나이 AI 코치 분석 레포트 조율 중...",
  ];

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        setErrorMessage("원활한 분석을 위해 25MB 이하의 비디오 파일을 사용해 주세요.");
        return;
      }
      setErrorMessage(null);
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setReport(null);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("video/")) {
      if (file.size > 25 * 1024 * 1024) {
        setErrorMessage("원활한 분석을 위해 25MB 이하의 비디오 파일을 사용해 주세요.");
        return;
      }
      setErrorMessage(null);
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setReport(null);
    }
  };

  // Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // strip prefix like "data:video/mp4;base64,"
        const base64Data = base64String.split(",")[1];
        resolve(base64Data);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Run AI Video Analysis
  const runAnalysis = async (useDemo = false) => {
    setIsUploading(true);
    setUploadProgress(10);
    setErrorMessage(null);
    setReport(null);

    // Dynamic loading interval ticker
    let stepIndex = 0;
    setLoadingStep(ANALYSIS_STEPS[0]);
    const stepInterval = setInterval(() => {
      if (stepIndex < ANALYSIS_STEPS.length - 1) {
        stepIndex++;
        setLoadingStep(ANALYSIS_STEPS[stepIndex]);
        setUploadProgress(prev => Math.min(prev + 18, 90));
      }
    }, 1200);

    try {
      let payload: any = { skillId: selectedSkillId };

      if (!useDemo && videoFile) {
        const base64Data = await fileToBase64(videoFile);
        payload.videoData = base64Data;
        payload.mimeType = videoFile.type;
        payload.filename = videoFile.name;
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      clearInterval(stepInterval);
      setUploadProgress(100);

      if (data.success && data.report) {
        setReport(data.report);
        setApiSource(data.source);
        
        // Notify parent about new completed session
        if (onAnalysisSuccess) {
          onAnalysisSuccess({
            skillId: selectedSkillId,
            skillName: selectedSkill.name,
            score: data.report.score,
            repetitionCount: data.report.repetitionCount,
            tempoHz: data.report.tempoHz,
            date: new Date().toLocaleDateString("ko-KR"),
            duration: 30,
          });
        }
      } else {
        throw new Error(data.error || "분석 오류 발생");
      }
    } catch (err: any) {
      console.error("AI Analysis HTTP failure:", err);
      setErrorMessage("동작 분석 서버 통신 중 에러가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      clearInterval(stepInterval);
      setIsUploading(false);
    }
  };

  const selectDemoVideo = () => {
    // Populate with the curated high definition demo link corresponding to the active skill
    setVideoPreview(selectedSkill.videoUrl);
    setVideoFile(null); // represent as demo
    setReport(null);
    setErrorMessage(null);
  };

  const handleReset = () => {
    setVideoFile(null);
    setVideoPreview(null);
    setReport(null);
    setErrorMessage(null);
    setUploadProgress(0);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="ai-coach-workspace">
      
      {/* Skill Selection Section */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <span>분석 대상 기술 선택</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            카메라로 찍은 본인의 발재간 영상과 비교 분석할 기술 과목을 지정하세요.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {SKILLS_DATA.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedSkillId(s.id);
                handleReset();
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                selectedSkillId === s.id
                  ? "bg-emerald-500 text-zinc-950 border-emerald-400 font-bold shadow-md shadow-emerald-500/10"
                  : "bg-zinc-950 text-zinc-400 border-zinc-850 hover:border-zinc-700"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Upload Stage / Loading Stage / Results Stage */}
      {!videoPreview && !isUploading && !report ? (
        // 1. Initial State: Empty Dropzone
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="bg-zinc-900/50 border-2 border-dashed border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-900 transition-all rounded-3xl p-10 text-center cursor-pointer flex flex-col items-center justify-center min-h-[300px] group"
        >
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="video/*"
            className="hidden"
          />
          <div className="w-16 h-16 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-emerald-400 group-hover:border-emerald-500/30 transition-all mb-4">
            <Upload className="w-7 h-7" />
          </div>
          <h4 className="text-sm font-bold text-zinc-200">훈련 연습 비디오 업로드</h4>
          <p className="text-xs text-zinc-500 max-w-sm mt-1.5 leading-relaxed">
            모바일 폰으로 촬영한 드리블 또는 볼 컨트롤 영상을 드래그앤드롭 하거나 클릭하여 첨부하세요. (MP4, MOV 등 최대 25MB)
          </p>
          
          <div className="flex items-center gap-3 mt-6">
            <div className="h-px w-8 bg-zinc-800" />
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">OR</span>
            <div className="h-px w-8 bg-zinc-800" />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectDemoVideo();
            }}
            className="mt-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-semibold py-2 px-4 rounded-xl text-xs transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 fill-emerald-400" />
            <span>샘플 연습용 비디오로 AI 피드백 데모 보기</span>
          </button>
        </div>
      ) : isUploading ? (
        // 2. Loading State: AI calibrating & evaluating
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 text-center flex flex-col items-center justify-center min-h-[350px]">
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-full border-4 border-zinc-800 border-t-emerald-400 animate-spin" />
            <Cpu className="w-8 h-8 text-emerald-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <h4 className="text-base font-bold text-zinc-200">제미나이 코치가 비디오 분석 중</h4>
          <p className="text-xs text-zinc-400 max-w-xs mt-1 leading-relaxed">
            비디오 프레임을 캡처하여 동작 자세 각도와 리듬 일치 여부를 대조하고 있습니다.
          </p>

          {/* Loading steps logs */}
          <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl max-w-md w-full mt-6 text-left font-mono">
            <div className="flex items-center gap-2 mb-2 text-[10px] text-zinc-500 font-bold tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>TRAINER COMPUTER VISION ACTIVE</span>
            </div>
            <p className="text-xs text-emerald-400 font-semibold">&gt; {loadingStep}</p>
            <div className="w-full bg-zinc-900 h-1.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        </div>
      ) : report ? (
        // 3. Success State: High Fidelity Analysis Report Dashboard
        <div className="space-y-6 animate-fade-in">
          
          {/* Top banner: Video review & Score */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Visual playback block (5/12 width) */}
            <div className="md:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg flex flex-col">
              <div className="p-3 bg-zinc-950 border-b border-zinc-850 text-xs text-zinc-400 font-bold flex items-center gap-1.5">
                <FileVideo className="w-4 h-4 text-emerald-400" />
                <span>분석 완료된 소스 비디오</span>
              </div>
              <div className="relative aspect-video bg-black flex-1 flex items-center">
                <video 
                  src={videoPreview || ""}
                  controls
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 bg-zinc-900 text-[10px] text-zinc-500 text-center">
                {videoFile ? `파일명: ${videoFile.name}` : "샘플 트레이닝 튜토리얼 비디오 데모"}
              </div>
            </div>

            {/* Score circle & key stats block (7/12 width) */}
            <div className="md:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
              
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] bg-emerald-400/10 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-400/20 font-bold uppercase tracking-wider font-mono">
                    AI COACH REPORT
                  </span>
                  <h3 className="text-base font-black text-zinc-100 mt-2">
                    {selectedSkill.name} 동작 성적표
                  </h3>
                </div>
                
                {/* Visual score Badge */}
                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle cx="32" cy="32" r="28" strokeWidth="4" stroke="#27272a" fill="transparent" />
                      <circle cx="32" cy="32" r="28" strokeWidth="4" stroke="#10b981" fill="transparent" 
                        strokeDasharray={2 * Math.PI * 28}
                        strokeDashoffset={(2 * Math.PI * 28) * (1 - report.score / 100)}
                      />
                    </svg>
                    <span className="absolute text-base font-black text-zinc-100 font-mono">{report.score}</span>
                  </div>
                  <p className="text-[9px] text-zinc-400 font-semibold mt-1">자세 정밀도 점수</p>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3 border-y border-zinc-800/80 py-4 my-4">
                <div className="text-center border-r border-zinc-800/50">
                  <p className="text-[10px] text-zinc-500 font-semibold uppercase">동작 터치</p>
                  <p className="text-lg font-black text-zinc-100 font-mono mt-0.5 flex items-center justify-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                    {report.repetitionCount}회
                  </p>
                </div>
                
                <div className="text-center border-r border-zinc-800/50">
                  <p className="text-[10px] text-zinc-500 font-semibold uppercase">안정성 템포</p>
                  <p className="text-lg font-black text-emerald-400 font-mono mt-0.5 flex items-center justify-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {report.tempoHz} Hz
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-[10px] text-zinc-500 font-semibold uppercase">리듬 연속성</p>
                  <p className="text-xs font-bold text-zinc-200 mt-1.5 truncate px-1">
                    {report.rhythmAnalysis}
                  </p>
                </div>
              </div>

              {/* Action reset */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-zinc-500 font-bold font-mono">
                  {apiSource === "gemini-ai" ? "⚡ POWERED BY GEMINI 3.5 FLASH" : "⚙️ AI SIMULATOR ENGINE"}
                </span>
                <button
                  onClick={handleReset}
                  className="ml-auto bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>다시 업로드</span>
                </button>
              </div>

            </div>
          </div>

          {/* Core feedback sections */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Wand2 className="w-4.5 h-4.5 text-emerald-400 fill-emerald-400" />
              <span>제미나이 정밀 트레이너 피드백</span>
            </h4>
            
            {/* Korean Coaching Insight Paragraph */}
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
              <p className="text-xs text-zinc-300 leading-relaxed font-sans select-text">
                {report.tacticalInsight}
              </p>
            </div>

            {/* Pros & Cons grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Positives */}
              <div className="bg-emerald-950/10 border border-emerald-500/20 p-4 rounded-xl space-y-2.5">
                <h5 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle className="w-4.5 h-4.5" />
                  훌륭한 동작 포인트 (Positives)
                </h5>
                <ul className="space-y-1.5">
                  {report.positives.map((p, index) => (
                    <li key={index} className="text-xs text-zinc-300 leading-normal flex items-start gap-1.5">
                      <span className="text-emerald-400 shrink-0 mt-1">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Corrections */}
              <div className="bg-amber-950/10 border border-amber-500/20 p-4 rounded-xl space-y-2.5">
                <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4.5 h-4.5" />
                  교정이 시급한 포인트 (Corrections)
                </h5>
                <ul className="space-y-1.5">
                  {report.corrections.map((c, index) => (
                    <li key={index} className="text-xs text-zinc-300 leading-normal flex items-start gap-1.5">
                      <span className="text-amber-400 shrink-0 mt-1">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommended Advanced Tips */}
            <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-850 space-y-2">
              <h5 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Lightbulb className="w-4.5 h-4.5 fill-emerald-400" />
                추천 보강 개인기 트레이닝 드릴 (Action Tips)
              </h5>
              <ul className="space-y-1.5">
                {report.dynamicTips.map((tip, idx) => (
                  <li key={idx} className="text-xs text-zinc-300 leading-normal flex items-start gap-1.5">
                    <span className="text-emerald-400 shrink-0 font-bold">{idx + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>
      ) : (
        // 4. Case where file is loaded but not yet analyzed
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center gap-6">
          <div className="aspect-video bg-black w-full md:w-52 rounded-xl overflow-hidden relative border border-zinc-800">
            <video 
              src={videoPreview || ""}
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <FileVideo className="w-8 h-8 text-zinc-400" />
            </div>
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="bg-zinc-850 text-zinc-300 text-[10px] font-bold px-2.5 py-0.5 rounded-lg border border-zinc-800">
                {videoFile ? "비디오 로드됨" : "데모 로드됨"}
              </span>
              <span className="text-xs text-zinc-400 font-medium">분석 대기 중: {selectedSkill.name}</span>
            </div>
            <h4 className="text-sm font-bold text-zinc-200">
              {videoFile ? videoFile.name : "샘플 트레이닝 튜토리얼 템플릿 비디오"}
            </h4>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => runAnalysis(videoFile === null)}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-2 px-5 rounded-xl text-xs transition-all flex items-center gap-1 shadow-lg hover:shadow-emerald-500/10"
              >
                <Sparkles className="w-3.5 h-3.5 fill-zinc-950" />
                <span>제미나이 AI 분석 시작하기</span>
              </button>
              <button
                onClick={handleReset}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2 px-4 rounded-xl text-xs transition-all"
              >
                비디오 비우기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Basic instructions helper */}
      {errorMessage && (
        <div className="bg-red-950/20 border border-red-500/30 text-red-200 p-4 rounded-xl text-xs flex items-start gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <p>{errorMessage}</p>
        </div>
      )}

    </div>
  );
}
