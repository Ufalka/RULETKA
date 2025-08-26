const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");

let participants = [];
let angles = [];
let spinning = false;
let rotation = 0;
let targetRotation = 0;
let winner = "";

// Генерация цвета по индексу
function getRandomColor(index, total) {
  const hue = Math.floor((index / total) * 360);
  return `hsl(${hue}, 70%, 60%)`;
}

function addParticipant() {
  const input = document.getElementById("nameInput");
  const name = input.value.trim();
  if (name && !participants.includes(name)) {
    participants.push(name);
    updateList();
    drawWheel();
    input.value = "";
  }
}

function updateList() {
  const list = document.getElementById("participantList");
  list.innerHTML = "";
  participants.forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    list.appendChild(li);
  });
}

function drawWheel() {
  const total = participants.length;
  if (total === 0) return;
  const radius = canvas.width / 2;
  const anglePerSlice = (2 * Math.PI) / total;

  angles = [];

  for (let i = 0; i < total; i++) {
    const angle = i * anglePerSlice;
    angles.push({ start: angle, end: angle + anglePerSlice });

    ctx.beginPath();
    ctx.moveTo(radius, radius);
    ctx.arc(radius, radius, radius, angle, angle + anglePerSlice);
    ctx.fillStyle = getRandomColor(i, total);
    ctx.fill();

    ctx.save();
    ctx.translate(radius, radius);
    ctx.rotate(angle + anglePerSlice / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#000";
    ctx.font = "14px sans-serif";
    ctx.fillText(participants[i], radius - 10, 5);
    ctx.restore();
  }
}

function getWinnerIndex() {
  return participants.indexOf(winner);
}

function startSpin() {
  if (spinning || participants.length < 2) return;

  winner = document.getElementById("fixedWinner").value.trim();
  if (!participants.includes(winner)) {
    alert("Победитель должен быть в списке участников.");
    return;
  }

  const winnerIndex = getWinnerIndex();
  const sliceAngle = 360 / participants.length;
  const randomOffset = Math.random() * sliceAngle;
  const stopAngle = 360 - (winnerIndex * sliceAngle + randomOffset);

  targetRotation = (360 * 5) + stopAngle;
  spinning = true;

  animateSpin();
}

function animateSpin() {
  const animationSpeed = 10;
  const interval = setInterval(() => {
    rotation += 5;
    if (rotation >= targetRotation) {
      rotation = targetRotation % 360;
      spinning = false;
      clearInterval(interval);
      showWinnerModal();
    }
    drawRotatedWheel(rotation);
  }, animationSpeed);
}

function drawRotatedWheel(deg) {
  const radius = canvas.width / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(radius, radius);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.translate(-radius, -radius);
  drawWheel();
  ctx.restore();
}

// Показать модальное окно победителя
function showWinnerModal() {
  let modal = document.getElementById("winnerModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "winnerModal";
    modal.innerHTML = `
      <div id="winnerContent">
        <h2>🎉 Победитель!</h2>
        <p id="winnerNameDisplay"></p>
      </div>
    `;
    document.body.appendChild(modal);
  }

  document.getElementById("winnerNameDisplay").textContent = winner;
  modal.style.display = "flex";

  // Закрыть по клику
  modal.addEventListener("click", () => {
    modal.style.display = "none";
  });
}
