'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const vehicleNames = ['Седан', 'Кроссовер', 'Внедорожник класса BMW X7'];
const packages = ['Зоны риска', 'Кузов целиком', 'Смена цвета'];
const classes = all('#classes button');
const presets = all('#packages button');
const plans = all('.plan');
const parts = pricing.names.map((_, i) => all(`[data-zone="${i}"]`));
let vehicle = 0;
let mask = pricing.risk;
let matte = false;
let estimate = '';

function select(button, value) {
  button.setAttribute('aria-pressed', String(value));
}

const zones = pricing.names.map((name, i) => {
  const button = document.createElement('button');
  button.textContent = name;
  function toggle() {
    mask ^= 1 << i;
    render();
  }
  button.onclick = toggle;
  parts[i].forEach(part => {
    part.onclick = toggle;
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    title.textContent = name;
    part.prepend(title);
  });
  $('#zones').append(button);
  return button;
});

function render() {
  const q = pricing.quote(vehicle, mask, matte);
  plans.forEach((plan, i) => {
    plan.classList.toggle('current', i === vehicle);
    plan.setAttribute('aria-hidden', String(i !== vehicle));
  });
  classes.forEach((button, i) => select(button, i === vehicle));
  presets.forEach((button, i) => select(button, i === q.preset));
  zones.forEach((button, i) => {
    const chosen = Boolean(mask & (1 << i));
    select(button, chosen);
    parts[i].forEach(part => part.classList.toggle('active', chosen));
  });
  const price = q.total.toLocaleString('ru-RU') + ' ₽';
  $('#cost').value = mask ? price : 'Выберите зоны';
  $('#days').value = q.days;
  $('#save').disabled = !mask;
  const film = matte ? 'матовый' : 'глянцевый';
  $('.legend span').textContent = matte ? 'Матовая плёнка' : 'Глянцевая плёнка';
  estimate = [vehicleNames[vehicle], (packages[q.preset] || 'Свой набор') + ', ' + film + ' полиуретан',
    q.zones.join(', '), 'Ориентир — ' + price + ' · ' + q.days].join('\n');
}
classes.forEach((button, i) => button.onclick = () => {
  vehicle = i;
  render();
});
presets.forEach((button, i) => button.onclick = () => {
  mask = i === 0 ? pricing.risk : pricing.full;
  matte = i === 2;
  render();
});
render();

// Передаём заявку в выбранный пользователем канал без хранения данных.
const dialog = $('dialog');
const input = $('dialog input');
const message = $('textarea');
const hint = $('#hint');
let requestText = '';
function updateMessage() {
  message.value = [requestText, input.value.trim()].filter(Boolean).join('\n');
  $('#wa').href = 'https://wa.me/79339998855?text=' + encodeURIComponent(message.value);
  $('#copy').textContent = 'Скопировать сообщение';
}
function openDialog(title, body) {
  $('#modal-title').textContent = title;
  requestText = 'Здравствуйте! ' + body;
  hint.textContent = 'WhatsApp подставит текст автоматически. Для других каналов скопируйте его. Время подтвердит мастер.';
  updateMessage();
  dialog.showModal();
}
input.oninput = updateMessage;
$('#save').onclick = () => openDialog('Ваш расчёт', 'Хочу уточнить стоимость оклейки.\n' + estimate);
all('[data-book]').forEach(button => button.onclick = () => {
  const service = button.closest('article')?.querySelector('h3').textContent;
  openDialog('Записаться в бокс', 'Хочу записаться' + (service ? ' на услугу «' + service + '»' : ' в бокс') + '.');
});
$('[data-message]').onclick = () => openDialog('Написать мастеру', 'Подскажите, когда можно приехать на осмотр?');
$('.close').onclick = () => dialog.close();
dialog.onclick = event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
};
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    $('#copy').textContent = 'Сообщение скопировано';
  } catch {
    message.select();
    hint.textContent = 'Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.';
  }
};
all('[data-max]').forEach(button => button.onclick = () => {
  if (!dialog.open) openDialog('Связаться в MAX', 'Хочу записаться в бокс.');
  hint.textContent = 'В MAX найдите студию по номеру +7 933 999-88-55. Если профиль скрыт, свяжитесь с мастером в WhatsApp.';
  window.open('https://web.max.ru/', '_blank', 'noopener,noreferrer');
});

const menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('on', open);
  $('.toggle').setAttribute('aria-expanded', String(open));
}
$('.toggle').onclick = () => setMenu(!menu.classList.contains('on'));
document.addEventListener('click', e => { if (!e.target.closest('.toggle')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('appear');
          observer.unobserve(entry.target);
        }
      });
    });
    all('.block').forEach(section => observer.observe(section));
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    function motion(element, xKey, yKey, xScale, yScale, unit) {
      element.onpointermove = event => {
        const bounds = element.getBoundingClientRect();
        element.style.setProperty(xKey, ((event.clientX - bounds.left) / bounds.width - .5) * xScale + unit);
        element.style.setProperty(yKey, ((event.clientY - bounds.top) / bounds.height - .5) * yScale + unit);
      };
      element.onpointerleave = () => {
        element.style.removeProperty(xKey);
        element.style.removeProperty(yKey);
      };
    }
    const hero = $('.hero');
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, last = 0;
    function animate(now) {
      const ease = 1 - Math.exp(-Math.min(now - last, 50) / 135);
      last = now;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      hero.style.setProperty('--x', x.toFixed(2) + 'px');
      hero.style.setProperty('--y', y.toFixed(2) + 'px');
      frame = Math.hypot(tx - x, ty - y) > .02 ? requestAnimationFrame(animate) : 0;
    }
    function aim(dx, dy) {
      tx = dx;
      ty = dy;
      if (!frame) frame = requestAnimationFrame(animate);
    }
    hero.onpointermove = event => {
      const rect = hero.getBoundingClientRect();
      aim((event.clientX / rect.width - rect.left / rect.width - .5) * 22,
        ((event.clientY - rect.top) / rect.height - .5) * 14);
    };
    hero.onpointerleave = () => aim(0, 0);
    all('.bento article').forEach(card => motion(card, '--ry', '--rx', 4, -4, 'deg'));
  }
}
