import { Skill } from "./types";

export const SKILLS_DATA: Skill[] = [
  {
    id: "ball-taps",
    name: "제자리 볼탭",
    engName: "Ball Taps",
    category: "control",
    difficulty: "초급",
    description: "양발의 발끝 앞코 부분을 활용하여 제자리에서 번갈아가며 공의 상단을 가볍게 터치하며 리듬감을 익히는 핵심 볼 감각 훈련입니다.",
    videoUrl: "https://youtube.com/shorts/3MQfDzUPPss?si=GM7jXtbgFVhFC2Ve",
    targetReps: "30초 내 50회 이상 터치",
    coachingPoints: [
      "디딤발을 뒤꿈치 대신 앞꿈치(까치발)로 디디며 탄성 가득하게 제자리에서 가볍게 바운스를 줍니다.",
      "공을 발바닥 전체로 '누르는' 것이 아닌, 가볍게 '스쳐 만지는' 느낌으로 속도를 조절하세요.",
      "공만 바라보지 않고 시선을 정면과 번갈아 보는 헤드업(Head-up) 습관을 들이세요."
    ],
    tips: [
      "초보자는 공을 정지시켜두고 리듬에 맞춰 가벼운 탭부터 시작하세요.",
      "익숙해지면 공을 좌우나 앞뒤로 미세하게 움직이면서 탭 템포를 유지하세요."
    ],
    duration: 30
  },
  {
    id: "side-to-side",
    name: "인사이드 투 인사이드",
    engName: "Side to Side",
    category: "control",
    difficulty: "초급",
    description: "양발 인사이드(발 안쪽 넓은 면)를 이용해 공을 좌우로 좁고 부드럽게 전달하는 기본 드리블 기술로, 볼 소유력을 극대화합니다.",
    videoUrl: "https://youtube.com/shorts/7O5rBH5FjnE?si=CQI_bFj4m7wml1ke",
    targetReps: "30초 내 60회 이상 패스",
    coachingPoints: [
      "허리를 가볍게 숙여 무게중심을 낮추고 양 팔을 벌려 신체 밸런스를 견고히 합니다.",
      "발등이나 발코가 아닌, 복사뼈 아래 넓은 인사이드 정중앙으로 볼의 옆면을 가볍게 툭툭 밉니다.",
      "터치와 동시에 반대쪽 디딤발도 가볍게 점프해 주어야 양발 리듬이 꼬이지 않습니다."
    ],
    tips: [
      "공이 정면에서 이탈하지 않도록 좌우 대칭인 강도로 밀어주는 정교함이 관건입니다.",
      "템포 소리가 일정하게 '탁, 탁, 탁, 탁' 나도록 매트로놈 박자를 상상하며 조절하세요."
    ],
    duration: 30
  },
  {
    id: "outside-touch",
    name: "아웃사이드-인사이드 컷 (반대로도 가능)",
    engName: "Outside-Inside Cut",
    category: "dribble",
    difficulty: "중급",
    description: "같은 발의 아웃사이드로 공을 바깥쪽으로 치는 척 페인팅을 준 후, 곧바로 인사이드로 꺾어 상대 수비를 순식간에 벗겨내는 급격한 스피드 전환 기술입니다.",
    videoUrl: "https://youtu.be/r6JPzhZ_SdY?si=jmYO9ZJsTp1xHAbu",
    targetReps: "30초 내 15세트 이상 성공",
    coachingPoints: [
      "아웃사이드 터치 시 골반과 상체를 터치 방향으로 완전히 쏟아 수비수에게 페이크 모션을 줍니다.",
      "공을 친 발이 땅에 닿기 전에 신속하게 인사이드 각도를 만들어 볼을 안쪽으로 낚아채 오세요.",
      "인사이드로 공을 당길 때 디딤발의 체중 이동이 즉시 이루어지며 가속해야 합니다."
    ],
    tips: [
      "아웃사이드 터치가 너무 길면 인사이드로 회수하기 힘드니, 자신의 어깨 너비 정도로만 짧고 날카롭게 쳐내세요.",
      "상체의 숄더 페인트(Shoulder Feint)와 결합하면 수비 속임 효과가 극대화됩니다."
    ],
    duration: 30
  },
  {
    id: "dribble",
    name: "지그재그 콘 드리블",
    engName: "Zig-zag Cone Dribbling",
    category: "agility",
    difficulty: "중급",
    description: "촘촘하게 배치된 장애물(콘) 사이를 인사이드와 아웃사이드를 번갈아 사용해 신속하게 지그재그로 통과하는 민첩성 향상 복합 훈련입니다.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-soccer-player-doing-dribbles-through-cones-40286-large.mp4",
    targetReps: "콘 5개 왕복 20초 이내 돌파",
    coachingPoints: [
      "코너를 돌 때는 공과 수비수 사이에 내 몸을 집어넣는다는 느낌으로 쉴딩 스탠스를 취합니다.",
      "콘에 가까워질수록 보폭을 미세하게(잔발 스텝) 줄여 세밀하게 제어하세요.",
      "회전한 후 첫 번째 터치에서 강한 킥 스텝으로 순식간에 속도를 폭발시켜 빠져나가야 합니다."
    ],
    tips: [
      "처음에는 콘의 간격을 넓게(1.5m) 설정하여 궤적을 익히고, 점차 좁은 공간(80cm)으로 좁혀 나가세요.",
      "양발을 모두 사용(오른발 아웃-인 후 왼발 아웃-인)하는 콤보 드리블로 응용 연습하십시오."
    ],
    duration: 30
  },
  {
    id: "figure-eight",
    name: "8자 드리블",
    engName: "Figure 8 Dribbling",
    category: "dribble",
    difficulty: "중급",
    description: "두 개의 콘 사이를 8자 모양 궤적으로 도는 민첩성 및 볼 제어 복합 훈련으로, 좁은 공간에서의 방향 전환 능력을 높여줍니다.",
    videoUrl: "https://youtube.com/shorts/vJM-f85Cqdc?si=kmozL0Dr492a1Kbp",
    targetReps: "30초 내 3회 이상 완주",
    coachingPoints: [
      "디딤발의 잔발 스텝을 잘게 가져가며 몸의 중심을 낮추고 민첩하게 방향을 회전합니다.",
      "코너를 돌 때는 아웃사이드로 세밀하게 깎아 터치하고, 안쪽으로 진입할 때는 인사이드를 부드럽게 씁니다.",
      "시선은 볼에만 고정하지 말고, 다음 회전 지점의 콘을 미리 응시하는 헤드업을 유지하세요."
    ],
    tips: [
      "처음에는 콘의 간격을 약 2m로 벌려 부드러운 8자 궤적을 만들고 점차 간격을 좁혀 정교함을 올리세요.",
      "양발 아웃사이드와 인사이드를 고루 사용하는 대칭 제어를 통해 숙련도를 극한으로 향상시키십시오."
    ],
    duration: 30
  }
];
