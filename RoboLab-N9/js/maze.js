'use strict';

// ==========================================================================
// RoboLab N9 — რობოტის ლაბირინთი (სრულად სათამაშო ლოგიკა)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initRobotMazeGame();
});

function initRobotMazeGame() {
  const gridEl = document.getElementById('maze-grid');
  const robotEl = document.getElementById('maze-robot');
  const levelBadgeEl = document.getElementById('maze-level-badge');
  const levelNameEl = document.getElementById('maze-level-name');
  const levelDescEl = document.getElementById('maze-level-desc');
  const levelPillsEl = document.getElementById('maze-level-pills');
  const sequenceBoxEl = document.getElementById('maze-sequence-box');
  const sequenceCountEl = document.getElementById('maze-sequence-count');
  const feedbackEl = document.getElementById('maze-feedback');

  const runBtn = document.getElementById('maze-run-btn');
  const clearBtn = document.getElementById('maze-clear-btn');
  const resetBtn = document.getElementById('maze-reset-btn');
  const dirButtons = document.querySelectorAll('[data-dir]');

  if (!gridEl || !robotEl) return;

  const COMMAND_META = {
    up: { label: '↑ წინ', dr: -1, dc: 0 },
    down: { label: '↓ უკან', dr: 1, dc: 0 },
    left: { label: '← მარცხნივ', dr: 0, dc: -1 },
    right: { label: '→ მარჯვნივ', dr: 0, dc: 1 }
  };

  const LEVELS = [
    {
      id: 1,
      title: 'პირველი ნაბიჯები',
      description: 'დაეხმარე რობოტს მარტივი გზით მივიდეს ოქროს ვარსკვლავამდე.',
      rows: 5,
      cols: 5,
      start: { r: 4, c: 0 },
      goal: { r: 1, c: 3 },
      obstacles: [
        [2, 0],
        [2, 1],
        [3, 2]
      ]
    },
    {
      id: 2,
      title: 'მოხვევა დაბრკოლებასთან',
      description: 'შემოუარე ლურჯ კედლებს და იპოვე თავისუფალი გზა ზედა კუთხისკენ.',
      rows: 5,
      cols: 5,
      start: { r: 4, c: 0 },
      goal: { r: 0, c: 4 },
      obstacles: [
        [3, 0],
        [3, 1],
        [3, 2],
        [1, 1],
        [1, 2],
        [1, 3]
      ]
    },
    {
      id: 3,
      title: 'ზიგზაგის გზა',
      description: 'დაგეგმე მარშრუტი ზიგზაგით, რომ ყველა დაბრკოლებას გვერდი აუარო.',
      rows: 5,
      cols: 5,
      start: { r: 4, c: 0 },
      goal: { r: 0, c: 0 },
      obstacles: [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [1, 1],
        [1, 2],
        [1, 3],
        [1, 4]
      ]
    },
    {
      id: 4,
      title: 'ლაბირინთის გასაღები',
      description: 'ახლა უფრო დიდ ლაბირინთში ხარ! ყურადღებით დაითვალე ნაბიჯები.',
      rows: 6,
      cols: 6,
      start: { r: 5, c: 0 },
      goal: { r: 0, c: 5 },
      obstacles: [
        [4, 0],
        [4, 1],
        [4, 2],
        [4, 4],
        [3, 4],
        [2, 1],
        [2, 2],
        [2, 3],
        [2, 4],
        [1, 1],
        [1, 2],
        [1, 3]
      ]
    },
    {
      id: 5,
      title: 'ინჟინერის გამოცდა',
      description: 'ბოლო გამოწვევა! გაიკვლიე გზა რთულ ლაბირინთში და დაასრულე მისია.',
      rows: 6,
      cols: 6,
      start: { r: 5, c: 2 },
      goal: { r: 0, c: 3 },
      obstacles: [
        [4, 1],
        [4, 2],
        [4, 3],
        [3, 1],
        [3, 4],
        [2, 2],
        [2, 3],
        [2, 4],
        [1, 0],
        [1, 1],
        [0, 5]
      ]
    }
  ];

  let currentLevelIdx = 0;
  let commands = [];
  let isRunning = false;
  let completedLevels = new Set();
  let robotPos = { r: 0, c: 0 };

  function isObstacle(level, r, c) {
    return level.obstacles.some(([or, oc]) => or === r && oc === c);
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
      btn.disabled = isRunning;
      btn.addEventListener('click', () => {
        if (isRunning) return;
        loadLevel(idx);
      });
      levelPillsEl.appendChild(btn);
    });
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    const level = LEVELS[currentLevelIdx];
    commands = [];
    robotPos = { ...level.start };

    gridEl.style.setProperty('--maze-rows', String(level.rows));
    gridEl.style.setProperty('--maze-cols', String(level.cols));
    robotEl.style.setProperty('--maze-rows', String(level.rows));
    robotEl.style.setProperty('--maze-cols', String(level.cols));

    if (levelBadgeEl) levelBadgeEl.textContent = `ტური ${level.id} / ${LEVELS.length}`;
    if (levelNameEl) levelNameEl.textContent = level.title;
    if (levelDescEl) levelDescEl.textContent = level.description;

    renderGrid(level);
    updateRobotTransform(robotPos.r, robotPos.c);
    renderSequence();
    hideFeedback();
    renderLevelPills();
  }

  function renderGrid(level) {
    gridEl.innerHTML = '';

    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'maze-cell';
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);

        if (r === level.start.r && c === level.start.c) {
          cell.classList.add('maze-cell--start');
          cell.setAttribute('aria-label', 'საწყისი უჯრა');
        } else if (r === level.goal.r && c === level.goal.c) {
          cell.classList.add('maze-cell--goal');
          cell.setAttribute('aria-label', 'დანიშნულების წერტილი');
          cell.innerHTML = `
            <svg class="maze-cell-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M16 4L19.6 11.4L27.8 12.6L21.9 18.3L23.3 26.5L16 22.6L8.7 26.5L10.1 18.3L4.2 12.6L12.4 11.4L16 4Z"
                fill="#F2C200" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/>
            </svg>`;
        } else if (isObstacle(level, r, c)) {
          cell.classList.add('maze-cell--obstacle');
          cell.setAttribute('aria-label', 'დაბრკოლება');
          cell.innerHTML = `
            <svg class="maze-cell-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="6" y="6" width="20" height="20" rx="5" fill="#38BDF8" opacity="0.45"/>
              <path d="M11 11L21 21M21 11L11 21" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
            </svg>`;
        }

        gridEl.appendChild(cell);
      }
    }
  }

  function updateRobotTransform(r, c) {
    const tx = `${c * 100}%`;
    const ty = `${r * 100}%`;
    robotEl.style.setProperty('--tx', tx);
    robotEl.style.setProperty('--ty', ty);
    robotEl.style.transform = `translate(${tx}, ${ty})`;
  }

  function clearVisitedCells() {
    gridEl.querySelectorAll('.maze-cell--visited').forEach((cell) => {
      cell.classList.remove('maze-cell--visited');
    });
  }

  function markVisitedCell(r, c) {
    const cell = gridEl.querySelector(`[data-row="${r}"][data-col="${c}"]`);
    if (cell) cell.classList.add('maze-cell--visited');
  }

  function renderSequence(activeIdx = -1, completedCount = 0) {
    if (!sequenceBoxEl) return;
    sequenceBoxEl.innerHTML = '';

    if (sequenceCountEl) {
      sequenceCountEl.textContent = `ბრძანებები: ${commands.length}`;
    }

    if (!commands.length) {
      const empty = document.createElement('p');
      empty.className = 'maze-sequence-empty';
      empty.textContent = 'დააჭირე მიმართულების ღილაკებს ბრძანებების დასამატებლად.';
      sequenceBoxEl.appendChild(empty);
      return;
    }

    commands.forEach((cmd, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'maze-cmd-chip';
      if (idx === activeIdx) chip.classList.add('is-running');
      else if (idx < completedCount) chip.classList.add('is-done');
      chip.disabled = isRunning;
      chip.title = 'დააჭირე წასაშლელად';
      chip.textContent = `${idx + 1}. ${COMMAND_META[cmd].label}`;
      chip.addEventListener('click', () => {
        if (isRunning) return;
        commands.splice(idx, 1);
        renderSequence();
        hideFeedback();
      });
      sequenceBoxEl.appendChild(chip);
    });
  }

  function setControlsDisabled(disabled) {
    isRunning = disabled;
    if (runBtn) runBtn.disabled = disabled;
    if (clearBtn) clearBtn.disabled = disabled;
    if (resetBtn) resetBtn.disabled = disabled;
    dirButtons.forEach((btn) => {
      btn.disabled = disabled;
    });
    renderLevelPills();
  }

  function hideFeedback() {
    if (!feedbackEl) return;
    feedbackEl.hidden = true;
    feedbackEl.innerHTML = '';
    feedbackEl.className = 'maze-feedback';
  }

  function showErrorFeedback(message) {
    if (!feedbackEl) return;
    feedbackEl.hidden = false;
    feedbackEl.className = 'maze-feedback maze-feedback--error';
    feedbackEl.innerHTML = `
      <p>${message}</p>
      <div class="maze-feedback-actions">
        <button class="maze-secondary-btn" type="button" id="maze-retry-btn">ხელახლა ცდა</button>
      </div>
    `;
    const retryBtn = document.getElementById('maze-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        resetRobotToStart();
        hideFeedback();
      });
    }
  }

  function showSuccessFeedback() {
    if (!feedbackEl) return;
    const isLastLevel = currentLevelIdx === LEVELS.length - 1;
    completedLevels.add(LEVELS[currentLevelIdx].id);
    renderLevelPills();

    feedbackEl.hidden = false;
    feedbackEl.className = 'maze-feedback maze-feedback--success';

    if (isLastLevel) {
      feedbackEl.innerHTML = `
        <p>🎉 ყოჩაღ! შენ წარმატებით გაიარე ხუთივე ტური და გახდი ლაბირინთის ოსტატი!</p>
        <div class="maze-feedback-actions">
          <button class="btn game-start-btn" type="button" id="maze-restart-all-btn">თავიდან თამაში</button>
          <a class="maze-secondary-btn" href="games.html">თამაშების გვერდზე დაბრუნება</a>
        </div>
      `;
      const restartAllBtn = document.getElementById('maze-restart-all-btn');
      if (restartAllBtn) {
        restartAllBtn.addEventListener('click', () => loadLevel(0));
      }
    } else {
      feedbackEl.innerHTML = `
        <p>🌟 შესანიშნავია! რობოტმა წარმატებით მიაღწია ვარსკვლავს!</p>
        <div class="maze-feedback-actions">
          <button class="btn game-start-btn" type="button" id="maze-next-level-btn">შემდეგი ტური</button>
        </div>
      `;
      const nextBtn = document.getElementById('maze-next-level-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => loadLevel(currentLevelIdx + 1));
      }
    }
  }

  function resetRobotToStart() {
    const level = LEVELS[currentLevelIdx];
    robotPos = { ...level.start };
    robotEl.classList.remove('is-bumped');
    clearVisitedCells();
    updateRobotTransform(robotPos.r, robotPos.c);
    renderSequence();
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function runSequence() {
    if (isRunning) return;
    hideFeedback();

    if (!commands.length) {
      showErrorFeedback('ჯერ დაამატე მოძრაობის ბრძანებები, შემდეგ კი დააჭირე „გაშვებას“.');
      return;
    }

    const level = LEVELS[currentLevelIdx];
    resetRobotToStart();
    setControlsDisabled(true);

    let r = level.start.r;
    let c = level.start.c;

    for (let i = 0; i < commands.length; i++) {
      renderSequence(i, i);
      const step = COMMAND_META[commands[i]];
      const nr = r + step.dr;
      const nc = c + step.dc;

      const outOfBounds = nr < 0 || nr >= level.rows || nc < 0 || nc >= level.cols;
      if (outOfBounds || isObstacle(level, nr, nc)) {
        robotEl.classList.add('is-bumped');
        await wait(420);
        robotEl.classList.remove('is-bumped');
        setControlsDisabled(false);
        renderSequence(-1, i);
        showErrorFeedback(
          outOfBounds
            ? 'უი! რობოტი ლაბირინთის საზღვარს გასცდა. შეცვალე ბრძანებები და სცადე თავიდან!'
            : 'უი! რობოტი დაბრკოლებას შეეჯახა. შეცვალე გზა და სცადე თავიდან!'
        );
        return;
      }

      markVisitedCell(r, c);
      r = nr;
      c = nc;
      robotPos = { r, c };
      updateRobotTransform(r, c);
      await wait(340);

      if (r === level.goal.r && c === level.goal.c) {
        setControlsDisabled(false);
        renderSequence(-1, i + 1);
        showSuccessFeedback();
        return;
      }
    }

    setControlsDisabled(false);
    renderSequence(-1, commands.length);
    showErrorFeedback('რობოტმა ყველა ბრძანება შეასრულა, მაგრამ ვარსკვლავამდე ჯერ არ მისულა. დაამატე ნაბიჯები!');
  }

  dirButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isRunning) return;
      const dir = btn.dataset.dir;
      if (!COMMAND_META[dir]) return;
      commands.push(dir);
      hideFeedback();
      renderSequence();
    });
  });

  if (runBtn) {
    runBtn.addEventListener('click', runSequence);
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (isRunning) return;
      commands = [];
      resetRobotToStart();
      hideFeedback();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (isRunning) return;
      loadLevel(currentLevelIdx);
    });
  }

  loadLevel(0);
}
