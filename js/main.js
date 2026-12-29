(function () {
  'use strict';

  var EMAIL = 'info@gentlemanpartners.com';
  var WHATSAPP = '380632007247';
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Форма діагностики ---------- */
  var DIRECTIONS = {
    unknown: 'Напрям визначимо разом',
    legal: 'Legal & Advocacy: юридичні послуги',
    advocacy: 'Legal & Advocacy: адвокатська допомога',
    accounting: 'Accounting',
    trade: 'Global Trade',
    advisory: 'Business Advisory'
  };
  var EXAMPLES = {
    legal: 'Потрібно перевірити договір перед підписанням.',
    accounting: 'Потрібен бухгалтерський супровід ФОП.',
    trade: 'Планую закупівлю товару з Китаю.',
    advisory: 'Потрібно оцінити бізнес або інвестиційну ідею.'
  };
  var PROGRESS = ['28.2%', '66.6%', '100%'];

  var wizard = $('wizard');
  var task = $('task');
  var step = 1;

  function picked(name) {
    return wizard.querySelector('input[name="' + name + '"]:checked').value;
  }

  function setDirection(key) {
    wizard.querySelector('input[name="direction"][value="' + key + '"]').checked = true;
  }

  function setError(on) {
    $('task-error').hidden = !on;
    task.setAttribute('aria-invalid', on ? 'true' : 'false');
  }

  function message() {
    return 'Напрям: ' + DIRECTIONS[picked('direction')] +
      '\nВід кого: ' + picked('who') +
      '\n\nЗавдання:\n' + task.value.trim();
  }

  function show(next, focus) {
    step = next;
    wizard.querySelectorAll('.wizard__pane').forEach(function (pane) {
      pane.hidden = Number(pane.dataset.step) !== step;
    });
    $('wizard-step').textContent = 'КРОК 0' + step + ' / 03';
    $('wizard-progress').style.width = PROGRESS[step - 1];
    $('wizard-back').hidden = step === 1;
    $('wizard-wa').hidden = step !== 3;
    $('wizard-next').firstElementChild.textContent = step === 3 ? 'Надіслати поштою' : 'Продовжити';
    if (step === 3) {
      $('sum-direction').textContent = DIRECTIONS[picked('direction')];
      $('sum-who').textContent = picked('who');
      $('sum-task').textContent = task.value.trim();
      $('wizard-wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message());
    }
    if (focus) wizard.querySelector('[data-step="' + step + '"] h3').focus({ preventScroll: true });
  }

  wizard.addEventListener('submit', function (event) {
    event.preventDefault();
    if (step === 1 && !task.value.trim()) {
      setError(true);
      task.focus();
      return;
    }
    if (step < 3) {
      show(step + 1, true);
      return;
    }
    location.href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Звернення до G&P') +
      '&body=' + encodeURIComponent(message().replace(/\n/g, '\r\n'));
  });

  $('wizard-back').addEventListener('click', function () { show(step - 1, true); });
  task.addEventListener('input', function () { setError(false); });

  wizard.querySelectorAll('[data-example]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      task.value = EXAMPLES[chip.dataset.example];
      setDirection(chip.dataset.example);
      setError(false);
    });
  });

  /* Посилання зі сторінки одразу обирають потрібний напрям */
  document.querySelectorAll('a[data-direction]').forEach(function (link) {
    link.addEventListener('click', function () {
      setDirection(link.dataset.direction);
      show(1);
    });
  });

  /* ---------- Калькулятор імпорту ---------- */
  var calc = $('calc');

  function num(id) {
    var value = parseFloat($(id).value);
    return value > 0 ? value : 0;
  }

  function format(value, unit) {
    return Math.round(value).toLocaleString('uk-UA') + ' ' + unit;
  }

  function calculate() {
    var qty = num('qty');
    var customs = num('price') * qty + num('logistics');   // митна вартість: товар + логістика
    var duty = customs * num('duty') / 100;
    var vat = (customs + duty) * num('vat') / 100;
    var cash = customs + duty + vat + num('other');
    var total = $('credit').value === 'yes' ? cash - vat : cash;

    $('r-cash').textContent = format(cash, 'USD');
    $('r-vat').textContent = format(vat, 'USD');
    $('r-unit').textContent = qty ? format(total / qty * num('rate'), 'грн') : '—';
    $('r-total').textContent = format(total, 'USD');
  }

  calc.addEventListener('input', calculate);
  calc.addEventListener('submit', function (event) { event.preventDefault(); });
  calculate();

  $('calc-order').addEventListener('click', function () {
    task.value = 'Потрібен точний розрахунок імпорту.\n' +
      'Ціна: ' + num('price') + ' USD/шт., кількість: ' + num('qty') +
      ', логістика: ' + num('logistics') + ' USD, інші витрати: ' + num('other') + ' USD.\n' +
      'Попередня грошова потреба: ' + $('r-cash').textContent + '.';
    setDirection('trade');
    setError(false);
    show(1);
  });
})();
