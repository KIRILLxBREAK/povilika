// ============================================================
// НАСТРОЙКИ ПОДАРКА — отредактируй значения ниже под себя
// ============================================================
const CONFIG = {
  // Дата и время открытия подарка (по умолчанию 1 января 2027, 00:00 по Москве)
  targetDate: "2027-01-01T00:00:00+03:00",

  // Что зашифровать в QR-коде (ссылка на сертификат, видео или любой текст)
  giftUrl: "https://example.com/your-new-year-gift",

  // Если хочешь показать свою готовую картинку QR-кода (например, "qr.png"),
  // укажи путь к ней здесь — тогда автогенерация не будет использоваться.
  qrImageUrl: "",

  // Показывать ли кнопку «Открыть подарок» под QR-кодом (удобно, если giftUrl — ссылка)
  showButton: true,

  // Текст поздравления после Нового года
  giftMessage:
    "Пусть 2027 год принесёт тепло, радость и исполнение самых заветных желаний. Отсканируй QR-код, чтобы забрать свой подарок:",
};

// ============================================================
// ЛОГИКА ТАЙМЕРА И ОТКРЫТИЯ ПОДАРКА
// ============================================================
const targetTimestamp = new Date(CONFIG.targetDate).getTime();
const countdownSection = document.getElementById("countdown-section");
const giftSection = document.getElementById("gift-section");
const giftMessageEl = document.getElementById("gift-message");
const qrContainer = document.getElementById("qr-container");
const giftLinkEl = document.getElementById("gift-link");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

const daysLabelEl = document.getElementById("days-label");
const hoursLabelEl = document.getElementById("hours-label");
const minutesLabelEl = document.getElementById("minutes-label");
const secondsLabelEl = document.getElementById("seconds-label");

let isRevealed = false;

function pluralize(value, forms) {
  const n = Math.abs(value) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function renderQrCode() {
  qrContainer.innerHTML = "";

  if (CONFIG.qrImageUrl) {
    const img = document.createElement("img");
    img.src = CONFIG.qrImageUrl;
    img.alt = "QR-код с подарком";
    qrContainer.appendChild(img);
  } else if (typeof QRCode !== "undefined") {
    new QRCode(qrContainer, {
      text: CONFIG.giftUrl,
      width: 220,
      height: 220,
      colorDark: "#0b241d",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H,
    });
  } else {
    qrContainer.textContent = CONFIG.giftUrl;
  }

  if (CONFIG.showButton && /^https?:\/\//i.test(CONFIG.giftUrl)) {
    giftLinkEl.href = CONFIG.giftUrl;
    giftLinkEl.classList.remove("hidden");
  }
}

function revealGift() {
  if (isRevealed) return;
  isRevealed = true;

  giftMessageEl.textContent = CONFIG.giftMessage;
  renderQrCode();

  countdownSection.classList.add("hidden");
  countdownSection.setAttribute("aria-hidden", "true");

  giftSection.classList.remove("hidden");
  giftSection.setAttribute("aria-hidden", "false");

  startFireworks();
}

function updateCountdown() {
  // Режим предпросмотра подарка: добавь ?preview=1 к адресу страницы
  const params = new URLSearchParams(window.location.search);
  if (params.get("preview") === "1") {
    revealGift();
    return;
  }

  const diff = targetTimestamp - Date.now();
  if (diff <= 0) {
    revealGift();
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);

  daysLabelEl.textContent = pluralize(days, ["день", "дня", "дней"]);
  hoursLabelEl.textContent = pluralize(hours, ["час", "часа", "часов"]);
  minutesLabelEl.textContent = pluralize(minutes, ["минута", "минуты", "минут"]);
  secondsLabelEl.textContent = pluralize(seconds, ["секунда", "секунды", "секунд"]);
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ============================================================
// СНЕГОПАД НА CANVAS
// ============================================================
(function initSnow() {
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 90 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.4 + 0.8,
    speedY: Math.random() * 0.9 + 0.35,
    speedX: Math.random() * 0.5 - 0.25,
    opacity: Math.random() * 0.6 + 0.25,
  }));

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 249, 235, ${f.opacity})`;
      ctx.fill();

      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.y * 0.01) * 0.25;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;
    }
    requestAnimationFrame(draw);
  }

  draw();
})();

// ============================================================
// ПРАЗДНИЧНЫЙ САЛЮТ ПРИ ОТКРЫТИИ ПОДАРКА
// ============================================================
function startFireworks() {
  const canvas = document.getElementById("fireworks-canvas");
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const colors = ["#f7dfa3", "#e5c17b", "#e64553", "#48b878", "#fff5d6"];
  const particles = [];

  function burst() {
    const cx = width * (0.2 + Math.random() * 0.6);
    const cy = height * (0.15 + Math.random() * 0.4);
    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.15;
      const speed = Math.random() * 3.4 + 1.4;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color,
        size: Math.random() * 2.2 + 1.2,
      });
    }
  }

  burst();
  const interval = setInterval(burst, 1600);
  setTimeout(() => clearInterval(interval), 12000);

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.alpha -= 0.014;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }

  animate();
}
