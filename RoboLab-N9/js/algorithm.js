'use strict';

// ==========================================================================
// RoboLab N9 — დაალაგე ალგორითმი (სრულად სათამაშო ლოგიკა)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initAlgorithmGame();
});

function initAlgorithmGame() {
  const listEl = document.getElementById('algo-cards-list');
  const levelPillsEl = document.getElementById('algo-level-pills');
  const levelBadgeEl = document.getElementById('algo-level-badge');
  const progressCountEl = document.getElementById('algo-progress-count');
  const progressBarEl = document.getElementById('algo-progress-bar');
  const taskIconEl = document.getElementById('algo-task-icon');
  const taskTitleEl = document.getElementById('algo-task-title');
  const taskDescEl = document.getElementById('algo-task-desc');
  const checkBtn = document.getElementById('algo-check-btn');
  const resetBtn = document.getElementById('algo-reset-btn');
  const feedbackEl = document.getElementById('algo-feedback');

  if (!listEl) return;

  const STORAGE_KEY = 'robolab_n9_algorithm_progress_v1';

  const LEVELS = [
    {
      id: 1,
      icon: '🪥',
      title: 'კბილების გახეხვა',
      description: 'დაალაგე ნაბიჯები სწორი თანმიმდევრობით, რომ კბილები სუფთად გაიხეხო.',
      hint: 'დაფიქრდი: ჯერ ჯაგრისი და პასტა გვჭირდება, ბოლოს კი პირის გამოვლება.',
      steps: [
        { id: 't1', icon: '🪥', text: 'აიღე კბილის ჯაგრისი' },
        { id: 't2', icon: '🧴', text: 'წაუსვი კბილის პასტა ჯაგრისზე' },
        { id: 't3', icon: '✨', text: 'გაიხეხე კბილები წრიული მოძრაობით' },
        { id: 't4', icon: '💧', text: 'გამოივლე პირი სუფთა წყლით' }
      ]
    },
    {
      id: 2,
      icon: '🌸',
      title: 'ყვავილის დარგვა',
      description: 'დაეხმარე პატარა მებაღეს ლამაზი ყვავილის დარგვაში.',
      hint: 'ჯერ ქოთანი და მიწა მოამზადე, შემდეგ ჩადე თესლი და მორწყე.',
      steps: [
        { id: 'f1', icon: '🪴', text: 'აიღე ქოთანი და ჩაყარე მიწა' },
        { id: 'f2', icon: '🌱', text: 'ჩადე ყვავილის თესლი მიწაში' },
        { id: 'f3', icon: '🚿', text: 'მორწყე თესლი წყლით' },
        { id: 'f4', icon: '☀️', text: 'დადგი ქოთანი მზიან ადგილას' }
      ]
    },
    {
      id: 3,
      icon: '🥪',
      title: 'სენდვიჩის მომზადება',
      description: 'მოამზადე გემრიელი სენდვიჩი სწორი ალგორითმით!',
      hint: 'პირველ რიგში პური აიღე, შიგნით ინგრედიენტები მოათავსე და ბოლოს მეორე ნაჭერი დააფარე.',
      steps: [
        { id: 's1', icon: '🍞', text: 'აიღე პურის ორი ნაჭერი' },
        { id: 's2', icon: '🧈', text: 'წაუსვი პურს კარაქი ან სოუსი' },
        { id: 's3', icon: '🧀', text: 'დაადე ყველი და ბოსტნეული' },
        { id: 's4', icon: '🥪', text: 'დააფარე ზემოდან მეორე ნაჭერი პური' }
      ]
    },
    {
      id: 4,
      icon: '🎒',
      title: 'სკოლისთვის მომზადება',
      description: 'დილაა! დაალაგე მოქმედებები ისე, რომ სკოლაში დროულად წახვიდე.',
      hint: 'ჯერ გაიღვიძე და ისაუზმე, შემდეგ ჩაალაგე ჩანთა და ჩაიცვი ფეხსაცმელი.',
      steps: [
        { id: 'sc1', icon: '⏰', text: 'გაიღვიძე დილით და ჩაიცვი ტანსაცმელი' },
        { id: 'sc2', icon: '🥣', text: 'ისაუზმე გემრიელად' },
        { id: 'sc3', icon: '🎒', text: 'ჩაალაგე წიგნები და რვეულები ჩანთაში' },
        { id: 'sc4', icon: '👟', text: 'ჩაიცვი ფეხსაცმელი' },
        { id: 'sc5', icon: '🏫', text: 'გაემართე სკოლისკენ' }
      ]
    },
    {
      id: 5,
      icon: '🧱',
      title: 'ლეგოს მოდელის აწყობა',
      description: 'ააწყვე ფერადი ლეგოს მანქანა ნაბიჯ-ნაბიჯ.',
      hint: 'ყუთის გახსნისა და ინსტრუქციის ნახვის შემდეგ ჯერ ძირი ააწყვე, ბოლოს კი შეამოწმე.',
      steps: [
        { id: 'l1', icon: '📦', text: 'გახსენი ყუთი და დაალაგე დეტალები' },
        { id: 'l2', icon: '📖', text: 'დაათვალიერე აწყობის ინსტრუქცია' },
        { id: 'l3', icon: '🧱', text: 'ააწყვე მოდელის მყარი ძირი' },
        { id: 'l4', icon: '🔧', text: 'დაამაგრე ზედა ნაწილები და ბორბლები' },
        { id: 'l5', icon: '🏆', text: 'შეამოწმე აწყობილი მოდელი' }
      ]
    },
    {
      id: 6,
      icon: '🤖',
      title: 'რობოტის დახმარება დავალებაში',
      description: 'დაეხმარე რობოტს გადაიტანოს ყუთი დანიშნულების ადგილას.',
      hint: 'პროგრამის გაშვებამდე შეამოწმე ბატარეა და დაწერე ბრძანებები.',
      steps: [
        { id: 'r1', icon: '🔋', text: 'შეამოწმე, აქვს თუ არა რობოტს ენერგია' },
        { id: 'r2', icon: '💻', text: 'დაწერე მოძრაობის ბრძანებები' },
        { id: 'r3', icon: '▶️', text: 'გაუშვი პროგრამა რობოტზე' },
        { id: 'r4', icon: '📦', text: 'რობოტი მივა და აიღებს ყუთს' },
        { id: 'r5', icon: '🎯', text: 'მიიტანს ყუთს დანიშნულების ადგილას' }
      ]
    },
    {
      id: 7,
      icon: '☕',
      title: 'ჩაის მომზადება',
      description: 'დაალაგე 6 ნაბიჯი სწორად, რომ არომატული ჩაი მოამზადო.',
      hint: 'ჯერ წყალი ჩაასხი და აადუღე, შემდეგ ჩადე ჩაის პაკეტი ფინჯანში.',
      steps: [
        { id: 'te1', icon: '💧', text: 'ჩაასხი სუფთა წყალი ჩაიდანში' },
        { id: 'te2', icon: '🔥', text: 'აადუღე წყალი' },
        { id: 'te3', icon: '🫖', text: 'ჩადე ჩაის პაკეტი ფინჯანში' },
        { id: 'te4', icon: '☕', text: 'დაასხი ცხელი წყალი ფინჯანში' },
        { id: 'te5', icon: '⏳', text: 'დაელოდე 2–3 წუთი დასაყენებლად' },
        { id: 'te6', icon: '🍯', text: 'დაამატე ცოტა თაფლი ან ლიმონი' }
      ]
    },
    {
      id: 8,
      icon: '⚙️',
      title: 'რობოტის აწყობა RoboLab-ში',
      description: 'ბოლო გამოცდა! შექმენი და გამოსცადე ნამდვილი მინი რობოტი.',
      hint: 'მექანიკური აწყობის შემდეგ შეაერთე სენსორები, ჩატვირთე კოდი და ბოლოს გატესტე.',
      steps: [
        { id: 'rl1', icon: '📋', text: 'მოამზადე სქემა და საჭირო დეტალები' },
        { id: 'rl2', icon: '⚙️', text: 'ააწყვე რობოტის კორპუსი და ბორბლები' },
        { id: 'rl3', icon: '🔌', text: 'შეაერთე ძრავები და სენსორები' },
        { id: 'rl4', icon: '💾', text: 'ჩატვირთე მართვის კოდი' },
        { id: 'rl5', icon: '🧪', text: 'ჩაატარე ტესტირება საცდელ ტრასაზე' },
        { id: 'rl6', icon: '✅', text: 'გამოასწორე ხარვეზი და დაასრულე პროექტი' }
      ]
    }
  ];

  let currentLevelIdx = 0;
  let completedLevels = new Set();
  let currentOrder = [];
  let isLevelSolved = false;
  let dragSrcIdx = null;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.completed)) {
        completedLevels = new Set(
          parsed.completed.filter((id) => LEVELS.some((lvl) => lvl.id === id))
        );
      }
      if (
        typeof parsed.currentLevelIdx === 'number' &&
        parsed.currentLevelIdx >= 0 &&
        parsed.currentLevelIdx < LEVELS.length
      ) {
        currentLevelIdx = parsed.currentLevelIdx;
      }
    } catch {
      // ignore storage errors
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentLevelIdx,
          completed: Array.from(completedLevels)
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  function shuffleDifferent(items) {
    const arr = items.map((item) => ({ ...item }));
    for (let attempt = 0; attempt < 10; attempt++) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      const isSame = arr.every((item, idx) => item.id === items[idx].id);
      if (!isSame) return arr;
    }
    // Fallback swap if still identical
    [arr[0], arr[1]] = [arr[1], arr[0]];
    return arr;
  }

  function renderProgressHeader() {
    const total = LEVELS.length;
    const doneCount = completedLevels.size;
    const pct = Math.round((doneCount / total) * 100);

    if (levelBadgeEl) {
      levelBadgeEl.textContent = `ტური ${LEVELS[currentLevelIdx].id} / ${total}`;
    }
    if (progressCountEl) {
      progressCountEl.textContent = `დასრულებული ტურები: ${doneCount} / ${total}`;
    }
    if (progressBarEl) {
      progressBarEl.style.width = `${pct}%`;
    }
  }

  function renderLevelPills() {
    if (!levelPillsEl) return;
    levelPillsEl.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'maze-level-pill';
      if (idx === currentLevelIdx) btn.classList.add('is-active');
      if (completedLevels.has(lvl.id)) btn.classList.add('is-done');
      btn.textContent = String(lvl.id);
      btn.setAttribute('aria-label', `ტური ${lvl.id}`);
      btn.addEventListener('click', () => loadLevel(idx));
      levelPillsEl.appendChild(btn);
    });
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    isLevelSolved = false;
    const level = LEVELS[currentLevelIdx];
    currentOrder = shuffleDifferent(level.steps);
    saveProgress();

    if (taskIconEl) taskIconEl.textContent = level.icon;
    if (taskTitleEl) taskTitleEl.textContent = level.title;
    if (taskDescEl) taskDescEl.textContent = level.description;

    renderProgressHeader();
    renderLevelPills();
    renderCards();
    hideFeedback();
    if (checkBtn) checkBtn.disabled = false;
  }

  function moveCard(fromIdx, toIdx) {
    if (isLevelSolved) return;
    if (toIdx < 0 || toIdx >= currentOrder.length || fromIdx === toIdx) return;
    const [moved] = currentOrder.splice(fromIdx, 1);
    currentOrder.splice(toIdx, 0, moved);
    hideFeedback();
    renderCards();
  }

  function renderCards(statusList = null) {
    listEl.innerHTML = '';

    currentOrder.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'algo-step-card';
      li.draggable = !isLevelSolved;
      li.dataset.index = String(idx);

      if (statusList) {
        li.classList.add(statusList[idx] ? 'is-correct' : 'is-wrong');
      }

      li.innerHTML = `
        <span class="algo-drag-handle" aria-hidden="true">⋮⋮</span>
        <span class="algo-step-num">${idx + 1}</span>
        <span class="algo-step-icon" aria-hidden="true">${step.icon}</span>
        <span class="algo-step-text">${step.text}</span>
        <div class="algo-step-arrows">
          <button class="algo-arrow-btn" type="button" data-move="up" aria-label="ზემოთ გადატანა" ${
            idx === 0 || isLevelSolved ? 'disabled' : ''
          }>↑</button>
          <button class="algo-arrow-btn" type="button" data-move="down" aria-label="ქვემოთ გადატანა" ${
            idx === currentOrder.length - 1 || isLevelSolved ? 'disabled' : ''
          }>↓</button>
        </div>
      `;

      // Arrow controls
      const upBtn = li.querySelector('[data-move="up"]');
      const downBtn = li.querySelector('[data-move="down"]');
      if (upBtn) {
        upBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          moveCard(idx, idx - 1);
        });
      }
      if (downBtn) {
        downBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          moveCard(idx, idx + 1);
        });
      }

      // Drag and drop events
      li.addEventListener('dragstart', (e) => {
        if (isLevelSolved) {
          e.preventDefault();
          return;
        }
        dragSrcIdx = idx;
        li.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(idx));
        }
      });

      li.addEventListener('dragover', (e) => {
        if (isLevelSolved) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        if (dragSrcIdx !== null && dragSrcIdx !== idx) {
          li.classList.add('is-drag-over');
        }
      });

      li.addEventListener('dragleave', () => {
        li.classList.remove('is-drag-over');
      });

      li.addEventListener('drop', (e) => {
        if (isLevelSolved) return;
        e.preventDefault();
        li.classList.remove('is-drag-over');
        if (dragSrcIdx !== null && dragSrcIdx !== idx) {
          moveCard(dragSrcIdx, idx);
        }
        dragSrcIdx = null;
      });

      li.addEventListener('dragend', () => {
        dragSrcIdx = null;
        li.classList.remove('is-dragging');
        listEl.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
      });

      listEl.appendChild(li);
    });
  }

  function hideFeedback() {
    if (!feedbackEl) return;
    feedbackEl.hidden = true;
    feedbackEl.innerHTML = '';
    feedbackEl.className = 'maze-feedback';
  }

  function checkAnswer() {
    if (isLevelSolved) return;
    const level = LEVELS[currentLevelIdx];
    const matches = currentOrder.map((step, idx) => step.id === level.steps[idx].id);
    const correctCount = matches.filter(Boolean).length;
    const allCorrect = correctCount === level.steps.length;

    renderCards(matches);

    if (allCorrect) {
      isLevelSolved = true;
      completedLevels.add(level.id);
      saveProgress();
      renderProgressHeader();
      renderLevelPills();
      renderCards(matches);
      if (checkBtn) checkBtn.disabled = true;

      const isLast = currentLevelIdx === LEVELS.length - 1;
      feedbackEl.hidden = false;
      feedbackEl.className = 'maze-feedback maze-feedback--success';

      if (isLast && completedLevels.size === LEVELS.length) {
        feedbackEl.innerHTML = `
          <p>🎉 გილოცავ! შენ წარმატებით დაალაგე რვავე ალგორითმი და დაამარცხე ყველა ტური!</p>
          <div class="maze-feedback-actions">
            <button class="btn game-start-btn" type="button" id="algo-replay-all-btn">ყველა ტურის თავიდან გავლა</button>
            <a class="maze-secondary-btn" href="games.html">თამაშების გვერდზე დაბრუნება</a>
          </div>
        `;
        const replayAllBtn = document.getElementById('algo-replay-all-btn');
        if (replayAllBtn) {
          replayAllBtn.addEventListener('click', () => {
            completedLevels.clear();
            loadLevel(0);
          });
        }
      } else {
        const nextIdx = (currentLevelIdx + 1) % LEVELS.length;
        feedbackEl.innerHTML = `
          <p>🌟 ყოჩაღ! ალგორითმი სრულიად სწორია! ნაბიჯები იდეალურად დაალაგე.</p>
          <div class="maze-feedback-actions">
            <button class="btn game-start-btn" type="button" id="algo-next-btn">შემდეგი ტური</button>
          </div>
        `;
        const nextBtn = document.getElementById('algo-next-btn');
        if (nextBtn) {
          nextBtn.addEventListener('click', () => loadLevel(nextIdx));
        }
      }
    } else {
      feedbackEl.hidden = false;
      feedbackEl.className = 'maze-feedback maze-feedback--error';
      feedbackEl.innerHTML = `
        <p>🤔 თითქმის გამოგივიდა! სწორ ადგილზეა ${correctCount} ნაბიჯი ${level.steps.length}-დან.</p>
        <p style="font-weight: 500;">მინიშნება: ${level.hint}</p>
      `;
    }
  }

  if (checkBtn) {
    checkBtn.addEventListener('click', checkAnswer);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      loadLevel(currentLevelIdx);
    });
  }

  loadProgress();
  loadLevel(currentLevelIdx);
}
