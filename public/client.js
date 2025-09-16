const socket = io();
const boardEl = document.getElementById('board');
const calledEl = document.getElementById('called');
const nameInput = document.getElementById('name');
const drawBtn = document.getElementById('draw');
const resetBtn = document.getElementById('reset');
const hostBtn = document.getElementById('become-host');
const claimBtn = document.getElementById('claim');

let myCard = generateCard();
let calledNumbers = [];

renderCard();

socket.on('connect', () => console.log('conectado', socket.id));
socket.on('state', state => {
  calledNumbers = state.calledNumbers || [];
  renderCalled();
});
socket.on('number-called', n => {
  calledNumbers.push(n);
  renderCalled();
});
socket.on('reset', s => {
  calledNumbers = s.calledNumbers || [];
  renderCalled();
});
socket.on('host-ack', () => {
  drawBtn.disabled = false;
  resetBtn.disabled = false;
});

socket.on('bingo-claimed', ({ player }) => {
  alert('¡Bingo reclamado por ' + player + '!');
});

hostBtn.onclick = () => socket.emit('join-as-host');
drawBtn.onclick = () => socket.emit('draw-next');
resetBtn.onclick = () => socket.emit('reset-game');
claimBtn.onclick = () => socket.emit('bingo-claim', { player: nameInput.value, marks: myCard });

function generateCard() {
  const nums = [];
  const max = 75;
  while (nums.length < 25) {
    const n = Math.floor(Math.random() * max) + 1;
    if (!nums.includes(n)) nums.push(n);
  }
  return nums;
}

function renderCard() {
  boardEl.innerHTML = '';
  myCard.forEach(n => {
    const c = document.createElement('div');
    c.className = 'cell' + (calledNumbers.includes(n) ? ' marked' : '');
    c.textContent = n;
    boardEl.appendChild(c);
  });
}

function renderCalled() {
  calledEl.textContent = calledNumbers.join(', ');
  Array.from(boardEl.children).forEach((el, idx) => {
    const n = myCard[idx];
    if (calledNumbers.includes(n)) el.classList.add('marked');
  });
}
