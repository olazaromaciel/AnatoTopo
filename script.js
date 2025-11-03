// Gabarito fornecido (1..18)
const labels = [
  'Epiglote',
  'Aritenóide Direita',
  'Aritenóide Esquerda',
  'Ádito da Laringe',
  'Istmo das Fauces',
  'Osso Hióide',
  'Mucosa',
  'Camada Mucosa',
  'Camada Muscular',
  'Camada Adventícia',
  'Camada Adventícia', // 11
  'Camada Muscular',   // 12
  'Camada Mucosa',     // 13
  'Mucosa',            // 14
  'Músculo Traqueal',
  'Ligamento Interanelar',
  'Região Infraglótica',
  'Pregas Vocais',
  'Região Glótica',
];

// Monta o array de questões com imagem (base path, sem extensão) e correta
const quizData = labels.map((name, idx) => ({
  imgBase: `imagens pesco/${idx + 1}`,
  correta: name,
}));

// Embaralha array in-place (Fisher-Yates)
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Estado do jogo
let currentIndex = 0;
let score = 0;
let quizSequence = [];

// Elementos
const imgEl = document.getElementById('question-image');
const optionsEl = document.getElementById('options');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('next-btn');
const progressEl = document.getElementById('progress');
const scoreEl = document.getElementById('score');
const resultsSection = document.getElementById('results');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');
const progressFillEl = document.getElementById('progress-fill');

// Inicialização
function startGame() {
  currentIndex = 0;
  score = 0;
  scoreEl.textContent = `Pontuação: ${score}`;
  resultsSection.hidden = true;
  document.querySelector('.quiz').style.display = 'grid';
  // Embaralha a sequência de questões a cada partida
  quizSequence = shuffle([...quizData]);
  loadQuestion();
}

function loadQuestion() {
  const total = quizData.length;
  if (currentIndex >= total) {
    endGame();
    return;
  }

  const q = quizSequence[currentIndex];
  // Define a imagem tentando .webp e caindo para .png
  setImageWithFallback(imgEl, q.imgBase);
  imgEl.alt = `Questão ${currentIndex + 1}`;

  // Gera incorretas automaticamente a partir das labels globais (exclui a correta pelo texto)
  const pool = labels.filter((n) => n !== q.correta);
  const incorretas = shuffle(pool).slice(0, 3);
  const opts = shuffle([q.correta, ...incorretas]);

  optionsEl.innerHTML = '';
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  nextBtn.disabled = true;

  opts.forEach((text) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.type = 'button';
    btn.textContent = text;
    btn.addEventListener('click', () => handleAnswer(btn, text === q.correta));
    optionsEl.appendChild(btn);
  });

  progressEl.textContent = `Questão ${currentIndex + 1}/${total}`;
  if (progressFillEl) {
    const pct = Math.round(((currentIndex) / total) * 100);
    progressFillEl.style.width = pct + '%';
  }
}

function handleAnswer(button, isCorrect) {
  // Desabilita todas opções
  const buttons = optionsEl.querySelectorAll('button');
  buttons.forEach((b) => (b.disabled = true));

  // Marca estilos e feedback
  if (isCorrect) {
    button.classList.add('option-correct');
    feedbackEl.textContent = 'Acertou!';
    feedbackEl.classList.add('ok');
    score += 1;
    scoreEl.textContent = `Pontuação: ${score}`;
    // avanço automático rápido para a próxima
    nextBtn.disabled = true;
    setTimeout(() => {
      currentIndex += 1;
      loadQuestion();
    }, 300);
  } else {
    button.classList.add('option-wrong');
    feedbackEl.textContent = 'Errou!';
    feedbackEl.classList.add('err');
    // destacar a correta
    const correctBtn = Array.from(buttons).find((b) => b.textContent === quizSequence[currentIndex].correta);
    if (correctBtn) correctBtn.classList.add('option-correct');
    nextBtn.disabled = false;
  }
}

nextBtn.addEventListener('click', () => {
  currentIndex += 1;
  loadQuestion();
});

function endGame() {
  document.querySelector('.quiz').style.display = 'none';
  finalScoreEl.textContent = `Você acertou ${score} de ${quizSequence.length} estruturas.`;
  resultsSection.hidden = false;
  if (progressFillEl) progressFillEl.style.width = '100%';
}

restartBtn.addEventListener('click', startGame);

// Pré-carregamento básico de imagens para transições mais suaves
function preloadImages() {
  (quizSequence.length ? quizSequence : quizData).forEach((q) => {
    const img = new Image();
    // Tenta webp primeiro (mais leve), depois png
    img.src = encodeURI(`${q.imgBase}.webp`);
    img.onerror = () => {
      img.src = encodeURI(`${q.imgBase}.png`);
    };
  });
}

function setImageWithFallback(imgElement, basePath) {
  const webpSrc = encodeURI(`${basePath}.webp`);
  const pngSrc = encodeURI(`${basePath}.png`);
  
  // Limpa handlers anteriores
  imgElement.onerror = null;
  imgElement.onload = null;
  
  // Tenta webp primeiro (versão mais leve)
  imgElement.onerror = function onErr() {
    if (imgElement.dataset.fallback !== 'png') {
      imgElement.dataset.fallback = 'png';
      imgElement.src = pngSrc;
    } else {
      // Evita loop infinito se ambos falharem
      imgElement.onerror = null;
      console.warn(`Não foi possível carregar imagem: ${basePath}`);
    }
  };
  
  imgElement.onload = function onLoad() {
    // Limpa handlers após sucesso
    imgElement.onerror = null;
    imgElement.onload = null;
  };
  
  imgElement.dataset.fallback = 'webp';
  imgElement.src = webpSrc;
}

preloadImages();
startGame();


