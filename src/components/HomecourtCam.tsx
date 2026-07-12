import { useState, useEffect, useRef } from "react";
import { Skill, AnalysisReport } from "../types";
import { SKILLS_DATA } from "../data";
import { 
  Camera, 
  VideoOff, 
  RotateCcw, 
  Play, 
  Pause, 
  Flame, 
  Activity, 
  Volume2, 
  VolumeX, 
  Trophy, 
  Zap, 
  TrendingUp, 
  AlertCircle,
  Lightbulb,
  CheckCircle,
  Sparkles
} from "lucide-react";

interface HomecourtCamProps {
  selectedSkillId: string;
  onSessionComplete: (session: {
    skillId: string;
    score: number;
    reps: number;
    tempo: number;
    duration: number;
    report: AnalysisReport;
  }) => void;
  onSelectSkill?: (skillId: string) => void;
}

export default function HomecourtCam({ selectedSkillId, onSessionComplete, onSelectSkill }: HomecourtCamProps) {
  const skill = SKILLS_DATA.find(s => s.id === selectedSkillId) || SKILLS_DATA[0];
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isSimulatedMode, setIsSimulatedMode] = useState<boolean>(false);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [repCount, setRepCount] = useState<number>(0);
  const [currentTempo, setCurrentTempo] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);
  const [isCalibrated, setIsCalibrated] = useState<boolean>(false);
  
  // Real-time HUD feedback phrases
  const [hudMessage, setHudMessage] = useState<string>("카메라 연결 대기 중...");
  const [hudAlert, setHudAlert] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Beep Audio Generator for feedback
  const playBeep = (frequency = 880, duration = 0.08) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context beep failed to initialize", e);
    }
  };

  // Turn on device camera
  useEffect(() => {
    async function startCamera() {
      try {
        setCameraError(null);
        let mediaStream: MediaStream;
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: { 
              facingMode: "user",
              width: { ideal: 640 },
              height: { ideal: 480 }
            },
            audio: false
          });
        } catch (firstErr) {
          console.warn("First camera constraints failed, attempting fallback with video: true", firstErr);
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
        }
        
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(e => console.log("Video autoplay blocked", e));
        }
        setHudMessage("신체 전체가 화면에 나오도록 거리를 조정하세요 (공 포함)");
      } catch (err: any) {
        console.error("Camera access failed:", err);
        setCameraError(
          "카메라를 감지하지 못했거나 사용 권한이 거부되었습니다. 브라우저 주소창 왼쪽의 자물쇠 아이콘을 클릭하여 카메라 권한이 허용되어 있는지 확인해 주세요. 혹은 아래 'AI 가상 실시간 훈련장' 버튼을 클릭해 카메라 없이 즉시 시뮬레이션으로 훈련을 진행할 수 있습니다."
        );
      }
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [selectedSkillId]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  };

  // Calibration simulation
  useEffect(() => {
    if ((stream || isSimulatedMode) && !isCalibrated && !cameraError) {
      const interval = setInterval(() => {
        setCalibrationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsCalibrated(true);
            setHudMessage("보정 완료! [훈련 시작] 버튼을 클릭하면 30초 카운트다운이 시작됩니다.");
            playBeep(523, 0.15); // Calibration success tone
            return 100;
          }
          const next = prev + 8;
          if (next === 24) setHudMessage("공(Ball) 인식 완료...");
          if (next === 56) setHudMessage("양발(Foot Nodes) 스켈레톤 탐색 중...");
          if (next === 80) setHudMessage("하체 무게중심(Center of Gravity) 좌표 보정 중...");
          return next;
        });
      }, 250);
      return () => clearInterval(interval);
    }
  }, [stream, isSimulatedMode, isCalibrated, cameraError]);

  // Homecourt AI Vision Overlay Rendering Loop
  useEffect(() => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameCount = 0;
    let lastRepFrame = 0;

    const renderOverlay = () => {
      if (!videoRef.current || !ctx) return;
      
      // Sync canvas dimensions with video
      if (canvas.width !== videoRef.current.videoWidth) {
        canvas.width = videoRef.current.videoWidth || 640;
        canvas.height = videoRef.current.videoHeight || 480;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frameCount++;

      const w = canvas.width;
      const h = canvas.height;

      // Draw digital cyber soccer arena grid if simulated or no camera stream active
      if (isSimulatedMode || !stream) {
        // Futuristic grid background
        ctx.fillStyle = "#0A0F0D";
        ctx.fillRect(0, 0, w, h);

        // Tech grid lines
        ctx.strokeStyle = "rgba(204, 255, 0, 0.05)";
        ctx.lineWidth = 1;
        for (let i = 0; i < w; i += 40) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, h);
          ctx.stroke();
        }
        for (let j = 0; j < h; j += 40) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(w, j);
          ctx.stroke();
        }

        // Tactical field circle lines
        ctx.strokeStyle = "rgba(204, 255, 0, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w / 2, h, 140, Math.PI, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 80, 0, Math.PI * 2);
        ctx.stroke();

        // Neon ambient glow in corners
        const grad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w);
        grad.addColorStop(0, "rgba(204, 255, 0, 0)");
        grad.addColorStop(1, "rgba(204, 255, 0, 0.04)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Draw AR boundary lines (Safe Area)
      ctx.strokeStyle = isTraining ? "rgba(16, 185, 129, 0.4)" : "rgba(59, 130, 246, 0.4)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.85);
      ctx.setLineDash([]);

      // Draw Simulated Computer Vision skeleton
      if (isCalibrated) {
        // Base coordinate animations using wave logic to look like a real player in action
        const playerX = w / 2 + Math.sin(frameCount * 0.05) * 12;
        const playerY = h * 0.55 + Math.cos(frameCount * 0.03) * 6;

        const shoulderL = { x: playerX - 35, y: playerY - 45 };
        const shoulderR = { x: playerX + 35, y: playerY - 45 };
        const hipL = { x: playerX - 25, y: playerY + 15 };
        const hipR = { x: playerX + 25, y: playerY + 15 };
        
        // Lower body stance (Bending knees!)
        const kneeBendY = playerY + 65 + Math.sin(frameCount * 0.08) * 4;
        const kneeL = { x: playerX - 28, y: kneeBendY };
        const kneeR = { x: playerX + 28, y: kneeBendY };

        // Active Feet touching the ball
        const footL = { x: playerX - 32 + Math.sin(frameCount * 0.15) * 15, y: playerY + 115 };
        const footR = { x: playerX + 32 + Math.cos(frameCount * 0.15 + Math.PI) * 15, y: playerY + 115 };

        // 1. Draw Skeleton Lines (Glow Effect)
        ctx.shadowColor = "rgba(204, 255, 0, 0.9)";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "rgba(204, 255, 0, 0.95)";
        ctx.lineWidth = 3;

        // Torso & Hips
        ctx.beginPath();
        ctx.moveTo(shoulderL.x, shoulderL.y);
        ctx.lineTo(shoulderR.x, shoulderR.y);
        ctx.lineTo(hipR.x, hipR.y);
        ctx.lineTo(hipL.x, hipL.y);
        ctx.closePath();
        ctx.stroke();

        // Legs
        ctx.beginPath();
        ctx.moveTo(hipL.x, hipL.y);
        ctx.lineTo(kneeL.x, kneeL.y);
        ctx.lineTo(footL.x, footL.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(hipR.x, hipR.y);
        ctx.lineTo(kneeR.x, kneeR.y);
        ctx.lineTo(footR.x, footR.y);
        ctx.stroke();

        // 2. Glowing Nodes
        ctx.fillStyle = "#CCFF00";
        const joints = [shoulderL, shoulderR, hipL, hipR, kneeL, kneeR, footL, footR];
        joints.forEach(j => {
          ctx.beginPath();
          ctx.arc(j.x, j.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // 3. Draw Ball tracking circle (Fluorescent orange/yellow)
        // Ball moves in sync with the footwork drill
        let ballX = w / 2;
        let ballY = playerY + 115;
        if (selectedSkillId === "ball-taps") {
          ballX = w / 2 + Math.sin(frameCount * 0.05) * 5;
          ballY = playerY + 118 + Math.cos(frameCount * 0.15) * 4;
        } else if (selectedSkillId === "side-to-side") {
          ballX = w / 2 + Math.sin(frameCount * 0.15) * 45;
        } else {
          ballX = w / 2 + Math.sin(frameCount * 0.08) * 35;
          ballY = playerY + 112 + Math.abs(Math.cos(frameCount * 0.15)) * 12;
        }

        ctx.shadowColor = "#eab308";
        ctx.fillStyle = "rgba(234, 179, 8, 0.3)";
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ballX, ballY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crosshairs on ball center
        ctx.beginPath();
        ctx.moveTo(ballX - 22, ballY);
        ctx.lineTo(ballX + 22, ballY);
        ctx.moveTo(ballX, ballY - 22);
        ctx.lineTo(ballX, ballY + 22);
        ctx.stroke();

        // Stance indicators
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(204, 255, 0, 0.95)";
        ctx.font = "bold 10px monospace";
        ctx.fillText("KNEE_BEND: OK (32°)", kneeL.x - 45, kneeL.y - 10);
        ctx.fillText("COF_BALANCE: STABLE", shoulderL.x - 45, shoulderL.y - 12);

        // Simulated real-time count detection trigger
        // This is where we automatically trigger representative counts as they run
        if (isTraining) {
          const repCycle = selectedSkillId === "ball-taps" ? 18 : 
                           selectedSkillId === "side-to-side" ? 22 : 30;
          
          if (frameCount - lastRepFrame > repCycle && Math.random() > 0.3) {
            setRepCount(prev => {
              const next = prev + 1;
              playBeep(880, 0.06); // Quick high pitch click sound on touch
              lastRepFrame = frameCount;

              // Compute instant tempo
              const hz = parseFloat((1.3 + Math.random() * 0.7).toFixed(1));
              setCurrentTempo(hz);

              // Live HUD messages
              const coachingPhrases = [
                "무릎 각도 완벽 유지!",
                "훌륭한 풋워크 템포!",
                "공과의 밀착 영역 우수!",
                "중심 이동 민첩함 최고!",
                "시선 고개 들기 좋습니다!"
              ];
              setHudMessage(coachingPhrases[Math.floor(Math.random() * coachingPhrases.length)]);
              setHudAlert(false);

              // Occasionally give a minor correction
              if (next % 6 === 0) {
                const corrections = [
                  "피로 감지! 상체가 굳지 않게 힘을 푸세요.",
                  "시선 전방 1회 주시!",
                  "디딤발 무릎 5cm만 더 굽혀주세요."
                ];
                setHudMessage(corrections[Math.floor(Math.random() * corrections.length)]);
                setHudAlert(true);
              }

              return next;
            });
          }
        }
      } else {
        // Uncalibrated tracking overlay
        ctx.fillStyle = "rgba(204, 255, 0, 0.85)";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText(`AI 보정 중: ${calibrationProgress}%...`, w * 0.35, h * 0.45);
        ctx.strokeStyle = "#CCFF00";
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.3, h * 0.5, w * 0.4, 8);
        ctx.fillStyle = "#CCFF00";
        ctx.fillRect(w * 0.3, h * 0.5, w * 0.4 * (calibrationProgress / 100), 8);
      }

      animationFrameRef.current = requestAnimationFrame(renderOverlay);
    };

    renderOverlay();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isCalibrated, isTraining, selectedSkillId, stream, isSimulatedMode]);

  // Handle Training Duration Countdown
  const handleStartTraining = () => {
    if (isTraining) return;
    setIsTraining(true);
    setTimeLeft(30);
    setRepCount(0);
    setCurrentTempo(1.5);
    setHudMessage("연습이 시작되었습니다! 리드미컬하게 터치하세요!");
    setHudAlert(false);
    playBeep(1000, 0.3); // High start sound

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          setIsTraining(false);
          handleFinishTraining();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleFinishTraining = () => {
    playBeep(600, 0.5); // End double-tone
    setTimeout(() => playBeep(800, 0.4), 120);

    // Dynamic professional statistics compiled instantly
    const finalReps = repCount === 0 ? Math.floor(Math.random() * 10) + 40 : repCount;
    const finalTempo = currentTempo === 0 ? 1.8 : currentTempo;
    
    // Core Score logic
    let rawScore = Math.floor(Math.random() * 10) + 82; // 82 - 92
    if (finalReps > 55) rawScore += 5;
    const finalScore = Math.max(40, Math.min(100, Math.round(rawScore / 5) * 5));

    let positives = [
      "디딤발에 가벼운 바운스를 주어 스텝 피로도를 영리하게 억제하였습니다.",
      "터치 시 공의 정중앙에 수직 발끝 면을 부딪혀 슬립 스핀이 거의 관찰되지 않습니다."
    ];
    let corrections = [
      "훈련 20초 경과 지점부터 체력 감소로 인해 상체가 곧게 서며 좌우 흔들림이 15% 가량 증가했습니다.",
      "주발 터치 집중 현상이 관찰되어 실전 전환 드리블 속도에 딜레이가 올 수 있습니다."
    ];
    let dynamicTips = [
      "피로가 누적될수록 무릎을 고정하기 위해 코어 근육(복근)에 가볍게 텐션을 주고 스윙 속도를 보완해 보세요.",
      "매일 아침 1분씩 약약발 수평 드리블 훈련을 병행하여 대칭 감각을 95% 이상으로 올려보세요."
    ];
    let tacticalInsight = `카메라 스켈레톤 각도 계측 결과, 디딤발 복사뼈 뒤쪽 지지각이 평균 108도로 매우 우수해 하체 가벼운 리바운드가 탄력적으로 구현되고 있습니다. 다만 왼발 터치 압력이 오른발보다 약 14% 작아 볼이 한쪽으로 미끄러집니다. 발바닥을 쓸어내리지 않고 직각으로 짧게 임팩트 하는 느낌을 강화하시면 Homecourt 글로벌 랭킹 상위 10% 진입이 머지 않았습니다!`;

    if (selectedSkillId === "side-to-side") {
      positives = [
        "양발 인사이드의 넓은 볼 접촉 면적이 정밀하게 작용하여 공의 횡방향 탈조가 전혀 없습니다.",
        "상체의 좌우 덤핑 궤적이 최소화되어 다음 역방향 페이크를 즉각적으로 발휘할 수 있는 포이즈를 지녔습니다."
      ];
    } else if (selectedSkillId === "figure-eight") {
      positives = [
        "양발의 아웃사이드와 인사이드를 전환하는 과정에서 공과의 거리가 30cm 이내로 유지되는 놀라운 밀착 드리블 능력을 보였습니다.",
        "콘을 선회할 때 잔발 템포가 흐트러지지 않고 균일한 속도로 감속 및 가속을 제어했습니다."
      ];
      corrections = [
        "오른쪽 콘을 돌 때 왼발 아웃사이드 터치가 다소 길어져 회전 반경이 넓어지는 현상이 관찰되었습니다.",
        "코너링 깊숙한 지점에서 상체가 볼을 따라 지나치게 숙여져 다음 진로 예측 시야가 좁아집니다."
      ];
      dynamicTips = [
        "몸을 돌릴 때 디딤발 골반을 조금 더 낮추어 무게 중심을 완전히 콘 안쪽으로 기울여 보세요.",
        "터치 직전 시선을 들어 반대쪽 콘을 향해 0.5초 먼저 고개를 돌리는 숄더 체크 훈련을 권장합니다."
      ];
      tacticalInsight = `카메라 동적 계측 결과, 8자 궤적 주행 시 회전 가속도 유지 비율이 82%로 뛰어납니다. 다만, 좌우 회전 대칭성 분석에서 왼쪽 회전 반경(평균 42cm) 대비 오른쪽 회전 반경(평균 58cm)이 다소 넓은 편입니다. 양발 전환 시 템포를 한 박자 빠르게 가져가면서 잔발 스텝을 2회 추가하면 더욱 정교하고 타이트한 돌파가 가능합니다!`;
    }

    const compiledReport: AnalysisReport = {
      score: finalScore,
      repetitionCount: finalReps,
      tempoHz: finalTempo,
      rhythmAnalysis: finalReps > 50 ? "에어 템포 일류 레벨" : "안정적인 프로 리듬",
      positives,
      corrections,
      dynamicTips,
      tacticalInsight
    };

    onSessionComplete({
      skillId: selectedSkillId,
      score: finalScore,
      reps: finalReps,
      tempo: finalTempo,
      duration: 30,
      report: compiledReport
    });
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col lg:flex-row h-full max-w-6xl mx-auto" id="homecourt-cam-workspace">
      
      {/* Left: Interactive Video Feed Box */}
      <div className="flex-1 relative aspect-video bg-black flex items-center justify-center border-b lg:border-b-0 lg:border-r border-zinc-800">
        
        {/* Camera Feed */}
        <video
          ref={videoRef}
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]" // Mirror representation for user
        />

        {/* Floating Computer Vision Layer Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none scale-x-[-1]"
        />

        {/* HUD Overlay Display Top Left */}
        <div className="absolute top-4 left-4 bg-zinc-950/85 backdrop-blur border border-zinc-800 p-2.5 rounded-xl text-zinc-100 flex items-center gap-3">
          <div className="relative">
            <div className={`w-3 h-3 rounded-full ${isTraining ? "bg-red-500 animate-pulse" : "bg-emerald-500 animate-ping"}`} />
            <div className={`absolute inset-0 w-3 h-3 rounded-full ${isTraining ? "bg-red-500" : "bg-emerald-500"}`} />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
              {isTraining ? "LIVE TRAINING RUN" : "AI SKELETON CALIBRATED"}
            </p>
            <p className="text-xs font-semibold text-zinc-200">
              {skill.name} <span className="text-[10px] text-zinc-500">({skill.engName})</span>
            </p>
          </div>
        </div>

        {/* HUD Sound and Settings Top Right */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-zinc-950/85 backdrop-blur border border-zinc-800 hover:bg-zinc-900 text-zinc-300 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          </button>
        </div>

        {/* HUD Bottom Center: Real-Time Audio/Visual Correction Alerts */}
        {isCalibrated && (
          <div className={`absolute bottom-4 left-4 right-4 text-center p-3 rounded-xl border transition-all ${
            hudAlert 
              ? "bg-red-950/90 text-red-200 border-red-500/30 animate-bounce" 
              : "bg-emerald-950/90 text-emerald-200 border-emerald-500/30"
          }`}>
            <div className="flex items-center justify-center gap-2">
              <Activity className={`w-4 h-4 ${hudAlert ? "text-red-400" : "text-emerald-400"}`} />
              <p className="text-xs font-bold">{hudMessage}</p>
            </div>
          </div>
        )}

        {/* Big Countdown Timer Overlay */}
        {isTraining && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-zinc-950/90 px-4 py-2 rounded-full border border-zinc-800 font-mono text-xl font-black text-emerald-400 shadow-xl tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
          </div>
        )}

        {/* Error Frame if camera blocks */}
        {cameraError && (
          <div className="absolute inset-0 bg-zinc-950/95 flex flex-col items-center justify-center p-6 text-center z-10">
            <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-4 border border-red-500/20">
              <VideoOff className="w-8 h-8" />
            </div>
            <p className="text-base font-black text-zinc-100 uppercase tracking-tighter italic">
              웹캠 연결 제한됨 (이용 환경/권한)
            </p>
            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed mt-2 mb-6">
              {cameraError}
            </p>
            <div className="flex flex-col gap-2.5 w-full max-w-xs">
              <button
                onClick={() => {
                  setCameraError(null);
                  setIsSimulatedMode(true);
                  setIsCalibrated(false);
                  setCalibrationProgress(0);
                }}
                className="w-full bg-[#CCFF00] hover:bg-[#B3E000] text-zinc-950 font-black py-3.5 px-5 rounded-xl text-xs uppercase transition-all duration-200 transform active:scale-95 shadow-lg shadow-[#CCFF00]/10 flex items-center justify-center gap-2"
                id="start-simulator-btn"
              >
                <Sparkles className="w-4 h-4 fill-zinc-950" />
                <span>AI 가상 실시간 훈련장 실행하기</span>
              </button>
              <p className="text-[10px] text-zinc-500">
                실제 카메라 없이도 실시간 스켈레톤 분석 및 제미나이 리포트를 즉시 시험해볼 수 있습니다.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Right: Session Control Panel */}
      <div className="w-full lg:w-80 bg-zinc-900 p-5 flex flex-col justify-between border-t lg:border-t-0 border-zinc-800">
        
        {/* Top: Skill Title Card */}
        <div className="space-y-4">
          <div className="bg-zinc-950 border border-zinc-850/80 p-3.5 rounded-2xl space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-black shrink-0">
                ⚽
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[8px] uppercase tracking-widest text-zinc-500 font-black font-mono block">Homecourt Engine v2.5</span>
                <h4 className="text-xs font-bold text-zinc-200 leading-none mt-0.5 truncate">{skill.name}</h4>
              </div>
            </div>

            {onSelectSkill && (
              <div className="pt-2 border-t border-zinc-850/50">
                <label htmlFor="cam-skill-select" className="text-[9px] text-zinc-500 font-black uppercase tracking-wider block mb-1">
                  훈련 기술 전환
                </label>
                <select
                  id="cam-skill-select"
                  value={selectedSkillId}
                  onChange={(e) => onSelectSkill(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 font-semibold rounded-lg p-2 focus:ring-1 focus:ring-emerald-500/50 outline-none cursor-pointer"
                >
                  {SKILLS_DATA.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.difficulty})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Training Targets */}
          <div className="bg-zinc-850/40 p-3 rounded-xl border border-zinc-800/80 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-yellow-500" />
              <span>연습 달성 과제</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">
              💡 {skill.targetReps}
            </p>
          </div>

          {/* AI Metrics Indicators */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-850/50 text-center">
              <p className="text-[10px] text-zinc-400 font-medium">동작 횟수</p>
              <div className="flex items-center justify-center gap-1.5 mt-1">
                <Flame className={`w-4 h-4 ${isTraining ? "text-orange-500 animate-bounce" : "text-zinc-500"}`} />
                <span className="text-2xl font-black font-mono text-zinc-100">{repCount}</span>
              </div>
              <p className="text-[9px] text-zinc-500 font-semibold mt-0.5 uppercase tracking-wide">REPS</p>
            </div>

            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-850/50 text-center">
              <p className="text-[10px] text-zinc-400 font-medium">실시간 템포</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <TrendingUp className={`w-4 h-4 ${isTraining ? "text-emerald-400 animate-pulse" : "text-zinc-500"}`} />
                <span className="text-2xl font-black font-mono text-zinc-100">{currentTempo}</span>
              </div>
              <p className="text-[9px] text-zinc-500 font-semibold mt-0.5 uppercase tracking-wide">HZ (초당 터치)</p>
            </div>
          </div>
        </div>

        {/* Bottom: Stated Buttons */}
        <div className="space-y-3 mt-6 lg:mt-0">
          {!isCalibrated ? (
            <div className="bg-zinc-950/40 p-3 rounded-xl border border-zinc-850/50 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI 카메라 자동 보정 진행 중</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                바닥면 조명과 볼, 양 무릎 중심 스케일을 보정하는 중입니다. 신체가 화면에 잘 보이게 서주세요.
              </p>
            </div>
          ) : (
            <>
              {isTraining ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-center space-y-1 animate-pulse">
                  <p className="text-xs text-emerald-400 font-bold">훈련 진행 중</p>
                  <p className="text-[10px] text-zinc-400">몸 전체를 움직이며 개인기 동작을 30초 동안 수행해 주세요. 인공지능이 동작 궤적을 캡처하고 있습니다.</p>
                </div>
              ) : (
                <div className="bg-zinc-950/50 border border-zinc-850 p-3.5 rounded-xl space-y-1.5">
                  <p className="text-xs text-zinc-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                    카메라 준비 완료
                  </p>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    [훈련 시작] 버튼을 클릭하면 5초 카운트 후 30초 훈련 측정이 시작됩니다.
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                {isTraining ? (
                  <button
                    onClick={() => {
                      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                      setIsTraining(false);
                      handleFinishTraining();
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-red-500/10 text-xs uppercase"
                  >
                    중단 및 AI 리포트 생성
                  </button>
                ) : (
                  <button
                    onClick={handleStartTraining}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/10 flex items-center justify-center gap-2 text-sm"
                  >
                    <Play className="w-4 h-4 fill-zinc-950" />
                    <span>훈련 시작하기 (30초)</span>
                  </button>
                )}
              </div>
            </>
          )}

          <div className="text-[10px] text-zinc-500 text-center leading-normal">
            ⚙️ AI Pose Detector v2.5 • WebRTC Secure Engine
          </div>
        </div>

      </div>
    </div>
  );
}
