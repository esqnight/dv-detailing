'use strict';

// Ориентировочная стоимость групп деталей для седана, в тысячах рублей.
const pricing = (() => {
  const names = ['Бампер', 'Капот', 'Фары', 'Стойки', 'Зеркала', 'Крыша', 'Двери', 'Крылья', 'Задняя часть'];
  const rates = [16, 15, 5, 5, 4, 22, 42, 34, 37];
  const size = [1, 1.15, 1.3];
  const risk = 31;
  const full = (1 << rates.length) - 1;
  function quote(vehicle, mask, matte) {
    const zones = names.filter((_, n) => mask & (1 << n));
    const base = rates.reduce((sum, rate, n) => mask & (1 << n) ? sum + rate : sum, 0);
    const total = Math.round(base * size[vehicle] * (matte ? 1.25 : 1)) * 1000;
    const group = !base ? 0 : base <= 20 ? 1 : base <= 60 ? 2 : base <= 120 ? 3 : matte ? 5 : 4;
    const durations = vehicle === 2
      ? ['—', '1 день', '3–4 дня', '4–6 дней', '6–8 дней', '7–9 дней']
      : ['—', '1 день', '2–3 дня', '3–5 дней', '5–7 дней', '6–8 дней'];
    const preset = mask === full ? (matte ? 2 : 1) : mask === risk && !matte ? 0 : -1;
    return { zones, total, days: durations[group], preset };
  }
  return { names, risk, full, quote };
})();
