import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const ui = {
  heroTitle: document.getElementById('hero-title'),
  heroLead: document.getElementById('hero-lead'),
  languageToggle: document.getElementById('language-toggle'),
  lessonStepBadge: document.getElementById('lesson-step-badge'),
  lessonTitle: document.getElementById('lesson-title'),
  lessonObjective: document.getElementById('lesson-objective'),
  lessonCopy: document.getElementById('lesson-copy'),
  lessonTakeaway: document.getElementById('lesson-takeaway'),
  prevStep: document.getElementById('prev-step'),
  nextStep: document.getElementById('next-step'),
  formulaTitle: document.getElementById('formula-title'),
  formulaBody: document.getElementById('formula-body'),
  controlsTitle: document.getElementById('controls-title'),
  controlsNote: document.getElementById('controls-note'),
  pointsLabel: document.getElementById('points-label'),
  pointCount: document.getElementById('point-count'),
  pointCountValue: document.getElementById('point-count-value'),
  noiseLabel: document.getElementById('noise-label'),
  noiseLevel: document.getElementById('noise-level'),
  noiseLevelValue: document.getElementById('noise-level-value'),
  planeDistanceLabel: document.getElementById('plane-distance-label'),
  planeDistance: document.getElementById('plane-distance'),
  planeDistanceValue: document.getElementById('plane-distance-value'),
  planarToggle: document.getElementById('planar-toggle'),
  planarLabel: document.getElementById('planar-label'),
  spinToggle: document.getElementById('spin-toggle'),
  metricUnknownsLabel: document.getElementById('metric-unknowns-label'),
  metricUnknownsValue: document.getElementById('metric-unknowns-value'),
  metricEquationsLabel: document.getElementById('metric-equations-label'),
  metricEquationsValue: document.getElementById('metric-equations-value'),
  metricStabilityLabel: document.getElementById('metric-stability-label'),
  metricStabilityValue: document.getElementById('metric-stability-value'),
  metricQualityLabel: document.getElementById('metric-quality-label'),
  metricQualityValue: document.getElementById('metric-quality-value'),
  timeline: document.getElementById('timeline'),
  stageTitle: document.getElementById('stage-title'),
  stageDescription: document.getElementById('stage-description'),
  statusPill: document.getElementById('status-pill'),
  statusTitle: document.getElementById('status-title'),
  statusList: document.getElementById('status-list'),
  legendTitle: document.getElementById('legend-title'),
  legendPoints: document.getElementById('legend-points'),
  legendRays: document.getElementById('legend-rays'),
  legendCamera: document.getElementById('legend-camera'),
  legendProjection: document.getElementById('legend-projection'),
  conceptTitle: document.getElementById('concept-title'),
  conceptBody: document.getElementById('concept-body'),
  warningTitle: document.getElementById('warning-title'),
  warningBody: document.getElementById('warning-body'),
  canvas: document.getElementById('canvas'),
  hoverCard: document.getElementById('hover-card'),
  hoverTitle: document.getElementById('hover-title'),
  hoverBody: document.getElementById('hover-body'),
};

const course = {
  zhTW: {
    heroTitle: 'DLT 互動教學頁',
    heroLead: '從已知 3D 控制點與 2D 像點對應，逐步走到投影矩陣 P，再拆成相機內參與外參。',
    heroSummaryTitle: '這頁課程的核心',
    heroSummary: [
      '把「相機校正流程」拆成可操作的六個章節，而不是把公式堆滿。',
      '左側是推導與任務，右側是相機、影像平面、控制點與投影的即時示意。',
      '控制點數量、共平面退化、像點雜訊三個互動，對應 DLT 的三個核心條件。',
    ],
    controlsTitle: '互動實驗',
    controlsNote: '先看步驟，再調整控制點數量、影像雜訊與共平面條件，觀察 DLT 能否穩定解出。',
    pointsLabel: '控制點數量',
    noiseLabel: '影像量測雜訊',
    planeDistanceLabel: '影像平面距離',
    planarLabel: '把控制點壓到同一平面',
    spinTogglePause: '暫停場景',
    spinToggleResume: '恢復旋轉',
    metricUnknownsLabel: '未知自由度',
    metricEquationsLabel: '觀測方程數',
    metricStabilityLabel: '幾何穩定性',
    metricQualityLabel: '預期解品質',
    legendTitle: '視覺圖例',
    legendPoints: '紅點：3D 控制點',
    legendRays: '青線：投影射線',
    legendCamera: '黃框：相機與影像平面',
    legendProjection: '綠點：投影後的像點',
    statusTitle: '目前狀態',
    conceptTitle: '你現在應該看懂什麼',
    warningTitle: '這一步的風險',
    prevLabel: '上一章',
    nextLabel: '下一章',
    statusPillReady: '可直接估計',
    statusPillFew: '資訊不足',
    statusPillPlanar: '共平面退化',
    stabilityStrong: '良好',
    stabilityWeak: '不足',
    stabilityPlanar: '退化',
    qualityHigh: '高',
    qualityMedium: '中',
    qualityLow: '低',
    steps: [
      {
        short: '問題定義',
        title: 'DLT 要解的是哪一件事？',
        objective: '已知世界中的 3D 控制點 X 與影像中的 2D 對應點 x，目標是估計投影矩陣 P，進而回推出相機內參與外參。',
        body: [
          'DLT 的任務不只是相機定位，而是同時估計 calibration matrix K 與相機姿態。',
          '這不是只有外方位的 spatial resection，而是同時估計五個 intrinsic 與六個 extrinsic，自由度合計 11。',
        ],
        takeaway: '把 DLT 當成「由點對應恢復相機」的入口，會比把它當成一大串公式更容易理解。',
        formulaTitle: '核心方程',
        formula: `
          <p>DLT 的起點就是齊次投影關係：</p>
          <p>$$x = P X$$</p>
          <p>其中 $x \\in \\mathbb{P}^2$、$X \\in \\mathbb{P}^3$，而 $P$ 是 $3 \\times 4$ 的投影矩陣。</p>
        `,
        stageTitle: '從控制點到相機參數',
        stageDescription: '右側先看到整個問題版圖：世界座標中的紅色控制點、相機、影像平面，以及它們之間的關係。',
        conceptBody: '本章只需要抓住一件事：已知的是 3D 點與 2D 點的對應，未知的是把兩者連起來的整個相機模型。',
        warningBody: '如果一開始就把公式展太細，使用者會看不到問題主軸。這一頁應該先建立任務感，而不是先推矩陣。',
        statusLines: [
          ['已知', '3D 控制點座標與 2D 像點對應'],
          ['未知', '投影矩陣 P 與相機參數'],
          ['目標', '建立世界到影像的完整映射'],
        ],
      },
      {
        short: '投影模型',
        title: '3D 點如何投影到影像平面？',
        objective: '把抽象的 x = PX 變成幾何畫面：相機中心、影像平面、投影射線與像點位置。',
        body: [
          '這是一個透視投影模型。每一個世界點都沿著一條射線穿過投影中心，落到影像平面上。',
          'P 不是神祕矩陣，而是把內參與外參包起來的緊湊映射。先在幾何上理解它，公式才不會變成純符號操作。',
        ],
        takeaway: '先把 x = PX 看成幾何投影，再去接受後面的線性化，學習曲線會順很多。',
        formulaTitle: '幾何與矩陣如何連起來',
        formula: `
          <p>投影矩陣可拆成：</p>
          <p>$$P = K[R \\mid t]$$</p>
          <p>$K$ 收納內參，$R, t$ 收納相機姿態與位置。DLT 先估計整體的 $P$，再往回拆。</p>
        `,
        stageTitle: '透視投影的幾何關係',
        stageDescription: '這一步會強化投影射線與影像平面，讓使用者看到 3D 點如何變成綠色像點。',
        conceptBody: '投影不是單獨的旋轉或平移，而是內參與外參一起作用的結果。這正是 DLT 為什麼先估 P 的原因。',
        warningBody: '如果只講 K、R、t 而不給幾何畫面，很多人會以為這只是線代拆解，忽略了它本質上是投影問題。',
        statusLines: [
          ['相機中心', '所有投影射線都穿過同一個中心'],
          ['影像平面', '綠色像點落在固定平面上'],
          ['整體模型', 'P 把幾何與校正參數綁在一起'],
        ],
      },
      {
        short: '最少點數',
        title: '為什麼至少要 6 個控制點？',
        objective: '把「11 個未知數、每點提供 2 個方程」這件事做成可直接操作的數量感。',
        body: [
          '這裡有一個關鍵觀念切換：每一個點對應，最終只提供兩條獨立觀測方程。',
          '因此若要解 11 個自由度，至少要有 6 點——5 點只給出 10 條方程，資訊還不夠。',
        ],
        takeaway: '6 點不是記憶題，而是由未知數與觀測數量直接推導出來的下限。',
        formulaTitle: '最小觀測數量',
        formula: `
          <p>DLT 估計的未知自由度為：</p>
          <p>$$11 = 5\\text{ intrinsics} + 6\\text{ extrinsics}$$</p>
          <p>每個控制點提供兩條方程，因此至少需要：</p>
          <p>$$\\left\\lceil\\frac{11}{2}\\right\\rceil = 6$$</p>
        `,
        stageTitle: '點數與方程數的門檻',
        stageDescription: '拖動控制點數量時，指標會即時更新。少於 6 點時，頁面會明確標示資訊不足。',
        conceptBody: '這裡的互動不只是展示數字，而是要建立「幾個點才足夠」的直覺，這比背結論更重要。',
        warningBody: '有足夠方程不代表一定穩。這一步只保證理論上有機會解，不保證數值上穩定。',
        statusLines: [
          ['未知數', '固定為 11 個自由度'],
          ['每點貢獻', '2 條觀測方程'],
          ['下限', '6 點才開始有可解性'],
        ],
      },
      {
        short: '建立 M',
        title: '如何把投影問題寫成線性系統？',
        objective: '把每個點產生的兩條方程組成矩陣 M，讓使用者理解為什麼最後會得到 Mp = 0。',
        body: [
          '把 P 展成一個 12 維向量 p，再把每個點對應轉成兩列線性方程。',
          '當所有控制點堆起來之後，就形成矩陣 M。重點不是死背每列係數，而是理解每個點都在為同一個 p 提供限制。',
        ],
        takeaway: '每個控制點不是孤立存在，而是在共同約束同一個投影矩陣。',
        formulaTitle: '線性系統的標準型',
        formula: `
          <p>將投影矩陣向量化後，可把所有點對應整理成：</p>
          <p>$$M p = 0$$</p>
          <p>其中 $p$ 是 $P$ 的 12 個元素所組成的向量，而每個控制點會在 $M$ 中增加兩列。</p>
        `,
        stageTitle: '每一個點都在填滿矩陣 M',
        stageDescription: '右側不再只是看幾何，而是把射線與像點理解成資料來源：每增加一個點，就多兩列可用方程。',
        conceptBody: '對學習者來說，最關鍵的是把「點」和「矩陣列」建立關聯。這會讓後面的 SVD 不再像跳步。',
        warningBody: '如果這裡只貼完整展開式，使用者很容易陷在代數細節裡，卻不知道為什麼要組成 M。',
        statusLines: [
          ['輸入', '每個點都有一組 3D 與 2D 對應'],
          ['轉換', '每個點貢獻兩列到 M'],
          ['結果', '所有資料都集中成同一個齊次系統'],
        ],
      },
      {
        short: 'SVD 求 P',
        title: '怎麼從 M 找到投影矩陣 P？',
        objective: '說清楚 DLT 為什麼使用 SVD：它在找的是 M 的 null space，實務上取最小 singular value 對應向量。',
        body: [
          '對 M 做 SVD，取對應最小 singular value 的 singular vector，把它 reshape 回 3×4，就得到 P。',
          '不需要深入 SVD 的完整推導，只要掌握它的作用：找出最符合全部觀測資料的零空間方向。',
        ],
        takeaway: 'DLT 的吸引力在於它是直接解，不需要初始值；但也因此它沒有把量測不確定性完整建模進去。',
        formulaTitle: 'SVD 與 null space',
        formula: `
          <p>對矩陣 $M$ 進行奇異值分解：</p>
          <p>$$M = U\\Sigma V^T$$</p>
          <p>取最小 singular value 對應的向量 $v_{\\min}$，再重排成：</p>
          <p>$$P = \\text{reshape}(v_{\\min}, 3, 4)$$</p>
        `,
        stageTitle: '從觀測矩陣到投影矩陣',
        stageDescription: '這一章把視角從幾何轉向求解流程，突出「建 M → 做 SVD → 取得 P」這條管線。',
        conceptBody: '你不一定要在這裡完全掌握 SVD 細節，但應該清楚 DLT 在做的是直接線性估計，而不是迭代優化。',
        warningBody: '直接解通常是很好的起點，但在有雜訊時不一定是最佳終點。這正是為什麼很多流程會把 DLT 當初始化。',
        statusLines: [
          ['步驟一', '建立矩陣 M'],
          ['步驟二', '以 SVD 近似 null space'],
          ['步驟三', '把向量重排成投影矩陣 P'],
        ],
      },
      {
        short: '分解與限制',
        title: '如何從 P 拆回 K、R、t？哪些情況會失敗？',
        objective: '把 QR 分解、相機中心與共平面退化連成一個收尾，讓使用者知道 DLT 到哪裡結束、哪裡開始不穩。',
        body: [
          '若想把 P 拆回相機內外參，可以從 H 與 h 出發：先求相機中心，再對 H⁻¹ 做 QR 分解。',
          '實務上有一個關鍵限制：控制點若共平面，矩陣 M 會出現 rank deficiency，DLT 解會變得不穩。',
        ],
        takeaway: '教學頁的終點不應只是「解出 P」，而是讓使用者知道什麼時候能相信它、什麼時候必須警覺。',
        formulaTitle: '分解與退化',
        formula: `
          <p>若將 $P$ 拆成 $P = [H \\mid h]$，則相機中心可寫成：</p>
          <p>$$C = -H^{-1} h$$</p>
          <p>而對 $H^{-1}$ 做 QR 分解，可進一步分離出 $R$ 與 $K$。但若控制點近似共平面，$M$ 會接近 rank deficient。</p>
        `,
        stageTitle: '結果可解，不代表結果可信',
        stageDescription: '切換共平面模式後，右側會保留幾何示意，但狀態標示會明確告訴你：矩陣雖然能寫，解卻開始退化。',
        conceptBody: 'DLT 不只是演算法流程，還包含對幾何條件與解穩定性的工程判斷——這才是真正的應用核心。',
        warningBody: '共平面與高雜訊是最該被用戶親眼看到的風險。若頁面不示範這兩件事，教學會過度樂觀。',
        statusLines: [
          ['分解', '由 P 回推出 K、R、t'],
          ['退化', '控制點共平面會讓 M 降秩'],
          ['定位', 'DLT 是直接起點，不是統計最優終點'],
        ],
      },
    ],
  },
  en: {
    heroTitle: 'DLT Interactive Lesson',
    heroLead: 'Start from 3D control points and 2D image correspondences, estimate the projection matrix P, then unpack camera intrinsics and extrinsics.',
    heroSummaryTitle: 'What This Page Teaches',
    heroSummary: [
      'The camera-calibration workflow is broken into six interactive chapters — no equation dumps.',
      'The left side explains the reasoning; the right side visualizes the camera, image plane, control points, and projections live.',
      'Point count, planarity, and image noise each exercise a core condition of DLT.',
    ],
    controlsTitle: 'Interactive Experiments',
    controlsNote: 'Move through the lesson first, then vary point count, image noise, and planarity to see when DLT stays solvable and when it becomes fragile.',
    pointsLabel: 'Number of control points',
    noiseLabel: 'Image measurement noise',
    planeDistanceLabel: 'Image plane distance',
    planarLabel: 'Force all control points onto one plane',
    spinTogglePause: 'Pause Scene',
    spinToggleResume: 'Resume Scene',
    metricUnknownsLabel: 'Unknown DoF',
    metricEquationsLabel: 'Observation equations',
    metricStabilityLabel: 'Geometric stability',
    metricQualityLabel: 'Expected solution quality',
    legendTitle: 'Legend',
    legendPoints: 'Red: 3D control points',
    legendRays: 'Cyan: projection rays',
    legendCamera: 'Yellow: camera and image plane',
    legendProjection: 'Green: image observations',
    statusTitle: 'Current State',
    conceptTitle: 'What You Should Understand Here',
    warningTitle: 'Risk In This Step',
    prevLabel: 'Previous',
    nextLabel: 'Next',
    statusPillReady: 'Directly solvable',
    statusPillFew: 'Insufficient data',
    statusPillPlanar: 'Planar degeneracy',
    stabilityStrong: 'Strong',
    stabilityWeak: 'Weak',
    stabilityPlanar: 'Degenerate',
    qualityHigh: 'High',
    qualityMedium: 'Medium',
    qualityLow: 'Low',
    steps: [
      {
        short: 'Problem',
        title: 'What problem does DLT actually solve?',
        objective: 'Given 3D control points X and their 2D image correspondences x, estimate the projection matrix P and then recover camera intrinsics and extrinsics.',
        body: [
          'DLT does not only localize the camera — it also estimates the calibration matrix K at the same time.',
          'This is not just spatial resection. We solve for five intrinsic and six extrinsic parameters: 11 degrees of freedom in total.',
        ],
        takeaway: 'DLT makes more sense when framed as a camera-recovery pipeline rather than as a long list of formulas.',
        formulaTitle: 'Core equation',
        formula: `
          <p>The starting point is the homogeneous projection relation:</p>
          <p>$$x = P X$$</p>
          <p>Here $x \\in \\mathbb{P}^2$, $X \\in \\mathbb{P}^3$, and $P$ is the $3 \\times 4$ projection matrix.</p>
        `,
        stageTitle: 'From control points to camera parameters',
        stageDescription: 'The stage first shows the whole map of the problem: red world points, a camera, an image plane, and the relationship between them.',
        conceptBody: 'At this point, only one idea matters: the 3D-to-2D correspondences are known, while the full camera mapping is unknown.',
        warningBody: 'If the page opens with dense derivations, learners lose the task definition. Start with the mission, not the algebra.',
        statusLines: [
          ['Known', '3D control points and 2D image correspondences'],
          ['Unknown', 'Projection matrix P and camera parameters'],
          ['Goal', 'Recover the full mapping from world to image'],
        ],
      },
      {
        short: 'Projection',
        title: 'How does a 3D point land on the image plane?',
        objective: 'Turn the abstract x = PX relation into geometry: projection center, image plane, rays, and image observations.',
        body: [
          'This is a perspective camera model. Every world point travels along a ray through the projection center and lands on the image plane.',
          'P is not a mysterious matrix — it is simply the compact encoding of intrinsics and extrinsics. Understand the geometry first, and the algebra follows naturally.',
        ],
        takeaway: 'Once x = PX feels geometric, the later linearization becomes much easier to accept.',
        formulaTitle: 'Linking geometry to the matrix',
        formula: `
          <p>The projection matrix can be factorized as:</p>
          <p>$$P = K[R \\mid t]$$</p>
          <p>$K$ stores intrinsics and $R, t$ store pose. DLT estimates the combined $P$ first and then decomposes it.</p>
        `,
        stageTitle: 'Perspective projection in space',
        stageDescription: 'This step highlights projection rays and the image plane, so learners can literally see green image points arise from red 3D points.',
        conceptBody: 'Projection is not only rotation or translation. It is the combined effect of intrinsics and extrinsics, which is why DLT estimates P first.',
        warningBody: 'If you mention only K, R, and t without geometry, learners may see this as pure matrix algebra instead of a projection problem.',
        statusLines: [
          ['Camera center', 'All rays pass through one center'],
          ['Image plane', 'Green observations live on one plane'],
          ['Unified model', 'P combines geometry and calibration'],
        ],
      },
      {
        short: 'Minimum Points',
        title: 'Why do we need at least 6 control points?',
        objective: 'Turn “11 unknowns and 2 equations per point” into something learners can manipulate and feel numerically.',
        body: [
          'Here is the key counting argument: each correspondence contributes only two independent observation equations.',
          'Estimating 11 degrees of freedom therefore requires at least 6 points — 5 points give only 10 equations, which is not enough.',
        ],
        takeaway: 'The 6-point requirement is not a fact to memorize. It follows directly from unknown count versus observation count.',
        formulaTitle: 'Minimum number of observations',
        formula: `
          <p>DLT estimates:</p>
          <p>$$11 = 5\\text{ intrinsics} + 6\\text{ extrinsics}$$</p>
          <p>Each control point gives two equations, so the minimum is:</p>
          <p>$$\\left\\lceil\\frac{11}{2}\\right\\rceil = 6$$</p>
        `,
        stageTitle: 'Point count versus equation count',
        stageDescription: 'Drag the control-point slider and the indicators update immediately. Below 6 points the interface explicitly marks the system as underdetermined.',
        conceptBody: 'This interaction should create a direct intuition for sufficiency. It is more important than memorizing the final number.',
        warningBody: 'Enough equations does not automatically imply numerical robustness. This step establishes solvability, not stability.',
        statusLines: [
          ['Unknowns', 'Always 11 degrees of freedom'],
          ['Per point', '2 observation equations'],
          ['Threshold', '6 points is the first solvable case'],
        ],
      },
      {
        short: 'Build M',
        title: 'How is the problem turned into a linear system?',
        objective: 'Show how each correspondence contributes two rows, so learners understand why everything becomes Mp = 0.',
        body: [
          'Vectorize P into a 12-dimensional vector p, then rewrite each correspondence as two linear equations.',
          'Stack all those rows together and you get one matrix M. Every control point constrains the same unknown p — none of them are isolated.',
        ],
        takeaway: 'Control points are not isolated examples. They collectively constrain one shared projection matrix.',
        formulaTitle: 'Standard linear form',
        formula: `
          <p>After vectorizing the projection matrix, all correspondences can be written as:</p>
          <p>$$M p = 0$$</p>
          <p>$p$ contains the 12 entries of $P$, and each control point contributes two rows to $M$.</p>
        `,
        stageTitle: 'Every point adds rows to M',
        stageDescription: 'The right side now acts as a data-construction diagram: each ray and each observation is part of the evidence that fills the matrix M.',
        conceptBody: 'Learners should now connect “one point” with “two matrix rows.” That bridge prevents the SVD step from feeling abrupt.',
        warningBody: 'Dumping the full expanded equations here usually hurts clarity. The lesson should emphasize structure, not algebraic clutter.',
        statusLines: [
          ['Input', 'Each point has a 3D and a 2D coordinate'],
          ['Conversion', 'Each correspondence becomes two rows'],
          ['Result', 'All observations collapse into one homogeneous system'],
        ],
      },
      {
        short: 'Solve P',
        title: 'How do we recover the projection matrix P from M?',
        objective: 'Explain why SVD is used: we are looking for the null space of M, approximated by the singular vector of the smallest singular value.',
        body: [
          'Compute the SVD of M, take the singular vector for the smallest singular value, and reshape it into a 3×4 matrix — that is P.',
          'No full linear algebra chapter needed here. The key point is that SVD finds the best null-space direction supported by all observations.',
        ],
        takeaway: 'DLT is attractive because it is a direct method with no initial guess, but that also means it does not explicitly model uncertainty.',
        formulaTitle: 'SVD and the null space',
        formula: `
          <p>Perform singular value decomposition:</p>
          <p>$$M = U\\Sigma V^T$$</p>
          <p>Take the vector $v_{\\min}$ for the smallest singular value and reshape it into:</p>
          <p>$$P = \\text{reshape}(v_{\\min}, 3, 4)$$</p>
        `,
        stageTitle: 'From observation matrix to projection matrix',
        stageDescription: 'This stage emphasizes the solve pipeline itself: build M, run SVD, and recover P from the last singular vector.',
        conceptBody: 'You do not need to master SVD details yet, but you should understand that DLT is a direct linear estimate rather than an iterative optimizer.',
        warningBody: 'A direct estimate is often an excellent start, but not always the best final answer under noise. That is why DLT is often used as initialization.',
        statusLines: [
          ['Step 1', 'Build matrix M'],
          ['Step 2', 'Use SVD to approximate the null space'],
          ['Step 3', 'Reshape the result into projection matrix P'],
        ],
      },
      {
        short: 'Decompose',
        title: 'How do we recover K, R, t, and when does DLT fail?',
        objective: 'Close the lesson by connecting QR decomposition, camera center recovery, and planar degeneracy.',
        body: [
          'Split P into H and h: invert H to recover the camera center, then QR-decompose H⁻¹ to separate intrinsics from rotation.',
          'There is one crucial practical limit: if control points lie on a plane, M loses rank and the DLT solution becomes unstable.',
        ],
        takeaway: 'A strong teaching ending is not only “we solved P,” but also “we know when to trust the solution and when not to.”',
        formulaTitle: 'Decomposition and degeneracy',
        formula: `
          <p>If we split $P$ into $P = [H \\mid h]$, the camera center becomes:</p>
          <p>$$C = -H^{-1} h$$</p>
          <p>Then a QR decomposition of $H^{-1}$ helps separate $R$ and $K$. But if the control points are planar, $M$ approaches rank deficiency.</p>
        `,
        stageTitle: 'Solvable is not the same as trustworthy',
        stageDescription: 'Enable planar mode to see the key warning in action: the equations still exist, but the geometry becomes degenerate.',
        conceptBody: 'DLT is not just a procedure. Its reliability depends on geometric conditions and solution stability — recognizing when to trust it is the real engineering lesson.',
        warningBody: 'Planarity and noise are the two failure signals that users should see with their own eyes. Without them, the teaching becomes unrealistically optimistic.',
        statusLines: [
          ['Decompose', 'Recover K, R, and t from P'],
          ['Degeneracy', 'Planar points make M lose rank'],
          ['Positioning', 'DLT is a direct starting point, not a statistically optimal end point'],
        ],
      },
    ],
  },
};

const state = {
  language: 'zhTW',
  stepIndex: 0,
  pointCount: Number(ui.pointCount.value),
  noiseLevel: Number(ui.noiseLevel.value),
  planeDistanceScale: Number(ui.planeDistance.value) / 100,
  planar: ui.planarToggle.checked,
  isSpinning: false,
  cameraPov: false,
};

const renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = null;

const viewCamera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
viewCamera.position.set(0.9, 2.35, 9.1);
const viewTarget = new THREE.Vector3(0.35, 0.35, 0.15);
viewCamera.lookAt(viewTarget);
const lessonCamera = new THREE.PerspectiveCamera(38, 1, 0.03, 100);

const controls = new OrbitControls(viewCamera, ui.canvas);
controls.target.copy(viewTarget);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 5.8;
controls.maxDistance = 13;
controls.minPolarAngle = 0.75;
controls.maxPolarAngle = 1.58;
controls.minAzimuthAngle = -1.15;
controls.maxAzimuthAngle = 0.95;
controls.zoomSpeed = 0.9;
controls.rotateSpeed = 0.75;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDown = null;
let hoverTarget = null;

const ambientLight = new THREE.AmbientLight(0x8fbcbb, 0.6);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xeceff4, 1.5);
keyLight.position.set(6, 10, 8);
scene.add(keyLight);

const fillLight = new THREE.PointLight(0x81a1c1, 1.2, 40);
fillLight.position.set(-6, -2, 3);
scene.add(fillLight);

const world = new THREE.Group();
world.position.set(-0.6, -0.15, 0);
scene.add(world);

const axesHelper = new THREE.AxesHelper(2.6);
world.add(axesHelper);

const gridHelper = new THREE.GridHelper(8, 8, 0x4c566a, 0x3b4252);
gridHelper.position.y = -1.5;
world.add(gridHelper);

const worldLabelRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.6, 0.03, 12, 80),
  new THREE.MeshBasicMaterial({ color: 0x5e81ac, transparent: true, opacity: 0.35 })
);
worldLabelRing.rotation.x = Math.PI / 2;
worldLabelRing.position.set(-0.2, -1.48, 0);
world.add(worldLabelRing);

const controlPointsGroup = new THREE.Group();
const projectionPointsGroup = new THREE.Group();
const raysGroup = new THREE.Group();
const matrixGuideGroup = new THREE.Group();
world.add(controlPointsGroup);
world.add(projectionPointsGroup);
world.add(raysGroup);
world.add(matrixGuideGroup);

const CONTROL_POINT_RADIUS = 0.11;
const PROJECTION_POINT_RADIUS = 0.08;
const controlPointGeometry = new THREE.SphereGeometry(CONTROL_POINT_RADIUS, 18, 18);
const controlPointMaterial = new THREE.MeshStandardMaterial({ color: 0xbf616a, emissive: 0x401417, roughness: 0.3, metalness: 0.1 });
const projectionPointGeometry = new THREE.SphereGeometry(PROJECTION_POINT_RADIUS, 16, 16);
const projectionPointMaterial = new THREE.MeshStandardMaterial({ color: 0xa3be8c, emissive: 0x22361c, roughness: 0.3, metalness: 0.05 });

const cameraSystem = {
  rigPosition: new THREE.Vector3(2.55, 0.55, 0.9),
  planeCenter: new THREE.Vector3(),
};
const initialPlaneTarget = new THREE.Vector3(-1.88, 0.55, 0.58);
const basePlaneDirection = initialPlaneTarget.clone().sub(cameraSystem.rigPosition).normalize();
const basePlaneDistance = 1.8;
const planeMetrics = {
  width: 1.8,
  height: 1.2,
  halfWidth: 0.9,
  halfHeight: 0.6,
  distance: basePlaneDistance,
};

const imagePlane = new THREE.Mesh(
  new THREE.PlaneGeometry(planeMetrics.width, planeMetrics.height),
  new THREE.MeshBasicMaterial({
    color: 0xebcb8b,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide,
  })
);

const imagePlaneFrame = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.PlaneGeometry(planeMetrics.width, planeMetrics.height)),
  new THREE.LineBasicMaterial({ color: 0xebcb8b, transparent: true, opacity: 0.85 })
);

const cameraBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.44, 0.27, 0.27),
  new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.48, metalness: 0.22 })
);
cameraBody.position.x = 0.3;

const lens = new THREE.Mesh(
  new THREE.CylinderGeometry(0.085, 0.085, 0.18, 24),
  new THREE.MeshStandardMaterial({ color: 0xebcb8b, roughness: 0.35, metalness: 0.55 })
);
lens.rotation.z = Math.PI / 2;
lens.position.x = -0.01;

const opticalCenter = new THREE.Object3D();

const cameraRig = new THREE.Group();
cameraRig.add(opticalCenter);
cameraRig.add(cameraBody);
cameraRig.add(lens);
cameraRig.position.copy(cameraSystem.rigPosition);
world.add(cameraRig);
cameraBody.userData.isCameraToggle = true;
lens.userData.isCameraToggle = true;
cameraBody.userData.hoverKind = 'camera';
lens.userData.hoverKind = 'camera';

const frustumMaterial = new THREE.LineBasicMaterial({ color: 0xebcb8b, transparent: true, opacity: 0.72 });
const frustumSegments = new THREE.LineSegments(new THREE.BufferGeometry(), frustumMaterial);
world.add(frustumSegments);

imagePlane.position.copy(cameraSystem.planeCenter);
imagePlaneFrame.position.copy(imagePlane.position);
imagePlaneFrame.rotation.copy(imagePlane.rotation);
world.add(imagePlane);
world.add(imagePlaneFrame);

const matrixGuideMaterial = new THREE.LineDashedMaterial({
  color: 0x88c0d0,
  dashSize: 0.18,
  gapSize: 0.1,
  transparent: true,
  opacity: 0.55,
});

const pointPairs = [];
const projectedUv = [];
const cameraHoverMaterials = [
  { mesh: cameraBody, emissive: 0x8fbcbb, intensity: 0.55 },
  { mesh: lens, emissive: 0x88c0d0, intensity: 0.8 },
];

function pseudoNoise(seed) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function formatVector(vector) {
  return `x: ${vector.x.toFixed(2)}\ny: ${vector.y.toFixed(2)}\nz: ${vector.z.toFixed(2)}`;
}

function setHoverCard(title, body) {
  ui.hoverTitle.textContent = title;
  ui.hoverBody.textContent = body;
  ui.hoverCard.classList.add('visible');
}

function clearHoverCard() {
  ui.hoverCard.classList.remove('visible');
}

function setCameraHighlight(isActive) {
  cameraHoverMaterials.forEach(({ mesh, emissive, intensity }) => {
    mesh.material.emissive.setHex(isActive ? emissive : 0x000000);
    mesh.material.emissiveIntensity = isActive ? intensity : 1;
  });
}

function clearHoverTarget() {
  hoverTarget = null;
  setCameraHighlight(false);
  clearHoverCard();
  ui.canvas.style.cursor = state.cameraPov ? 'default' : 'grab';
}

function hoverInfoForObject(object) {
  if (!object) {
    return null;
  }
  if (object.userData.hoverKind === 'camera') {
    return { kind: 'camera', title: 'Camera', body: 'Camera POV' };
  }

  const position = world.localToWorld(object.position.clone());
  if (object.userData.hoverKind === 'control') {
    return {
      kind: 'control',
      title: `Control Point ${object.userData.pointIndex + 1}`,
      body: formatVector(position),
    };
  }
  if (object.userData.hoverKind === 'projection') {
    return {
      kind: 'projection',
      title: `Image Point ${object.userData.pointIndex + 1}`,
      body: formatVector(position),
    };
  }
  return null;
}

function baseWorldPointAt(index, total) {
  const ring = Math.floor(index / 4);
  const local = index % 4;
  const radius = 1 + ring * 0.42;
  const angle = (local / 4) * Math.PI * 2 + ring * 0.35;
  const height = -0.35 + local * 0.28 - ring * 0.08;
  return new THREE.Vector3(
    -1.85 + Math.cos(angle) * radius,
    height,
    Math.sin(angle * 1.08) * (0.95 + ring * 0.25)
  );
}

function projectWorldPointToPlane(point) {
  const pointWorld = world.localToWorld(point.clone());
  const centerWorld = opticalCenter.getWorldPosition(new THREE.Vector3());
  const planeWorld = imagePlane.getWorldPosition(new THREE.Vector3());
  const planeNormal = planeWorld.clone().sub(centerWorld).normalize();
  const rayDirection = pointWorld.clone().sub(centerWorld);
  const denominator = planeNormal.dot(rayDirection);

  if (Math.abs(denominator) < 1e-6) {
    return point.clone();
  }

  const t = planeNormal.dot(planeWorld.clone().sub(centerWorld)) / denominator;
  const planePointWorld = centerWorld.clone().add(rayDirection.multiplyScalar(t));
  return world.worldToLocal(planePointWorld);
}

function worldPointAt(index, total, planar) {
  const point = baseWorldPointAt(index, total);
  return planar ? projectWorldPointToPlane(point) : point;
}

function ensurePairs(count) {
  while (pointPairs.length < count) {
    const control = new THREE.Mesh(controlPointGeometry, controlPointMaterial.clone());
    const projection = new THREE.Mesh(projectionPointGeometry, projectionPointMaterial.clone());
    control.userData.hoverKind = 'control';
    control.userData.pointIndex = pointPairs.length;
    projection.userData.hoverKind = 'projection';
    projection.userData.pointIndex = pointPairs.length;
    controlPointsGroup.add(control);
    projectionPointsGroup.add(projection);

    const ray = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 0.1)]),
      new THREE.LineBasicMaterial({ color: 0x88c0d0, transparent: true, opacity: 0.65 })
    );
    raysGroup.add(ray);
    pointPairs.push({ control, projection, ray });
  }
}

function setLinePoints(line, a, b) {
  line.geometry.dispose();
  line.geometry = new THREE.BufferGeometry().setFromPoints([a, b]);
}

function refreshPlaneCenter(bobOffset = 0) {
  cameraSystem.planeCenter.copy(cameraSystem.rigPosition)
    .addScaledVector(basePlaneDirection, basePlaneDistance * state.planeDistanceScale);
  cameraSystem.planeCenter.y += bobOffset;
}

function updateImagePlaneGeometry() {
  const centerWorld = cameraSystem.planeCenter;
  planeMetrics.distance = centerWorld.distanceTo(cameraSystem.rigPosition);
  planeMetrics.height = 2 * Math.tan(THREE.MathUtils.degToRad(lessonCamera.fov / 2)) * planeMetrics.distance;
  planeMetrics.width = planeMetrics.height * lessonCamera.aspect;
  planeMetrics.halfWidth = planeMetrics.width / 2;
  planeMetrics.halfHeight = planeMetrics.height / 2;

  imagePlane.geometry.dispose();
  imagePlane.geometry = new THREE.PlaneGeometry(planeMetrics.width, planeMetrics.height);
  imagePlaneFrame.geometry.dispose();
  imagePlaneFrame.geometry = new THREE.EdgesGeometry(new THREE.PlaneGeometry(planeMetrics.width, planeMetrics.height));
}

refreshPlaneCenter();
updateImagePlaneGeometry();

function syncCameraSystem() {
  cameraRig.position.copy(cameraSystem.rigPosition);
  const opticalAxis = imagePlane.position.clone().sub(cameraRig.position).normalize();
  const forwardAxis = new THREE.Vector3(-1, 0, 0);
  const planeNormalAxis = new THREE.Vector3(0, 0, 1);
  cameraRig.quaternion.setFromUnitVectors(forwardAxis, opticalAxis);
  imagePlane.quaternion.setFromUnitVectors(planeNormalAxis, opticalAxis);
}

function updateLessonCamera() {
  const centerWorld = opticalCenter.getWorldPosition(new THREE.Vector3());
  const lookTarget = imagePlane.getWorldPosition(new THREE.Vector3());
  lessonCamera.position.copy(centerWorld);
  lessonCamera.up.set(0, 1, 0);
  lessonCamera.lookAt(lookTarget);
}

function activeCamera() {
  return state.cameraPov ? lessonCamera : viewCamera;
}

function setPointerFromEvent(event) {
  const rect = ui.canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function updateHoverTarget(event) {
  setPointerFromEvent(event);
  const hoverables = [
    ...controlPointsGroup.children.filter((mesh) => mesh.visible),
    ...projectionPointsGroup.children.filter((mesh) => mesh.visible),
  ];
  if (!state.cameraPov) {
    hoverables.push(cameraBody, lens);
  }
  raycaster.setFromCamera(pointer, activeCamera());
  const hit = raycaster.intersectObjects(hoverables, false)[0];
  const next = hoverInfoForObject(hit?.object ?? null);

  if (!next) {
    clearHoverTarget();
    return;
  }

  hoverTarget = next;
  setCameraHighlight(next.kind === 'camera');
  setHoverCard(next.title, next.body);
  ui.canvas.style.cursor = next.kind === 'camera' ? 'pointer' : 'crosshair';
}

function toggleCameraPov() {
  state.cameraPov = !state.cameraPov;
  controls.enabled = !state.cameraPov;
  updateLessonCamera();
  updateVisualState();
}

function tryToggleCameraPov(event) {
  if (state.cameraPov) {
    toggleCameraPov();
    return;
  }
  setPointerFromEvent(event);
  raycaster.setFromCamera(pointer, activeCamera());
  const hit = raycaster.intersectObjects([cameraBody, lens], false)[0];
  if (hit) {
    toggleCameraPov();
  }
}

function updateFrustum() {
  const corners = [
    new THREE.Vector3( planeMetrics.halfWidth,  planeMetrics.halfHeight, 0),
    new THREE.Vector3( planeMetrics.halfWidth, -planeMetrics.halfHeight, 0),
    new THREE.Vector3(-planeMetrics.halfWidth, -planeMetrics.halfHeight, 0),
    new THREE.Vector3(-planeMetrics.halfWidth,  planeMetrics.halfHeight, 0),
  ];
  const planeLocal = corners.map((corner) => {
    const worldPoint = corner.clone().applyMatrix4(imagePlane.matrixWorld);
    return world.worldToLocal(worldPoint);
  });
  const cameraCenter = world.worldToLocal(opticalCenter.getWorldPosition(new THREE.Vector3()));
  const positions = [];
  for (let i = 0; i < planeLocal.length; i += 1) {
    const current = planeLocal[i];
    const next = planeLocal[(i + 1) % planeLocal.length];
    positions.push(current.x, current.y, current.z, next.x, next.y, next.z);
    positions.push(cameraCenter.x, cameraCenter.y, cameraCenter.z, current.x, current.y, current.z);
  }
  frustumSegments.geometry.dispose();
  frustumSegments.geometry = new THREE.BufferGeometry();
  frustumSegments.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
}

function updateMatrixGuides() {
  while (matrixGuideGroup.children.length < 3) {
    const guide = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 0.1)]),
      matrixGuideMaterial
    );
    matrixGuideGroup.add(guide);
  }
  const targets = [
    new THREE.Vector3(-3.15, 1.25, -1.15),
    new THREE.Vector3(-3.15, 0.2, 0),
    new THREE.Vector3(-3.15, -0.85, 1),
  ];
  const from = [
    new THREE.Vector3(-0.3, 1.05, 0.25),
    new THREE.Vector3(-0.15, 0.05, 0.05),
    new THREE.Vector3(0.05, -0.95, -0.35),
  ];
  matrixGuideGroup.children.forEach((guide, index) => {
    setLinePoints(guide, from[index], targets[index]);
    guide.computeLineDistances();
  });
}

function projectToImagePlane(point, index) {
  const pointWorld = world.localToWorld(point.clone());
  const centerWorld = opticalCenter.getWorldPosition(new THREE.Vector3());
  const pointLocal = cameraRig.worldToLocal(pointWorld.clone());
  const depth = Math.max(0.28, -pointLocal.x);
  let planeX = (pointLocal.z * planeMetrics.distance) / depth;
  let planeY = (pointLocal.y * planeMetrics.distance) / depth;
  let u = THREE.MathUtils.clamp(planeX / planeMetrics.halfWidth, -0.98, 0.98);
  let v = THREE.MathUtils.clamp(planeY / planeMetrics.halfHeight, -0.98, 0.98);

  const noiseAmount = state.noiseLevel / 180;
  const noiseX = (pseudoNoise(index + 1) - 0.5) * noiseAmount * 2.6;
  const noiseY = (pseudoNoise(index + 15) - 0.5) * noiseAmount * 2.2;
  u = THREE.MathUtils.clamp(u + noiseX, -0.98, 0.98);
  v = THREE.MathUtils.clamp(v + noiseY, -0.98, 0.98);
  planeX = planeMetrics.halfWidth * u;
  planeY = planeMetrics.halfHeight * v;

  projectedUv[index] = { u, v };
  const planePointWorld = new THREE.Vector3(planeX, planeY, 0.01).applyMatrix4(imagePlane.matrixWorld);
  const planePoint = world.worldToLocal(planePointWorld);
  const center = world.worldToLocal(centerWorld.clone());
  return { planePoint, center, depth };
}

function updatePointCloud() {
  world.updateMatrixWorld(true);
  ensurePairs(state.pointCount);
  for (let i = 0; i < pointPairs.length; i += 1) {
    const visible = i < state.pointCount;
    pointPairs[i].control.visible = visible;
    pointPairs[i].projection.visible = visible;
    pointPairs[i].ray.visible = visible;
    if (!visible) {
      continue;
    }

    const point = worldPointAt(i, state.pointCount, state.planar);
    pointPairs[i].control.position.copy(point);
    pointPairs[i].control.material.color.setHex(0xbf616a);
    pointPairs[i].control.material.emissive.setHex(0x401417);

    const { planePoint, center, depth } = projectToImagePlane(point, i);
    pointPairs[i].projection.position.copy(planePoint);
    pointPairs[i].projection.material.color.setHex(0xa3be8c);
    const projectionScale = THREE.MathUtils.clamp(
      (CONTROL_POINT_RADIUS * planeMetrics.distance) / (PROJECTION_POINT_RADIUS * depth),
      0.45,
      2.4
    );
    pointPairs[i].projection.userData.baseScale = projectionScale;
    pointPairs[i].projection.scale.setScalar(projectionScale);
    setLinePoints(pointPairs[i].ray, center, planePoint);
  }
}

function stageFlags() {
  const step = state.stepIndex;
  return {
    showRays: step >= 1,
    showProjectionPoints: step >= 1,
    showMetrics: step >= 2,
    showMatrixGuides: step >= 3,
    emphasizeSolve: step >= 4,
    emphasizeWarnings: step >= 5,
  };
}

function equationsCount() {
  return state.pointCount * 2;
}

function stabilityLabel(texts) {
  if (state.planar) {
    return texts.stabilityPlanar;
  }
  if (state.pointCount < 6) {
    return texts.stabilityWeak;
  }
  return texts.stabilityStrong;
}

function qualityLabel(texts) {
  if (state.planar || state.pointCount < 6 || state.noiseLevel >= 6) {
    return texts.qualityLow;
  }
  if (state.noiseLevel >= 3 || state.pointCount === 6) {
    return texts.qualityMedium;
  }
  return texts.qualityHigh;
}

function statusKind(texts) {
  if (state.planar) {
    return { label: texts.statusPillPlanar, className: 'status-pill danger' };
  }
  if (state.pointCount < 6) {
    return { label: texts.statusPillFew, className: 'status-pill warning' };
  }
  return { label: texts.statusPillReady, className: 'status-pill' };
}

function renderMath(root) {
  if (!window.renderMathInElement) {
    return;
  }
  window.renderMathInElement(root, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
  });
}

function renderTimeline(texts) {
  ui.timeline.innerHTML = '';
  texts.steps.forEach((step, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `timeline-button${index === state.stepIndex ? ' active' : ''}`;
    button.innerHTML = `<strong>${index + 1}. ${step.short}</strong><span>${step.title}</span>`;
    button.addEventListener('click', () => {
      state.stepIndex = index;
      render();
    });
    ui.timeline.appendChild(button);
  });
}

function renderStep(texts) {
  const step = texts.steps[state.stepIndex];
  const status = statusKind(texts);
  ui.heroTitle.textContent = texts.heroTitle;
  ui.heroLead.textContent = texts.heroLead;
  ui.controlsTitle.textContent = texts.controlsTitle;
  ui.controlsNote.textContent = texts.controlsNote;
  ui.pointsLabel.textContent = texts.pointsLabel;
  ui.noiseLabel.textContent = texts.noiseLabel;
  ui.planeDistanceLabel.textContent = texts.planeDistanceLabel;
  ui.planarLabel.textContent = texts.planarLabel;
  ui.legendTitle.textContent = texts.legendTitle;
  ui.legendPoints.textContent = texts.legendPoints;
  ui.legendRays.textContent = texts.legendRays;
  ui.legendCamera.textContent = texts.legendCamera;
  ui.legendProjection.textContent = texts.legendProjection;
  ui.statusTitle.textContent = texts.statusTitle;
  ui.conceptTitle.textContent = texts.conceptTitle;
  ui.warningTitle.textContent = texts.warningTitle;
  ui.prevStep.textContent = texts.prevLabel;
  ui.nextStep.textContent = texts.nextLabel;
  ui.prevStep.disabled = state.stepIndex === 0;
  ui.nextStep.disabled = state.stepIndex === texts.steps.length - 1;
  ui.spinToggle.textContent = state.isSpinning ? texts.spinTogglePause : texts.spinToggleResume;
  ui.pointCountValue.textContent = `${state.pointCount}`;
  ui.noiseLevelValue.textContent = `${state.noiseLevel} px`;
  ui.planeDistanceValue.textContent = `${Math.round(state.planeDistanceScale * 100)}%`;
  ui.metricUnknownsLabel.textContent = texts.metricUnknownsLabel;
  ui.metricUnknownsValue.textContent = '11';
  ui.metricEquationsLabel.textContent = texts.metricEquationsLabel;
  ui.metricEquationsValue.textContent = `${equationsCount()}`;
  ui.metricStabilityLabel.textContent = texts.metricStabilityLabel;
  ui.metricStabilityValue.textContent = stabilityLabel(texts);
  ui.metricQualityLabel.textContent = texts.metricQualityLabel;
  ui.metricQualityValue.textContent = qualityLabel(texts);
  ui.lessonStepBadge.textContent = `${step.short} · ${state.stepIndex + 1}/${texts.steps.length}`;
  ui.lessonTitle.textContent = step.title;
  ui.lessonObjective.textContent = step.objective;
  ui.lessonCopy.innerHTML = step.body.map((paragraph) => `<p>${paragraph}</p>`).join('');
  ui.lessonTakeaway.innerHTML = `<p><strong>Take-away:</strong> ${step.takeaway}</p>`;
  ui.formulaTitle.textContent = step.formulaTitle;
  ui.formulaBody.innerHTML = step.formula;
  ui.stageTitle.textContent = step.stageTitle;
  ui.stageDescription.textContent = step.stageDescription;
  ui.conceptBody.textContent = step.conceptBody;
  ui.warningBody.textContent = step.warningBody;
  ui.statusPill.textContent = status.label;
  ui.statusPill.className = status.className;
  ui.statusList.innerHTML = '';
  step.statusLines.forEach(([label, value]) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${label}</strong>${value}`;
    ui.statusList.appendChild(li);
  });
  renderMath(ui.formulaBody);
}

function updateVisualState() {
  const flags = stageFlags();
  raysGroup.visible = flags.showRays;
  projectionPointsGroup.visible = flags.showProjectionPoints;
  matrixGuideGroup.visible = flags.showMatrixGuides;
  frustumSegments.visible = !state.cameraPov;
  cameraBody.visible = !state.cameraPov;
  lens.visible = !state.cameraPov;

  imagePlane.material.opacity = flags.showRays ? 0.18 : 0.09;
  imagePlaneFrame.material.opacity = flags.showRays ? 0.95 : 0.55;
  frustumMaterial.opacity = flags.showRays ? 0.72 : 0.38;

  controlPointsGroup.children.forEach((mesh) => {
    mesh.scale.setScalar(flags.showMetrics ? 1.05 : 1);
  });
  projectionPointsGroup.children.forEach((mesh) => {
    const baseScale = mesh.userData.baseScale ?? 1;
    mesh.scale.setScalar(baseScale * (flags.emphasizeSolve ? 1.35 : 1));
    mesh.material.emissive.setHex(flags.emphasizeSolve ? 0x36551d : 0x22361c);
  });
  raysGroup.children.forEach((line) => {
    line.material.opacity = flags.emphasizeWarnings && state.planar ? 0.28 : (flags.showRays ? 0.65 : 0.18);
    line.material.color.setHex(flags.emphasizeWarnings && state.planar ? 0xd08770 : 0x88c0d0);
  });
  matrixGuideGroup.children.forEach((line) => {
    line.material.opacity = flags.emphasizeSolve ? 0.8 : 0.55;
    line.material.color.setHex(flags.emphasizeWarnings ? 0xa3be8c : 0x88c0d0);
  });
  const gridMaterials = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
  gridMaterials.forEach((material) => {
    material.opacity = state.planar ? 0.65 : 0.28;
    material.transparent = true;
  });
  if (state.cameraPov) {
    clearHoverTarget();
  } else if (hoverTarget?.kind !== 'camera') {
    setCameraHighlight(false);
  }
}

function render() {
  const texts = course[state.language];
  clearHoverTarget();
  refreshPlaneCenter();
  updateImagePlaneGeometry();
  imagePlane.position.copy(cameraSystem.planeCenter);
  syncCameraSystem();
  updateLessonCamera();
  imagePlaneFrame.position.copy(imagePlane.position);
  imagePlaneFrame.rotation.copy(imagePlane.rotation);
  renderTimeline(texts);
  renderStep(texts);
  updatePointCloud();
  updateMatrixGuides();
  updateVisualState();
  updateFrustum();
}

function resize() {
  const rect = ui.canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);
  viewCamera.aspect = width / height;
  viewCamera.updateProjectionMatrix();
  lessonCamera.aspect = width / height;
  lessonCamera.updateProjectionMatrix();
  updateImagePlaneGeometry();
  controls.update();
}

ui.languageToggle.addEventListener('click', () => {
  state.language = state.language === 'zhTW' ? 'en' : 'zhTW';
  render();
});

ui.prevStep.addEventListener('click', () => {
  if (state.stepIndex > 0) {
    state.stepIndex -= 1;
    render();
  }
});

ui.nextStep.addEventListener('click', () => {
  if (state.stepIndex < course[state.language].steps.length - 1) {
    state.stepIndex += 1;
    render();
  }
});

ui.pointCount.addEventListener('input', (event) => {
  state.pointCount = Number(event.target.value);
  render();
});

ui.noiseLevel.addEventListener('input', (event) => {
  state.noiseLevel = Number(event.target.value);
  render();
});

ui.planeDistance.addEventListener('input', (event) => {
  state.planeDistanceScale = Number(event.target.value) / 100;
  render();
});

ui.planarToggle.addEventListener('change', (event) => {
  state.planar = event.target.checked;
  render();
});

ui.spinToggle.addEventListener('click', () => {
  state.isSpinning = !state.isSpinning;
  render();
});

ui.canvas.addEventListener('pointerdown', (event) => {
  pointerDown = { x: event.clientX, y: event.clientY };
});

ui.canvas.addEventListener('pointermove', (event) => {
  updateHoverTarget(event);
});

ui.canvas.addEventListener('pointerup', (event) => {
  if (!pointerDown) {
    return;
  }
  const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
  pointerDown = null;
  if (moved <= 6) {
    tryToggleCameraPov(event);
  }
});

ui.canvas.addEventListener('pointerleave', () => {
  clearHoverTarget();
});

window.addEventListener('resize', resize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  if (state.isSpinning) {
    refreshPlaneCenter(Math.sin(elapsed * 0.4) * 0.02);
    imagePlane.position.copy(cameraSystem.planeCenter);
    syncCameraSystem();
    updateLessonCamera();
    imagePlaneFrame.position.copy(imagePlane.position);
    imagePlaneFrame.rotation.copy(imagePlane.rotation);
  }
  controls.update();
  matrixGuideGroup.lookAt(activeCamera().position);
  world.updateMatrixWorld(true);
  renderer.render(scene, activeCamera());
}

resize();
render();
animate();
