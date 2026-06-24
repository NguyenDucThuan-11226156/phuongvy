const config = {
  girlName: "Phương Vy",
  yourName: "Anh",
  firstDate: "từ khoảnh khắc đầu tiên",
  finalLine:
    "Anh sẽ không chỉ nói thương em hôm nay. Anh muốn chứng minh điều đó bằng thật nhiều ngày tử tế phía trước.",
};

const messages = [
  {
    title: "Anh có điều muốn nói...",
    body: "Từ lúc quen em, những điều nhỏ xíu cũng tự nhiên có thêm lý do để vui.",
  },
  {
    title: "Anh thích cách em xuất hiện",
    body: "Không ồn ào, không cần cố gắng, vậy mà vẫn làm một ngày của anh dịu lại chỉ bằng một tin nhắn.",
  },
  {
    title: "Anh thích cả những điều rất nhỏ",
    body: "Nụ cười của em, cách em kể chuyện, cả những lúc em im lặng cũng khiến anh muốn được ở gần hơn.",
  },
  {
    title: "Anh muốn được ở cạnh em",
    body: "Không chỉ những lúc vui, mà cả những ngày mệt, những lúc em cần một người lắng nghe thật kiên nhẫn.",
  },
  {
    title: "Nên hôm nay anh muốn thật rõ ràng",
    body: "Anh thích em. Thích một cách nghiêm túc, chân thành, và muốn cùng em viết tiếp những ngày sau.",
  },
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const canvas = $("#skyCanvas");
const ctx = canvas.getContext("2d");
const startBtn = $("#startBtn");
const envelopeBtn = $("#envelopeBtn");
const musicBtn = $("#musicBtn");
const messagePanel = $("#messagePanel");
const proposalPanel = $("#proposalPanel");
const answerPanel = $("#answerPanel");
const messageTitle = $("#messageTitle");
const messageBody = $("#messageBody");
const stepCount = $("#stepCount");
const progressBar = $("#progressBar");
const prevBtn = $("#prevBtn");
const nextBtn = $("#nextBtn");
const yesBtn = $("#yesBtn");
const noBtn = $("#noBtn");
const proposalActions = $("#proposalActions");
const toast = $("#toast");
const replayBtn = $("#replayBtn");
const answerText = $("#answerText");
const introText = $("#introText");
const videoCards = $$("[data-video-card]");
const photoCards = $$("[data-photo-card]");
const weddingMusicPlayer = $("#weddingMusicPlayer");

let currentStep = 0;
let skyParticles = [];
let isMusicPlaying = false;
let typingTimer;

function applyConfig() {
  document.title = `Gửi ${config.girlName}`;
  $$("[data-girl-name]").forEach((node) => {
    node.textContent = config.girlName;
  });

  typeText(
    introText,
    `Có những ngày bình thường trở nên đáng nhớ chỉ vì có em xuất hiện ${config.firstDate}.`
  );
  answerText.textContent = config.finalLine;
}

function setupVideoMoments() {
  videoCards.forEach((card) => {
    const video = card.querySelector("video");

    if (!video) return;

    video.addEventListener("loadedmetadata", () => {
      card.classList.add("has-video");
    });

    video.addEventListener("error", () => {
      card.classList.remove("has-video");
    });

    video.addEventListener("play", () => {
      if (isMusicPlaying) {
        setWeddingMusic(false);
      }
    });

    video.load();
  });
}

function setupPhotoGallery() {
  photoCards.forEach((card) => {
    const image = card.querySelector("img");

    if (!image) return;

    const syncPhotoState = () => {
      card.classList.toggle("has-photo", image.complete && image.naturalWidth > 0);
    };

    image.addEventListener("load", syncPhotoState);
    image.addEventListener("error", syncPhotoState);
    syncPhotoState();
  });
}

function typeText(element, text) {
  window.clearInterval(typingTimer);
  element.textContent = "";

  let index = 0;
  typingTimer = window.setInterval(() => {
    element.textContent = text.slice(0, index);
    index += 1;

    if (index > text.length) {
      window.clearInterval(typingTimer);
    }
  }, 28);
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createParticle(type) {
  return {
    type,
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: type === "heart" ? 6 + Math.random() * 15 : 1 + Math.random() * 2.6,
    speed: type === "heart" ? 0.22 + Math.random() * 0.54 : 0.04 + Math.random() * 0.1,
    opacity: type === "heart" ? 0.09 + Math.random() * 0.18 : 0.38 + Math.random() * 0.48,
    drift: -0.16 + Math.random() * 0.32,
    pulse: Math.random() * Math.PI * 2,
  };
}

function seedSky() {
  const starCount = Math.min(120, Math.floor(window.innerWidth / 9));
  const heartCount = Math.min(64, Math.floor(window.innerWidth / 18));

  skyParticles = [
    ...Array.from({ length: starCount }, () => createParticle("star")),
    ...Array.from({ length: heartCount }, () => createParticle("heart")),
  ];
}

function drawHeart(x, y, size, opacity, pulse) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  const scale = 1 + Math.sin(pulse) * 0.08;
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(239, 79, 120, ${opacity})`;
  ctx.fillRect(-size / 2, -size / 2, size, size);
  ctx.beginPath();
  ctx.arc(-size / 2, 0, size / 2, 0, Math.PI * 2);
  ctx.arc(0, -size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStar(x, y, size, opacity, pulse) {
  ctx.save();
  ctx.globalAlpha = opacity + Math.sin(pulse) * 0.18;
  ctx.fillStyle = "#fff7d6";
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function animateSky() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  skyParticles.forEach((particle) => {
    particle.pulse += particle.type === "heart" ? 0.024 : 0.018;

    if (particle.type === "heart") {
      particle.y -= particle.speed;
      particle.x += particle.drift;

      if (particle.y < -40) {
        particle.y = window.innerHeight + 40;
        particle.x = Math.random() * window.innerWidth;
      }

      if (particle.x < -40) particle.x = window.innerWidth + 40;
      if (particle.x > window.innerWidth + 40) particle.x = -40;
      drawHeart(particle.x, particle.y, particle.size, particle.opacity, particle.pulse);
      return;
    }

    drawStar(particle.x, particle.y, particle.size, particle.opacity, particle.pulse);
  });

  requestAnimationFrame(animateSky);
}

function updateMessage() {
  const message = messages[currentStep];
  messageTitle.textContent = message.title;
  messageBody.textContent = message.body;
  stepCount.textContent = `Lời nhắn ${currentStep + 1} / ${messages.length}`;
  progressBar.style.width = `${((currentStep + 1) / messages.length) * 100}%`;
  prevBtn.disabled = currentStep === 0;
  prevBtn.style.opacity = currentStep === 0 ? "0.55" : "1";
  nextBtn.textContent = currentStep === messages.length - 1 ? "Đến câu hỏi" : "Tiếp tục";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function focusMessagePanel() {
  messagePanel.classList.remove("is-targeted");
  void messagePanel.offsetWidth;
  messagePanel.classList.add("is-targeted");
  messagePanel.scrollIntoView({ behavior: "smooth", block: "center" });
}

function revealMessages() {
  document.body.classList.add("story-started");
  focusMessagePanel();
  sparkle(startBtn);
}

function revealProposal() {
  proposalPanel.classList.add("is-visible");
  proposalPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  burst(window.innerWidth / 2, window.innerHeight * 0.52, 22);
}

function showAnswer() {
  proposalPanel.classList.remove("is-visible");
  answerPanel.classList.add("is-visible");
  answerPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  burst(window.innerWidth / 2, window.innerHeight * 0.48, 42);
  showToast(`${config.yourName} biết ơn câu trả lời này nhiều lắm.`);
}

function moveNoButton() {
  proposalActions.classList.add("is-playful");
  noBtn.classList.add("is-running");

  const area = proposalActions.getBoundingClientRect();
  const button = noBtn.getBoundingClientRect();
  const maxX = Math.max(0, area.width - button.width);
  const maxY = Math.max(0, area.height - button.height);

  noBtn.style.left = `${Math.random() * maxX}px`;
  noBtn.style.top = `${Math.random() * maxY}px`;
  showToast("Nghĩ thêm một xíu thôi, chứ tim anh hồi hộp quá.");
}

function sparkle(element) {
  const rect = element.getBoundingClientRect();
  burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
}

function burst(x, y, count) {
  for (let index = 0; index < count; index += 1) {
    const heart = document.createElement("span");
    heart.className = "heart-pop";
    heart.style.left = `${x + (Math.random() - 0.5) * 210}px`;
    heart.style.top = `${y + (Math.random() - 0.5) * 92}px`;
    heart.style.background = ["#ef4f78", "#ff8d78", "#8ed9c5", "#f7c65a"][index % 4];
    heart.style.animationDelay = `${Math.random() * 170}ms`;
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 1200);
  }
}

function sendWeddingMusicCommand(func, args = []) {
  if (!weddingMusicPlayer?.contentWindow) return;

  weddingMusicPlayer.contentWindow.postMessage(
    JSON.stringify({
      event: "command",
      func,
      args,
    }),
    "https://www.youtube.com"
  );
}

function setWeddingMusic(shouldPlay) {
  isMusicPlaying = shouldPlay;
  musicBtn.classList.toggle("is-playing", isMusicPlaying);
  musicBtn.setAttribute("aria-label", isMusicPlaying ? "Tắt nhạc nền" : "Bật nhạc nền");
  musicBtn.textContent = isMusicPlaying ? "Ⅱ" : "♪";

  if (isMusicPlaying) {
    sendWeddingMusicCommand("unMute");
    sendWeddingMusicCommand("setVolume", [70]);
    sendWeddingMusicCommand("playVideo");
    window.setTimeout(() => sendWeddingMusicCommand("playVideo"), 650);
    showToast("Đã bật nhạc Lễ đường.");
  } else {
    sendWeddingMusicCommand("pauseVideo");
    showToast("Đã tắt nhạc nền.");
  }
}

function toggleMusic() {
  setWeddingMusic(!isMusicPlaying);
}

startBtn.addEventListener("click", revealMessages);
envelopeBtn.addEventListener("click", revealMessages);
musicBtn.addEventListener("click", toggleMusic);

prevBtn.addEventListener("click", () => {
  currentStep = Math.max(0, currentStep - 1);
  updateMessage();
});

nextBtn.addEventListener("click", () => {
  if (currentStep < messages.length - 1) {
    currentStep += 1;
    updateMessage();
    sparkle(nextBtn);
    return;
  }

  revealProposal();
});

yesBtn.addEventListener("click", showAnswer);
noBtn.addEventListener("mouseenter", moveNoButton);
noBtn.addEventListener("focus", moveNoButton);
noBtn.addEventListener("click", moveNoButton);

replayBtn.addEventListener("click", () => {
  currentStep = 0;
  updateMessage();
  answerPanel.classList.remove("is-visible");
  focusMessagePanel();
});

window.addEventListener("resize", () => {
  resizeCanvas();
  seedSky();
});

applyConfig();
setupVideoMoments();
setupPhotoGallery();
resizeCanvas();
seedSky();
updateMessage();
animateSky();
