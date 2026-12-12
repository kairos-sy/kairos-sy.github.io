// =====================================================
//  KAIROS · كايروس — سكربت الموقع
// =====================================================
'use strict';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

const WHATSAPP = '963985414993';
const waLink = (text) => `https://wa.me/${WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

document.addEventListener('DOMContentLoaded', () => {
  initWhatsAppLinks();
  initScrollUI();
  initSectionSpy();
  initCounters();
  initReveal();
  initSpotlight();
  initCaseFilters();
  initLightbox();
  initCopyButtons();
  initDemoForm();
  initFooterYear();
});

/* ─── روابط واتساب برسائل جاهزة ─── */
function initWhatsAppLinks() {
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });
}

/* ─── شريط التقدّم + الهيدر + زر العودة للأعلى ─── */
function initScrollUI() {
  const bar = $('#scrollProgress');
  const header = $('#siteHeader');
  const toTop = $('#toTop');
  const ring = $('#toTop .ring circle');
  const C = ring ? 2 * Math.PI * ring.r.baseVal.value : 0;

  if (ring) {
    ring.style.strokeDasharray = C;
    ring.style.strokeDashoffset = C;
  }

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.8);
    if (ring) ring.style.strokeDashoffset = C * (1 - p);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
}

/* ─── تتبّع القسم الحالي (القائمة العلوية وشريط الموبايل) ─── */
function initSectionSpy() {
  const sections = $$('main section[id]');
  const links = $$('[data-section]');
  const nav = $('#mainNav');
  const indicator = $('#navIndicator');
  let current = 'hero';

  const navLinkFor = id => (nav ? $(`a[data-section="${id}"]`, nav) : null);

  const moveIndicator = link => {
    if (!indicator) return;
    if (!link || !nav || nav.offsetWidth === 0) {
      indicator.style.opacity = '0';
      return;
    }
    indicator.style.opacity = '1';
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };

  const setActive = id => {
    if (!id) return;
    current = id;
    links.forEach(l => {
      const on = l.dataset.section === id;
      l.classList.toggle('is-active', on);
      if (on) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
    moveIndicator(navLinkFor(id));
  };

  // الأقسام التي لا تملك رابطاً (مثل المنهجية) تُنسب لأقرب قسم قبلها
  const linked = new Set(links.map(l => l.dataset.section));
  const owner = id => {
    if (linked.has(id)) return id;
    const idx = sections.findIndex(s => s.id === id);
    for (let i = idx - 1; i >= 0; i--) if (linked.has(sections[i].id)) return sections[i].id;
    return id;
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(owner(e.target.id)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  window.addEventListener('scroll', () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && sections.length) setActive(owner(sections[sections.length - 1].id));
  }, { passive: true });

  if (nav) {
    $$('a', nav).forEach(a => a.addEventListener('mouseenter', () => moveIndicator(a)));
    nav.addEventListener('mouseleave', () => moveIndicator(navLinkFor(current)));
  }
  window.addEventListener('resize', () => moveIndicator(navLinkFor(current)));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveIndicator(navLinkFor(current)));
  }

  setActive('hero');
}

/* ─── العدّادات ─── */
function initCounters() {
  const els = $$('[data-count]');
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  const run = el => {
    const end = Number(el.dataset.count);
    const t0 = performance.now();
    const dur = 1300;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        run(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });

  els.forEach(el => io.observe(el));
}

/* ─── الظهور عند التمرير ─── */
function initReveal() {
  const els = $$('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      const el = e.target;
      el.style.transitionDelay = `${Math.min(i, 4) * 70}ms`;
      el.classList.add('is-visible');
      setTimeout(() => { el.style.transitionDelay = ''; }, 1000);
      io.unobserve(el);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  els.forEach(el => io.observe(el));
}

/* ─── إضاءة البطاقات تتبع الماوس ─── */
function initSpotlight() {
  if (!finePointer) return;
  $$('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ─── تصفية دراسات الحالة ─── */
function initCaseFilters() {
  const bar = $('#caseFilters');
  if (!bar) return;

  const btns = $$('.filter-btn', bar);
  const indicator = $('.filter-indicator', bar);
  const cards = $$('.case');
  const result = $('#filterResult');

  const match = (card, f) => f === 'all' || (card.dataset.category || '').split(/\s+/).includes(f);
  const plural = n => (n === 1 ? 'دراسة حالة واحدة' : n === 2 ? 'دراستا حالة' : n <= 10 ? `${n} دراسات حالة` : `${n} دراسة حالة`);
  const labels = { all: 'جميع المشاريع', web: 'الويب', mobile: 'الموبايل', desktop: 'سطح المكتب' };

  btns.forEach(b => {
    const n = cards.filter(c => match(c, b.dataset.filter)).length;
    const cnt = $('.count', b);
    if (cnt) cnt.textContent = n;
    if (n === 0 && b.dataset.filter !== 'all') b.disabled = true;
  });

  const place = (btn, instant = false) => {
    if (!indicator || !btn) return;
    if (instant) indicator.style.transition = 'none';
    indicator.style.width = `${btn.offsetWidth}px`;
    indicator.style.height = `${btn.offsetHeight}px`;
    indicator.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
    if (instant) {
      void indicator.offsetWidth;
      indicator.style.transition = '';
    }
  };

  const activeBtn = () => $('.filter-btn.is-active', bar);
  const updateResult = (f, n) => {
    if (result) result.textContent = `${labels[f] || ''}: يُعرض ${plural(n)}`;
  };

  let timer;
  const apply = f => {
    const show = cards.filter(c => match(c, f));
    clearTimeout(timer);
    cards.forEach(c => { if (!c.hidden && !show.includes(c)) c.classList.add('is-leaving'); });

    timer = setTimeout(() => {
      cards.forEach(c => {
        c.classList.remove('is-leaving', 'is-entering');
        if (show.includes(c)) {
          c.hidden = false;
          c.classList.add('is-visible');
          c.style.setProperty('--i', show.indexOf(c));
          void c.offsetWidth;
          if (!reduceMotion) c.classList.add('is-entering');
        } else {
          c.hidden = true;
        }
      });
      updateResult(f, show.length);
    }, reduceMotion ? 0 : 220);
  };

  btns.forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    btns.forEach(x => {
      const on = x === b;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-pressed', String(on));
    });
    place(b);
    apply(b.dataset.filter);
  }));

  cards.forEach(c => c.addEventListener('animationend', () => c.classList.remove('is-entering')));

  place(activeBtn(), true);
  updateResult('all', cards.length);
  window.addEventListener('resize', () => place(activeBtn(), true));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => place(activeBtn(), true));
  }
}

/* ─── عارض الصور ─── */
function initLightbox() {
  const box = $('#lightbox');
  if (!box || typeof box.showModal !== 'function') {
    // متصفح قديم: افتح الصورة مباشرة
    $$('[data-lightbox]').forEach(b => b.addEventListener('click', () => { window.location.href = b.dataset.lightbox; }));
    return;
  }
  const img = $('#lightboxImg');
  const cap = $('#lightboxCaption');

  $$('[data-lightbox]').forEach(btn => btn.addEventListener('click', () => {
    const thumb = $('img', btn);
    img.src = btn.dataset.lightbox;
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = btn.dataset.caption || '';
    box.showModal();
  }));

  box.addEventListener('click', e => {
    // إغلاق عند الضغط على زر الإغلاق أو خارج الإطار
    if (e.target.closest('[data-close]') || e.target === box) box.close();
  });
  box.addEventListener('close', () => { img.src = 'data:,'; });
}

/* ─── النسخ + الإشعارات ─── */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
    ta.remove();
    return ok;
  }
}

function toast(message, type = 'success') {
  const wrap = $('#toastWrap');
  if (!wrap) return;
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.setAttribute('role', 'status');
  const dot = document.createElement('span');
  dot.className = 'toast-dot';
  const txt = document.createElement('span');
  txt.textContent = message;
  t.append(dot, txt);
  wrap.appendChild(t);
  setTimeout(() => {
    t.classList.add('out');
    t.addEventListener('animationend', () => t.remove(), { once: true });
  }, 2600);
}

function initCopyButtons() {
  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async e => {
      e.preventDefault();
      const ok = await copyText(btn.dataset.copy);
      toast(ok ? `تم نسخ ${btn.dataset.copyLabel || 'النص'}` : 'تعذّر النسخ، يرجى النسخ يدوياً', ok ? 'success' : 'error');
      if (ok) {
        btn.classList.add('is-done');
        setTimeout(() => btn.classList.remove('is-done'), 1600);
      }
    });
  });
}

/* ─── نموذج طلب الـ Demo (يُرسل عبر واتساب) ─── */
function initDemoForm() {
  const form = $('#demoForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const d = Object.fromEntries(new FormData(form));
    const lines = [
      'مرحباً كايروس 👋',
      'أرغب بطلب نسخة تجريبية (Demo).',
      '',
      `الاسم: ${d.name.trim()}`,
      d.business && d.business.trim() ? `النشاط التجاري: ${d.business.trim()}` : null,
      `النظام المطلوب: ${d.system}`,
      d.notes && d.notes.trim() ? `ملاحظات: ${d.notes.trim()}` : null
    ].filter(l => l !== null);

    const url = waLink(lines.join('\n'));
    // ملاحظة: window.open مع 'noopener' يعيد null دائماً، لذا نقطع الصلة يدوياً
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url; // متصفحات التطبيقات (مثل إنستغرام) قد تمنع النوافذ الجديدة
    toast('تم فتح واتساب وطلبك جاهز للإرسال');
  });

  $$('input, textarea', form).forEach(el => {
    el.addEventListener('input', () => el.setCustomValidity(''));
  });
}

/* ─── سنة التذييل ─── */
function initFooterYear() {
  const y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
}
