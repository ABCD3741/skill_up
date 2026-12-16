'use strict';

const form = document.querySelector('#schedule-form');
const titleInput = document.querySelector('#schedule-title');
const list = document.querySelector('#schedules');
const emptyMessage = document.querySelector('#empty-message');
const storageKey = 'study-planner-schedules';
const schedules = loadSchedules();

function loadSchedules() {
  // 저장된 값이 없거나 읽을 수 없으면 빈 목록으로 시작한다.
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) {
      return saved.filter(schedule =>
        typeof schedule?.title === 'string' &&
        schedule.title.trim() !== '' &&
        typeof schedule.completed === 'boolean'
      );
    }
  } catch {
    return [];
  }
  return [];
}

function saveSchedules() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(schedules));
  } catch {
    window.alert('일정을 저장하지 못했습니다. 새로고침하면 변경 내용이 사라질 수 있습니다.');
  }
}

function updateEmptyMessage() {
  emptyMessage.hidden = list.children.length > 0;
}

function addScheduleRow(schedule) {
  // 체크박스로 완료 표시를 켜고 끈다.
  const row = document.createElement('li');
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = schedule.completed;
  checkbox.addEventListener('change', () => {
    schedule.completed = checkbox.checked;
    saveSchedules();
  });
  const title = document.createElement('span');
  title.textContent = schedule.title;
  label.append(checkbox, title);

  // 누른 버튼이 속한 일정만 삭제한다.
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '삭제';
  remove.addEventListener('click', () => {
    schedules.splice(schedules.indexOf(schedule), 1);
    row.remove();
    updateEmptyMessage();
    saveSchedules();
  });

  row.append(label, remove);
  list.append(row);
}

titleInput.addEventListener('input', () => {
  titleInput.setCustomValidity('');
});

form.addEventListener('submit', event => {
  event.preventDefault();

  // 공백만 입력한 제목도 빈 제목으로 처리한다.
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity('일정 제목을 입력해 주세요.');
    titleInput.reportValidity();
    return;
  }

  const schedule = { title, completed: false };
  schedules.push(schedule);
  addScheduleRow(schedule);
  updateEmptyMessage();
  saveSchedules();
  form.reset();
  titleInput.focus();
});

schedules.forEach(addScheduleRow);
updateEmptyMessage();
