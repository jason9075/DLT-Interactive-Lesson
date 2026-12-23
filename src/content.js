// Lesson copy. Maths goes through KaTeX; \W \I \U \E colour a symbol as
// world (known 3D), image (known 2D), unknown (P) or estimate.

const term = (key, text) => `<span class="term" role="button" tabindex="0" data-term="${key}">${text}</span>`;

const zhTW = {
  title: 'DLT 互動教學',
  subtitle: '從一張照片，反推拍照的相機',
  switchLanguage: 'English',
  prev: '上一步',
  next: '下一步',
  stepOf: (i, n) => `第 ${i} 步，共 ${n} 步`,
  keyLabel: '一句話重點',
  tryLabel: '動手試試',
  tryDone: '完成！你剛剛看到的是',
  quizLabel: '確認一下',
  sceneTitle: '3D 世界',
  sceneHint: '拖曳旋轉，滾輪縮放，點選任一個角',
  photoTitle: '相機拍到的照片',
  povOn: '站到相機的位置看',
  povOff: '回到旁觀視角',
  labels: { center: '相機中心', plane: '影像平面', estimate: 'DLT 估計的相機' },
  legend: { observed: '量到的像點', truth: '房子真正的樣子', estimate: '用估計的 P 重畫的房子' },
  controls: {
    count: '控制點數量', noise: '像素量測誤差', focal: '焦距 f', lambda: '把 P 整個乘上 λ', flatten: '把點壓向同一個平面',
    blend: '換一組解', resample: '重新量一次（換一批誤差）',
  },
  terms: {
    homogeneous: '齊次座標：在座標尾巴多補一個數。(X, Y, Z) 寫成 (X, Y, Z, 1)。好處是平移和透視都能用一次矩陣乘法表示；要變回一般座標時，除以最後一個數。',
    dof: '自由度：真正能獨立調整的旋鈕數量。P 有 12 個數字，但整體倍率不影響結果，所以只有 11 個。',
    intrinsic: '內參 K：相機本身的特性，包括焦距和主點（光軸打在照片上的位置）。換地方拍照，K 不會變。',
    extrinsic: '外參 [R | t]：相機擺在哪裡、朝哪個方向。R 是旋轉，t 是平移。',
    nullspace: '零空間：所有讓 Mp = 0 的 p。理想狀況下只剩一個方向，那個方向就是答案。',
    singular: '奇異值 σ：矩陣沿著某個方向會把向量放大幾倍。σ 接近 0，代表 M 幾乎把那個方向壓成 0。',
    rq: 'RQ 分解：把一個矩陣拆成「上三角矩陣 × 旋轉矩陣」。K 剛好是上三角，R 剛好是旋轉，所以正好合用。',
    reprojection: '重投影誤差：用估計出來的 P 再投影一次，看落點離實際量到的像點差幾個像素。',
    rank: '秩：矩陣裡真正獨立的列有幾條。重複或可互相推導的方程不會增加秩。',
    normalise: '正規化：求解前先把座標平移到中心、縮放到差不多的大小，解完再換回來。否則幾百的像素值和 1 混在一起，數值會不穩。本頁的求解都有做。',
  },
  verdict: {
    good: ['✓', '結果可靠', '估計的房子和真正的房子幾乎重疊。'],
    fair: ['!', '開始不穩', '控制點還對得上，但相機位置或房子的其他部分已經偏掉。'],
    bad: ['✕', '不能用', '很小的像素誤差被放大成巨大的相機誤差。'],
    none: ['✕', '沒有唯一解', '有好幾個 σ 同時是 0，SVD 給的只是無限多組解的其中一組。'],
  },
  data: {
    pairs: '已知資料：3D 座標與像素的對應', point: '點', world: '3D 座標（公尺）', pixel: '像素',
    projecting: (i) => `點 ${i} 的投影計算`, corner: '3D 座標（補 1）', afterP: '乘上 P', divide: '除以 w', depth: 'w 就是這個點離相機的深度',
    inside: 'P 的 12 個數字從哪來', same: 'λ 上下約掉，像素不變',
    rowsFor: (i) => `點 ${i} 提供的兩列`, times: '每一列乘上 p（12 個未知數）都要等於 0', fromU: '來自 u', fromV: '來自 v',
    stack: '所有點疊成的矩陣 M', equations: '方程', needed: '需要', short: (k) => `還差 ${k} 條，答案不唯一`, enough: '夠了，答案唯一',
    heat: '每一格是 M 的一個數字：藍色為正、橘色為負、暗色為 0。',
    sigma: '12 個方向各被 M 放大幾倍（σ，對數刻度）', smallest: '最小的 σ', result: '對應的 v 重排成 P', truth: '真正的 P',
    recovered: '從 P 拆出來的相機', param: '參數', trueValue: '真值', estValue: 'DLT 估計',
    fx: '焦距 fx', fy: '焦距 fy', skew: '歪斜 s', principal: '主點', centre: '相機位置 C', angle: '朝向誤差',
    health: '求解健康檢查', zeros: '接近 0 的 σ', houseError: '整棟房子的平均誤差', centreError: '相機位置誤差', typical: '重量 60 次的典型位置誤差', none: '無法計算', metres: '公尺',
  },
  steps: [
    {
      short: '問題',
      title: 'DLT 在解什麼問題？',
      key: '知道幾個點的 3D 位置，也知道它們在照片上的位置，就能反推出拍照的相機。',
      body: `
        <p>想像你量好了一棟小房子每個角的 3D 座標，然後拍了一張照片。照片裡，你也認得出每個角落在哪個像素。</p>
        <p>相機其實就像一台轉換機器：放進一個 3D 點 $\\W{X}$，吐出一個像素 $\\I{x}$。這台機器可以完整寫成一個 3×4 的矩陣 $\\U{P}$。</p>
        $$\\I{x} \\sim \\U{P}\\,\\W{X}$$
        <p>平常是知道機器，算輸出。<b>DLT（Direct Linear Transform，直接線性轉換）反過來</b>：看過幾組輸入和輸出，把機器 $\\U{P}$ 找出來。</p>
        <p class="aside">「∼」表示兩邊只差一個倍率。原因在第 3 步。</p>`,
      task: '點選房子的另一個角，在照片和表格裡找到同一個編號。',
      done: '一組「對應」：同一個角的 3D 座標和像素。DLT 的輸入就只有這些。',
      quiz: {
        q: 'DLT 要求的未知數是什麼？',
        options: [
          ['每個角的 3D 座標', '這些是事先量好的，屬於已知資料。'],
          ['把 3D 變成像素的矩陣 P', '對。3D 點和像素都已知，中間那台「機器」才是未知。'],
          ['照片上的像素位置', '這些可以直接從照片上讀到，也是已知。'],
        ],
        answer: 1,
      },
    },
    {
      short: '投影',
      title: '3D 點怎麼變成像素？',
      key: '先乘上矩陣 P，再除以深度。這個「除以深度」就是近大遠小的由來。',
      body: `
        <p>從房子的一個角拉一條直線到相機中心，直線穿過影像平面的地方，就是它在照片上的位置。</p>
        <p>計算分成兩步。先把 3D 點補一個 1（${term('homogeneous', '齊次座標')}），乘上 $\\U{P}$，得到三個數：</p>
        $$\\begin{bmatrix} a \\\\ b \\\\ w \\end{bmatrix} = \\U{P} \\begin{bmatrix} \\W{X} \\\\ \\W{Y} \\\\ \\W{Z} \\\\ 1 \\end{bmatrix}$$
        <p>再除以第三個數 $w$，才是像素：</p>
        $$\\I{u} = \\frac{a}{w}, \\qquad \\I{v} = \\frac{b}{w}$$
        <p>在這裡 $w$ 就是點離相機的深度。越遠，$w$ 越大，除完就越靠近照片中心，看起來也就越小。</p>`,
      task: '看右下角的 w，找出 8 個點裡離相機最遠的那一個。',
      done: '最遠的點 w 最大。它在 3D 裡離得遠，在照片上就被縮得比較小。',
      quiz: {
        q: 'P 乘完得到 (a, b, w) = (800, 600, 2)，像素是多少？',
        options: [
          ['(800, 600)', '還少一步：要除以 w。'],
          ['(400, 300)', '對。800 ÷ 2 = 400，600 ÷ 2 = 300。'],
          ['(1600, 1200)', '方向反了，是除以 w，不是乘。'],
        ],
        answer: 1,
      },
    },
    {
      short: 'P 的內容',
      title: 'P 裡面裝了什麼？',
      key: 'P = 相機本身（K）× 相機的擺放（R、t）。12 個數字，但只有 11 個是真的未知。',
      body: `
        $$\\U{P} = K\\,[\\,R \\mid t\\,]$$
        <ul>
          <li><b>$K$，${term('intrinsic', '內參')}</b>：焦距、主點等，共 5 個數。</li>
          <li><b>$[R \\mid t]$，${term('extrinsic', '外參')}</b>：朝向 3 個數，位置 3 個數，共 6 個。</li>
        </ul>
        <p>5 + 6 = 11，可是 $\\U{P}$ 有 3 × 4 = 12 個數字。多的那一個是<b>整體倍率</b>。把 $\\U{P}$ 全部乘上 $\\lambda$，$a$、$b$、$w$ 會一起變大，一除就約掉了：</p>
        $$\\frac{\\lambda a}{\\lambda w} = \\frac{a}{w} = \\I{u}$$
        <p>所以 $\\U{P}$ 和 $\\lambda \\U{P}$ 是同一台相機，${term('dof', '自由度')}是 12 − 1 = <b>11</b>。這個數字馬上會用到。</p>`,
      task: '拉動 λ，看 P 的數字全部改變，像素卻不動。再拉焦距，比較有什麼不同。',
      done: 'λ 只改變 P 的寫法，照片完全不變。焦距改變的是相機本身，影像平面會前後移動，房子也跟著變大變小。',
      quiz: {
        q: '為什麼 P 有 12 個數字，卻只有 11 個自由度？',
        options: [
          ['因為有一個數字永遠是 0', '沒有哪個位置固定是 0。'],
          ['因為整體乘上任何倍率，照片都一樣', '對。倍率沒有意義，所以少一個要找的數。'],
          ['因為相機沒有第 12 個參數可以調', '接近了，但根本原因是倍率會在除以 w 時約掉。'],
        ],
        answer: 1,
      },
    },
    {
      short: '兩條方程',
      title: '一個點能告訴我們什麼？',
      key: '把分母乘過去，每個點就變成兩條「一次方程」。DLT 的 Linear 就是指這個。',
      body: `
        <p>把 $\\U{P}$ 的三列叫做 $\\U{p_1}, \\U{p_2}, \\U{p_3}$，投影公式就是：</p>
        $$\\I{u} = \\frac{\\U{p_1}\\cdot\\W{X}}{\\U{p_3}\\cdot\\W{X}}$$
        <p>麻煩在於未知數 $\\U{p_3}$ 躲在<b>分母</b>，不好解。兩邊同乘分母，再移到同一邊：</p>
        $$\\U{p_1}\\cdot\\W{X} - \\I{u}\\,(\\U{p_3}\\cdot\\W{X}) = 0$$
        <p>$\\W{X}$ 和 $\\I{u}$ 都是已知數字，所以這只是未知數的加加減減，分母不見了。$\\I{v}$ 也同樣處理：</p>
        $$\\U{p_2}\\cdot\\W{X} - \\I{v}\\,(\\U{p_3}\\cdot\\W{X}) = 0$$
        <p>一個點有 $\\I{u}$ 和 $\\I{v}$，所以剛好<b>兩條方程</b>。</p>`,
      task: '換選另一個點，看右下角兩列的數字怎麼由 X、Y、Z、u、v 組成。',
      done: '左邊 8 格只有 X、Y、Z、1 和 0；右邊 4 格是它們乘上 −u 或 −v。全部都是已知數字。',
      quiz: {
        q: '為什麼要把分母乘到另一邊？',
        options: [
          ['讓未知數只剩一次式，可以用線性代數解', '對。這就是「直接線性」的關鍵一步。'],
          ['讓像素變成整數', '和整數無關，像素可以有小數。'],
          ['減少未知數的數量', '未知數還是 12 個，改變的是方程的形式。'],
        ],
        answer: 0,
      },
    },
    {
      short: '幾個點',
      title: '要幾個點才夠？',
      key: '每點 2 條方程，要找 11 個未知數，所以至少要 6 個點。',
      body: `
        <p>把每個點的兩列往下疊，就得到一個大矩陣 $M$。12 個未知數排成一直行叫做 $\\U{p}$，全部方程濃縮成一行：</p>
        $$M\\,\\U{p} = 0$$
        <p>5 個點只有 10 條方程，少於 11。這時不是沒有答案，而是<b>答案太多</b>：很多台不同的相機，都能讓這 5 個點落在正確的像素上。</p>
        <p>照片裡紫色虛線的房子，就是用其中一台相機畫出來的。它完美通過 5 個點，其他地方卻是錯的。</p>
        $$2n \\ge 11 \\;\\Rightarrow\\; n \\ge 6$$`,
      task: '先按幾次「換一組解」，再把點數拉到 6。',
      done: '5 個點時，房子可以扭來扭去，5 個點卻始終對得上。加入第 6 個點，答案就被鎖住了。',
      quiz: {
        q: '只有 5 個點時會發生什麼事？',
        options: [
          ['完全找不到符合的 P', '相反，符合的 P 有無限多個。'],
          ['有無限多個 P 都符合這 5 個點', '對。10 條方程鎖不住 11 個未知數。'],
          ['找得到唯一的 P，只是比較不準', '不是準不準的問題，而是答案根本不唯一。'],
        ],
        answer: 1,
      },
    },
    {
      short: 'SVD 求解',
      title: '像素有誤差，還解得出來嗎？',
      key: '沒有 p 能讓 Mp 剛好等於 0，就找讓它最接近 0 的那個。SVD 直接給答案。',
      body: `
        <p>真實照片上量到的像素總會差一點，方程會互相矛盾。於是把目標改成：</p>
        $$\\min_{\\U{p}} \\lVert M\\,\\U{p} \\rVert \\quad \\text{且} \\quad \\lVert \\U{p} \\rVert = 1$$
        <p>限制長度為 1，是為了排除 $\\U{p} = 0$ 這個沒用的答案。</p>
        <p>SVD 會找出 12 個互相垂直的方向，並告訴你 $M$ 把每個方向放大幾倍，也就是${term('singular', '奇異值 σ')}。我們要 $M\\U{p}$ 最小，所以挑 <b>σ 最小的方向</b>：</p>
        $$M = U\\Sigma V^{\\top}, \\qquad \\U{p} = V^{\\top}\\text{ 的最後一列}$$
        <p>把這 12 個數字每 4 個排一列，就是 $\\U{P}$。</p>
        <p class="aside">實作時要先做${term('normalise', '正規化')}，數值才穩定。</p>`,
      task: '把像素誤差拉到 0，看最後一根長條怎麼變。',
      done: '沒有誤差時最小的 σ 掉到 0，代表 Mp = 0 真的成立。誤差越大，它離 0 越遠。',
      quiz: {
        q: '為什麼挑 σ 最小的方向？',
        options: [
          ['因為那個方向讓 Mp 最接近 0', '對。σ 就是 Mp 的長度，越小越符合所有方程。'],
          ['因為那個方向的數字最小', 'σ 小不代表 p 的數字小，p 的長度固定是 1。'],
          ['因為它是最重要的主成分', '主成分分析挑最大的，這裡正好相反。'],
        ],
        answer: 0,
      },
    },
    {
      short: '拆回相機',
      title: '怎麼從 P 讀出相機？',
      key: 'P 混合了 K、R、t。利用「K 是上三角、R 是旋轉」就能把它們拆開。',
      body: `
        <p>把 $\\U{P}$ 切成左邊 3×3 和最後一行：$\\U{P} = [\\,H \\mid h\\,]$。</p>
        <p><b>相機在哪裡？</b>相機中心投影不出任何像素，也就是 $\\U{P}$ 乘上它會得到 0。解出來是：</p>
        $$\\E{C} = -H^{-1} h$$
        <p><b>焦距和朝向？</b>因為 $H = KR$，用 ${term('rq', 'RQ 分解')}就能拆成一個上三角和一個旋轉：</p>
        $$H = \\underbrace{K}_{\\text{上三角}}\\;\\underbrace{R}_{\\text{旋轉}}, \\qquad t = -R\\,\\E{C}$$
        <p>3D 畫面裡，紫色的是 DLT 算出來的相機。它離真正的相機越近，代表結果越好。</p>
        <p class="aside">如果 K 事先校正過，剩下的 R、t 就是相機姿態，DLT 也常這樣使用。</p>`,
      task: '把像素誤差調到 4 以上，再把點數從 6 加到 12，看右下角的「典型位置誤差」怎麼變。',
      done: '多出來的點會互相平均掉誤差，所以典型誤差變小。單獨一次仍可能運氣好或不好，按「重新量一次」就看得到。實務上因此不會只用 6 個點。',
      quiz: {
        q: 'RQ 分解為什麼剛好能拆出 K 和 R？',
        options: [
          ['因為 K 是上三角矩陣，R 是旋轉矩陣', '對。RQ 分解輸出的正好是這兩種形狀。'],
          ['因為 K 和 R 都是對稱矩陣', '兩者一般都不是對稱的。'],
          ['因為 SVD 已經先把它們分開了', 'SVD 只求出混在一起的 P，還沒有拆開。'],
        ],
        answer: 0,
      },
    },
    {
      short: '何時失敗',
      title: '什麼時候 DLT 會壞掉？',
      key: '點數夠還不夠，點還要有前後深淺。全部落在同一平面，DLT 就解不出來。',
      body: `
        <p>想像把房子印成一張海報再拍照。海報上的點再多，也沒有告訴你「離開海報之後」會投影到哪裡，所以有些資訊永遠缺席。</p>
        <p>反映在矩陣上，就是方程看起來很多，彼此卻是重複的，$M$ 的${term('rank', '秩')}不夠。σ 圖會看到<b>不只一根</b>掉到底，答案又變得不唯一。</p>
        <p>更要小心的是<b>接近</b>共平面：還是算得出答案，但一點點像素誤差就會被放大很多倍。</p>
        <p><b>實務建議</b></p>
        <ul>
          <li>點要多於 6 個，並分散在不同深度。</li>
          <li>只有平面標定板時，改用 homography 與張正友標定法。</li>
          <li>DLT 的結果當作起點，再用非線性最佳化降低${term('reprojection', '重投影誤差')}。</li>
        </ul>`,
      task: '慢慢把「壓向同一平面」拉到 100%，留意紫色房子從什麼時候開始走樣。',
      done: '還沒到 100%，結果就已經變差；到了 100%，好幾個 σ 同時歸零，不再有唯一解。',
      quiz: {
        q: '你在一張平貼牆上的棋盤格量了 50 個點，可以直接用這套 DLT 求 P 嗎？',
        options: [
          ['可以，50 個點遠超過 6 個', '數量夠，但全部共平面，方程大多是重複的。'],
          ['不行，所有點都在同一平面', '對。要嘛加入不同深度的點，要嘛改用平面標定法。'],
          ['可以，只要像素量得夠準', '就算零誤差，共平面時答案還是不唯一。'],
        ],
        answer: 1,
      },
    },
  ],
};

const en = {
  title: 'DLT Interactive Lesson',
  subtitle: 'Work out the camera from a single photo',
  switchLanguage: '中文',
  prev: 'Back',
  next: 'Next',
  stepOf: (i, n) => `Step ${i} of ${n}`,
  keyLabel: 'The one idea',
  tryLabel: 'Try it',
  tryDone: 'Done! What you just saw',
  quizLabel: 'Quick check',
  sceneTitle: '3D world',
  sceneHint: 'Drag to rotate, scroll to zoom, click any corner',
  photoTitle: 'The photo this camera takes',
  povOn: 'Look through the camera',
  povOff: 'Back to the outside view',
  labels: { center: 'camera centre', plane: 'image plane', estimate: 'camera found by DLT' },
  legend: { observed: 'measured pixels', truth: 'the real house', estimate: 'house redrawn with the estimated P' },
  controls: {
    count: 'Number of control points', noise: 'Pixel measurement error', focal: 'Focal length f', lambda: 'Multiply all of P by λ', flatten: 'Press the points towards one plane',
    blend: 'Show another solution', resample: 'Measure again (new random errors)',
  },
  terms: {
    homogeneous: 'Homogeneous coordinates: add one extra number at the end, so (X, Y, Z) becomes (X, Y, Z, 1). Translation and perspective then fit in one matrix product. To get back, divide by the last number.',
    dof: 'Degrees of freedom: how many knobs you can turn independently. P has 12 numbers, but its overall scale changes nothing, which leaves 11.',
    intrinsic: 'Intrinsics K: properties of the camera itself, such as focal length and principal point (where the optical axis hits the photo). Moving the camera does not change K.',
    extrinsic: 'Extrinsics [R | t]: where the camera stands and which way it faces. R is the rotation, t the translation.',
    nullspace: 'Null space: every p with Mp = 0. Ideally a single direction is left, and that direction is the answer.',
    singular: 'Singular value σ: how much a matrix stretches vectors along one direction. σ near 0 means M almost squashes that direction to nothing.',
    rq: 'RQ decomposition: splits a matrix into upper-triangular × rotation. K is upper-triangular and R is a rotation, so it fits exactly.',
    reprojection: 'Reprojection error: project the points again with the estimated P and measure how many pixels they miss by.',
    rank: 'Rank: how many rows of a matrix are truly independent. Repeated or derivable equations do not raise it.',
    normalise: 'Normalisation: centre and rescale the coordinates before solving, then undo it afterwards. Otherwise pixel values in the hundreds sit next to 1s and the numerics suffer. This page always does it.',
  },
  verdict: {
    good: ['✓', 'Reliable', 'The estimated house sits almost exactly on the real one.'],
    fair: ['!', 'Getting shaky', 'The control points still fit, but the camera or the rest of the house has drifted.'],
    bad: ['✕', 'Unusable', 'Tiny pixel errors have been blown up into a huge camera error.'],
    none: ['✕', 'No unique answer', 'Several σ are 0 at once, so SVD returns just one of infinitely many solutions.'],
  },
  data: {
    pairs: 'What we know: 3D coordinates matched to pixels', point: 'Point', world: '3D position (m)', pixel: 'Pixel',
    projecting: (i) => `Projecting point ${i}`, corner: '3D point (plus a 1)', afterP: 'Multiply by P', divide: 'Divide by w', depth: 'w is how deep the point is in front of the camera',
    inside: 'Where the 12 numbers of P come from', same: 'λ cancels, so the pixel stays put',
    rowsFor: (i) => `The two rows from point ${i}`, times: 'Each row times p (the 12 unknowns) must equal 0', fromU: 'from u', fromV: 'from v',
    stack: 'M: the rows of every point, stacked', equations: 'equations', needed: 'needed', short: (k) => `${k} short, so the answer is not unique`, enough: 'Enough: the answer is unique',
    heat: 'Each cell is one number in M: blue is positive, orange negative, dark is 0.',
    sigma: 'How much M stretches each of 12 directions (σ, log scale)', smallest: 'smallest σ', result: 'its v, reshaped into P', truth: 'the true P',
    recovered: 'The camera unpacked from P', param: 'Parameter', trueValue: 'True', estValue: 'DLT estimate',
    fx: 'Focal length fx', fy: 'Focal length fy', skew: 'Skew s', principal: 'Principal point', centre: 'Camera position C', angle: 'Rotation error',
    health: 'Health check', zeros: 'σ close to 0', houseError: 'Average error over the house', centreError: 'Camera position error', typical: 'Typical position error over 60 re-measurements', none: 'cannot compute', metres: 'm',
  },
  steps: [
    {
      short: 'Problem',
      title: 'What problem does DLT solve?',
      key: 'If you know where some points are in 3D and where they appear in a photo, you can work out the camera that took it.',
      body: `
        <p>Suppose you measured the 3D position of every corner of a little house, then took a photo. In the photo you can also tell which pixel each corner landed on.</p>
        <p>A camera behaves like a machine: feed it a 3D point $\\W{X}$ and out comes a pixel $\\I{x}$. The whole machine can be written as one 3×4 matrix $\\U{P}$.</p>
        $$\\I{x} \\sim \\U{P}\\,\\W{X}$$
        <p>Usually you know the machine and compute the output. <b>DLT (Direct Linear Transform) goes the other way</b>: after seeing a few inputs and outputs, it finds the machine $\\U{P}$.</p>
        <p class="aside">“∼” means the two sides agree up to a scale factor. Step 3 shows why.</p>`,
      task: 'Click a different corner of the house and find the same number in the photo and the table.',
      done: 'One correspondence: the 3D position and the pixel of the same corner. That is all the input DLT gets.',
      quiz: {
        q: 'What is the unknown in DLT?',
        options: [
          ['The 3D position of each corner', 'Those were measured beforehand, so they are known.'],
          ['The matrix P that turns 3D into pixels', 'Right. Points and pixels are known; the machine between them is not.'],
          ['The pixel positions in the photo', 'You can read those off the photo, so they are known too.'],
        ],
        answer: 1,
      },
    },
    {
      short: 'Projection',
      title: 'How does a 3D point become a pixel?',
      key: 'Multiply by P, then divide by depth. That division is why distant things look small.',
      body: `
        <p>Draw a straight line from a corner of the house to the camera centre. Where it crosses the image plane is where the corner appears in the photo.</p>
        <p>The calculation has two parts. Add a 1 to the 3D point (${term('homogeneous', 'homogeneous coordinates')}) and multiply by $\\U{P}$ to get three numbers:</p>
        $$\\begin{bmatrix} a \\\\ b \\\\ w \\end{bmatrix} = \\U{P} \\begin{bmatrix} \\W{X} \\\\ \\W{Y} \\\\ \\W{Z} \\\\ 1 \\end{bmatrix}$$
        <p>Then divide by the third number $w$ to get the pixel:</p>
        $$\\I{u} = \\frac{a}{w}, \\qquad \\I{v} = \\frac{b}{w}$$
        <p>Here $w$ is the depth of the point. Farther away means a larger $w$, so the result is pulled towards the centre of the photo and looks smaller.</p>`,
      task: 'Watch w in the lower right and find which of the 8 points is farthest from the camera.',
      done: 'The farthest point has the largest w, so it is shrunk the most in the photo.',
      quiz: {
        q: 'P gives (a, b, w) = (800, 600, 2). Which pixel is it?',
        options: [
          ['(800, 600)', 'One step is missing: divide by w.'],
          ['(400, 300)', 'Right. 800 ÷ 2 = 400 and 600 ÷ 2 = 300.'],
          ['(1600, 1200)', 'The other way round: divide by w, not multiply.'],
        ],
        answer: 1,
      },
    },
    {
      short: 'Inside P',
      title: 'What is inside P?',
      key: 'P = the camera itself (K) × where it stands (R, t). It has 12 numbers, but only 11 real unknowns.',
      body: `
        $$\\U{P} = K\\,[\\,R \\mid t\\,]$$
        <ul>
          <li><b>$K$, the ${term('intrinsic', 'intrinsics')}</b>: focal length, principal point and so on, 5 numbers.</li>
          <li><b>$[R \\mid t]$, the ${term('extrinsic', 'extrinsics')}</b>: 3 numbers for direction and 3 for position, 6 in total.</li>
        </ul>
        <p>5 + 6 = 11, yet $\\U{P}$ has 3 × 4 = 12 numbers. The extra one is the <b>overall scale</b>. Multiply $\\U{P}$ by $\\lambda$ and $a$, $b$, $w$ all grow together, so the division cancels it:</p>
        $$\\frac{\\lambda a}{\\lambda w} = \\frac{a}{w} = \\I{u}$$
        <p>So $\\U{P}$ and $\\lambda \\U{P}$ are the same camera, with 12 − 1 = <b>11</b> ${term('dof', 'degrees of freedom')}. We need that number soon.</p>`,
      task: 'Move λ: every number in P changes but the pixel does not. Then move the focal length and compare.',
      done: 'λ only changes how P is written, so the photo is identical. Focal length changes the camera itself: the image plane moves and the house grows or shrinks.',
      quiz: {
        q: 'Why does P have 12 numbers but only 11 degrees of freedom?',
        options: [
          ['Because one of the numbers is always 0', 'No position in P is fixed at 0.'],
          ['Because scaling all of P leaves the photo unchanged', 'Right. The scale carries no information, so there is one number less to find.'],
          ['Because cameras have no 12th setting', 'Close, but the underlying reason is that the scale cancels when dividing by w.'],
        ],
        answer: 1,
      },
    },
    {
      short: 'Two equations',
      title: 'What does one point tell us?',
      key: 'Multiply the denominator across and each point becomes two linear equations. That is the L in DLT.',
      body: `
        <p>Write the three rows of $\\U{P}$ as $\\U{p_1}, \\U{p_2}, \\U{p_3}$. The projection formula reads:</p>
        $$\\I{u} = \\frac{\\U{p_1}\\cdot\\W{X}}{\\U{p_3}\\cdot\\W{X}}$$
        <p>The trouble is that the unknown $\\U{p_3}$ sits in the <b>denominator</b>. Multiply both sides by it and move everything to one side:</p>
        $$\\U{p_1}\\cdot\\W{X} - \\I{u}\\,(\\U{p_3}\\cdot\\W{X}) = 0$$
        <p>$\\W{X}$ and $\\I{u}$ are known numbers, so this only adds and subtracts multiples of the unknowns. The fraction is gone. Do the same for $\\I{v}$:</p>
        $$\\U{p_2}\\cdot\\W{X} - \\I{v}\\,(\\U{p_3}\\cdot\\W{X}) = 0$$
        <p>A point has a $\\I{u}$ and a $\\I{v}$, so it gives exactly <b>two equations</b>.</p>`,
      task: 'Select another point and see how the two rows are built from X, Y, Z, u and v.',
      done: 'The first 8 cells hold only X, Y, Z, 1 and 0. The last 4 are the same values times −u or −v. Every one is a known number.',
      quiz: {
        q: 'Why multiply the denominator across?',
        options: [
          ['So the unknowns appear linearly and linear algebra can solve them', 'Right. This is the step that makes the method “direct linear”.'],
          ['So the pixels become whole numbers', 'It has nothing to do with whole numbers; pixels can be fractional.'],
          ['So there are fewer unknowns', 'There are still 12. What changes is the form of the equation.'],
        ],
        answer: 0,
      },
    },
    {
      short: 'How many',
      title: 'How many points are enough?',
      key: 'Two equations per point and 11 unknowns, so you need at least 6 points.',
      body: `
        <p>Stack the two rows of every point and you get one tall matrix $M$. Put the 12 unknowns in a column $\\U{p}$ and all the equations fit on one line:</p>
        $$M\\,\\U{p} = 0$$
        <p>Five points give only 10 equations, fewer than 11. That does not mean no answer; it means <b>too many</b>. Many different cameras put these 5 points on exactly the right pixels.</p>
        <p>The dashed purple house in the photo is drawn with one of those cameras. It passes through all 5 points and is wrong everywhere else.</p>
        $$2n \\ge 11 \\;\\Rightarrow\\; n \\ge 6$$`,
      task: 'Press “Show another solution” a few times, then raise the count to 6.',
      done: 'With 5 points the house can warp freely while all 5 points still fit. The 6th point locks the answer.',
      quiz: {
        q: 'What happens with only 5 points?',
        options: [
          ['No P fits them', 'The opposite: infinitely many do.'],
          ['Infinitely many P fit all 5 points', 'Right. 10 equations cannot pin down 11 unknowns.'],
          ['There is one P, just less accurate', 'Accuracy is not the issue. The answer is not unique at all.'],
        ],
        answer: 1,
      },
    },
    {
      short: 'Solve: SVD',
      title: 'What if the pixels are slightly off?',
      key: 'No p makes Mp exactly 0, so take the one that gets closest. SVD hands it to you.',
      body: `
        <p>Pixels measured in a real photo are always a little off, so the equations contradict each other. Change the goal to:</p>
        $$\\min_{\\U{p}} \\lVert M\\,\\U{p} \\rVert \\quad \\text{with} \\quad \\lVert \\U{p} \\rVert = 1$$
        <p>Fixing the length to 1 rules out the useless answer $\\U{p} = 0$.</p>
        <p>SVD finds 12 perpendicular directions and tells you how much $M$ stretches each one: the ${term('singular', 'singular values σ')}. We want $M\\U{p}$ as small as possible, so pick <b>the direction with the smallest σ</b>:</p>
        $$M = U\\Sigma V^{\\top}, \\qquad \\U{p} = \\text{last row of } V^{\\top}$$
        <p>Write those 12 numbers in rows of 4 and you have $\\U{P}$.</p>
        <p class="aside">Real code applies ${term('normalise', 'normalisation')} first to keep the numerics stable.</p>`,
      task: 'Set the pixel error to 0 and watch the last bar.',
      done: 'Without error the smallest σ drops to 0, so Mp = 0 really holds. The larger the error, the farther it sits from 0.',
      quiz: {
        q: 'Why pick the direction with the smallest σ?',
        options: [
          ['Because it brings Mp closest to 0', 'Right. σ is the length of Mp, so smaller means every equation fits better.'],
          ['Because its numbers are the smallest', 'A small σ does not mean small entries: the length of p is always 1.'],
          ['Because it is the most important component', 'Principal component analysis picks the largest. Here it is the opposite.'],
        ],
        answer: 0,
      },
    },
    {
      short: 'Unpack',
      title: 'How do we read the camera out of P?',
      key: 'P mixes K, R and t. Because K is upper-triangular and R is a rotation, they can be separated.',
      body: `
        <p>Split $\\U{P}$ into its left 3×3 block and its last column: $\\U{P} = [\\,H \\mid h\\,]$.</p>
        <p><b>Where is the camera?</b> The camera centre has no pixel of its own: $\\U{P}$ times it gives 0. Solving that gives:</p>
        $$\\E{C} = -H^{-1} h$$
        <p><b>Focal length and direction?</b> Since $H = KR$, an ${term('rq', 'RQ decomposition')} splits it into an upper-triangular matrix and a rotation:</p>
        $$H = \\underbrace{K}_{\\text{triangular}}\\;\\underbrace{R}_{\\text{rotation}}, \\qquad t = -R\\,\\E{C}$$
        <p>In the 3D view, the purple camera is the one DLT found. The closer it is to the real camera, the better the result.</p>
        <p class="aside">If K is already calibrated, what remains is the pose R, t. DLT is often used that way too.</p>`,
      task: 'Set the pixel error to 4 or more, then go from 6 points to 12 and watch the typical position error in the lower right.',
      done: 'Extra points average out each other’s errors, so the typical error shrinks. A single photo can still be lucky or unlucky: press “Measure again” to see. That is why nobody stops at 6 in practice.',
      quiz: {
        q: 'Why does RQ decomposition give exactly K and R?',
        options: [
          ['Because K is upper-triangular and R is a rotation', 'Right. Those are the two shapes RQ produces.'],
          ['Because K and R are both symmetric', 'In general neither of them is.'],
          ['Because SVD already separated them', 'SVD only found P, with everything still mixed together.'],
        ],
        answer: 0,
      },
    },
    {
      short: 'When it fails',
      title: 'When does DLT break?',
      key: 'Enough points is not enough: they also need depth. If all of them lie on one plane, DLT has no unique answer.',
      body: `
        <p>Imagine printing the house on a poster and photographing that. However many points the poster has, none of them says where something off the poster would land. That information is simply missing.</p>
        <p>In the matrix, there seem to be plenty of equations but many repeat each other, so $M$ lacks ${term('rank', 'rank')}. In the σ chart <b>more than one</b> bar drops to the floor and the answer is no longer unique.</p>
        <p><b>Nearly</b> flat is the sneakier case: you still get an answer, but a tiny pixel error is magnified many times.</p>
        <p><b>In practice</b></p>
        <ul>
          <li>Use more than 6 points, spread over different depths.</li>
          <li>With only a flat calibration board, use homographies and Zhang’s method instead.</li>
          <li>Treat DLT as a starting point, then reduce the ${term('reprojection', 'reprojection error')} with non-linear optimisation.</li>
        </ul>`,
      task: 'Slowly drag “Press the points towards one plane” to 100% and note when the purple house starts to go wrong.',
      done: 'The result degrades well before 100%. At 100% several σ reach zero together and no unique solution is left.',
      quiz: {
        q: 'You measured 50 points on a checkerboard flat on a wall. Can this DLT find P?',
        options: [
          ['Yes, 50 is far more than 6', 'There are enough of them, but they are coplanar, so most equations repeat.'],
          ['No, all the points are on one plane', 'Right. Add points at other depths, or use a planar calibration method.'],
          ['Yes, if the pixels are accurate enough', 'Even with zero error, coplanar points leave the answer ambiguous.'],
        ],
        answer: 1,
      },
    },
  ],
};

export const course = { zhTW, en };
