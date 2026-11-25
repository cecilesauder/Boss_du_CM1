const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

/**
 * Charge fractions.js dans un contexte isolé.
 * Le module est prévu pour le navigateur et ne possède pas d'exports CommonJS :
 * on expose donc explicitement les fonctions utiles uniquement dans ce banc de test.
 */
function loadFractionModule() {
  const sourcePath = path.join(__dirname, '..', 'js', 'fractions.js');
  const source = fs.readFileSync(sourcePath, 'utf8');
  const elements = new Map();

  class FakeElement {
    constructor(id) {
      this.id = id;
      this.classList = {
        values: new Set(),
        add: (...names) => names.forEach((name) => this.classList.values.add(name)),
        remove: (...names) => names.forEach((name) => this.classList.values.delete(name)),
        contains: (name) => this.classList.values.has(name)
      };
      this.textContent = '';
      this.innerHTML = '';
      this.disabled = false;
      this.value = '';
    }
  }

  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new FakeElement(id));
      return elements.get(id);
    }
  };

  const profile = {
    points: 0,
    fractionStats: { correct: 0, wrong: 0, series: 0, bestSeries: 0 }
  };
  const dailyCalls = [];
  let saveCalls = 0;

  const context = {
    console,
    document,
    window: {},
    getProfile: () => profile,
    dailyRecord: (type, points) => dailyCalls.push({ type, points }),
    saveData: () => { saveCalls += 1; },
    updateHeader: () => {},
    setGameActive: () => {},
    stopWorkTimer: () => {}
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(`${source}\n\n globalThis.__fractionTests = {\n  levels: FRACTION_ADVENTURE_LEVELS,\n  state: fractionAdventureState,\n  questionsPerLevel: FRACTION_ADVENTURE_QUESTIONS_PER_LEVEL,\n  fracHTML: fractionAdventureFracHTML,\n  buildUniqueOptions: fractionAdventureBuildUniqueOptions,\n  generateQuestion: fractionAdventureGenerateQuestion,\n  finalizeAnswer: fractionAdventureFinalizeAnswer,\n  showLevelSummary: fractionAdventureShowLevelSummary\n};`, context, { filename: sourcePath });

  return { api: context.__fractionTests, elements, profile, dailyCalls, getSaveCalls: () => saveCalls };
}

function assertQuestionShape(question, level) {
  assert.equal(typeof question.prompt, 'string', `niveau ${level}: prompt absent`);
  assert.equal(typeof question.explanation, 'string', `niveau ${level}: explication absente`);
  assert.ok(question.inputType, `niveau ${level}: type de saisie absent`);

  if (question.inputType === 'qcm') {
    assert.ok(Array.isArray(question.options), `niveau ${level}: options absentes`);
    assert.equal(question.options.length, 4, `niveau ${level}: un QCM doit avoir 4 options`);
    assert.equal(new Set(question.options.map((option) => option.label)).size, 4, `niveau ${level}: options dupliquées`);
    assert.equal(question.options.filter((option) => option.correct).length, 1, `niveau ${level}: il faut une seule bonne réponse`);
  }
  if (question.inputType === 'slider') {
    assert.equal(typeof question.maxTicks, 'number');
    assert.equal(typeof question.targetTick, 'number');
    assert.ok(question.targetTick >= 1 && question.targetTick < question.maxTicks);
  }
  if (question.inputType === 'text') {
    assert.equal(typeof question.expectedNumber, 'number');
    assert.ok(Number.isFinite(question.expectedNumber));
  }
}

test('le catalogue contient six niveaux progressifs dans le bon ordre', () => {
  const { api } = loadFractionModule();
  assert.equal(api.levels.length, 6);
  assert.equal(api.levels.map((level) => level.id).join(','), '1,2,3,4,5,6');
  assert.equal(api.questionsPerLevel, 5);
});

test('chaque niveau génère des questions valides et des QCM sans doublons', () => {
  const { api } = loadFractionModule();
  for (let level = 1; level <= 6; level += 1) {
    // Plusieurs tirages couvrent les différents types aléatoires de chaque niveau.
    for (let attempt = 0; attempt < 80; attempt += 1) {
      assertQuestionShape(api.generateQuestion(level), level);
    }
  }
});

test('le générateur d’options conserve la bonne réponse et élimine les doublons', () => {
  const { api } = loadFractionModule();
  const options = api.buildUniqueOptions(
    { label: 'bonne', key: 'correct' },
    [
      { label: 'doublon', key: 'correct' },
      { label: 'fausse 1', key: 'wrong-1' },
      { label: 'fausse 1 bis', key: 'wrong-1' },
      { label: 'fausse 2', key: 'wrong-2' },
      { label: 'fausse 3', key: 'wrong-3' }
    ],
    4
  );
  assert.equal(options.length, 4);
  assert.equal(options.filter((option) => option.correct).length, 1);
  assert.equal(new Set(options.map((option) => option.label)).size, 4);
});

test('le rendu HTML des fractions sépare bien numérateur et dénominateur', () => {
  const { api } = loadFractionModule();
  const html = api.fracHTML(3, 8);
  assert.match(html, /fraction-num/);
  assert.match(html, />3<\/span>/);
  assert.match(html, /fraction-den/);
  assert.match(html, />8<\/span>/);
});

test('une bonne réponse attribue les points au profil et à la statistique quotidienne', () => {
  const { api, profile, dailyCalls, getSaveCalls } = loadFractionModule();
  api.state.score = 0;
  api.state.streak = 0;
  api.state.palierCorrect = 0;
  api.state.palierPoints = 0;
  api.state.currentQuestion = { explanation: 'Explication de test' };

  api.finalizeAnswer(true);

  assert.equal(api.state.score, 25);
  assert.equal(api.state.streak, 1);
  assert.equal(api.state.palierCorrect, 1);
  assert.equal(api.state.palierPoints, 25);
  assert.equal(profile.points, 25);
  assert.equal(profile.fractionStats.correct, 1);
  assert.equal(profile.fractionStats.series, 1);
  assert.deepEqual(dailyCalls, [{ type: 'fractions', points: 25 }]);
  assert.equal(getSaveCalls(), 1);
});

test('une mauvaise réponse remet la série à zéro sans attribuer de points', () => {
  const { api, profile, dailyCalls, getSaveCalls } = loadFractionModule();
  api.state.score = 40;
  api.state.streak = 3;
  api.state.currentQuestion = { explanation: 'Relis la leçon.' };
  profile.fractionStats.series = 3;

  api.finalizeAnswer(false);

  assert.equal(api.state.score, 40);
  assert.equal(api.state.streak, 0);
  assert.equal(profile.points, 0);
  assert.equal(profile.fractionStats.wrong, 1);
  assert.equal(profile.fractionStats.series, 0);
  assert.deepEqual(dailyCalls, []);
  assert.equal(getSaveCalls(), 1);
});

test('un palier validé débloque le niveau suivant à partir de trois réussites', () => {
  const { api, elements } = loadFractionModule();
  api.state.currentLevel = 1;
  api.state.unlockedLevel = 1;
  api.state.palierCorrect = 3;
  api.state.palierPoints = 75;
  api.state.starsPerLevel[1] = 0;

  api.showLevelSummary();

  assert.equal(api.state.unlockedLevel, 2);
  assert.equal(api.state.starsPerLevel[1], 1);
  assert.equal(elements.get('summaryCorrect').textContent, '3 / 5');
  assert.equal(elements.get('summaryPoints').textContent, '+75');
  assert.equal(elements.get('btnNextLevel').classList.contains('hidden'), false);
});

test('un palier avec moins de trois réussites ne débloque pas la suite', () => {
  const { api, elements } = loadFractionModule();
  api.state.currentLevel = 2;
  api.state.unlockedLevel = 2;
  api.state.palierCorrect = 2;
  api.state.palierPoints = 40;
  api.state.starsPerLevel[2] = 0;

  api.showLevelSummary();

  assert.equal(api.state.unlockedLevel, 2);
  assert.equal(api.state.starsPerLevel[2], 0);
  assert.equal(elements.get('summaryCorrect').textContent, '2 / 5');
  assert.equal(elements.get('btnNextLevel').classList.contains('hidden'), true);
});
