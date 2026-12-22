/* PeopleOS · giao diện v4 (docs/ux-v4-audit.md). Chỉ trình bày: thêm biểu tượng, ảnh chữ, ô ngày, thanh phân bổ và ô nhập ngày giờ kiểu Việt Nam.
   Không đọc thêm dữ liệu, không đổi quyền, không ghi trạng thái. Gỡ khối này thì mọi màn vẫn chạy như v3.
   Biểu tượng: Lucide (giấy phép ISC). */
(() => {
  'use strict';
  const P = {"clock":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M12 6v6l4 2","tree-palm":"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14","send":"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04zM20.7 3.3 9.34 14.66","circle-alert":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M12 8L12 12M12 16L12.01 16","inbox":"M22 12L16 12L14 15L10 15L8 12L2 12M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11","users":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.128a4 4 0 0 1 0 7.744M22 21v-2a4 4 0 0 0-3-3.87M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0","user-check":"M16 11l2 2 4-4M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0","user-plus":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M19 8L19 14M22 11L16 11","target":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0","calendar-check":"M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18M9 15l2 2 4-4","calendar-days":"M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01","hourglass":"M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2","check":"M20 6 9 17l-5-5","briefcase":"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z","chart-column":"M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3","trending-up":"M16 7h6v6M22 7l-8.5 8.5-5-5L2 17","building-2":"M10 12h4M10 8h4M14 21v-3a2 2 0 0 0-4 0v3M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16","layers":"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83zM2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17","file-pen":"M12.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v9.34M14 2v5a1 1 0 0 0 1 1h5M10.378 12.622a1 1 0 0 1 3 3.003L8.36 20.637a2 2 0 0 1-.854.506l-2.867.837a.5.5 0 0 1-.62-.62l.836-2.869a2 2 0 0 1 .506-.853z","book-open":"M12 5v16M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z","award":"M15.477 12.89l1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526M6 8a6 6 0 1 0 12 0a6 6 0 1 0 -12 0","log-in":"M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4","log-out":"M16 17l5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","megaphone":"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14M8 6v8","info":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M12 16v-4M12 8h.01","list-checks":"M13 5h8M13 12h8M13 19h8M3 17l2 2 4-4M3 7l2 2 4-4","circle-check":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M16 9l-5.5 5.5L8 12","wallet":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4","calendar-clock":"M16 2v3M17 15.5v1.7l1 .625M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935M3 9h9.873M8 2v3M12 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0","lightbulb":"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4","triangle-alert":"M21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"};
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.layers}"/></svg>`;
  const tile = (n, tone = 'i', size = '') => `<span class="v4-tile v4-${tone} ${size}" aria-hidden="true">${svg(n)}</span>`;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Ảnh chữ: màu cố định theo tên để cùng một người luôn cùng màu.
  const initials = n => String(n || '').trim().split(/\s+/).slice(-2).map(x => x[0] || '').join('').toUpperCase();
  const toneOf = n => [...String(n || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 5 + 1;
  const ava = (name, size = '') => `<span class="v4-ava v4-a${toneOf(name)} ${size}" aria-hidden="true">${esc(initials(name))}</span>`;
  // Ô ngày: nhận yyyy-MM-dd hoặc dd/MM/yyyy.
  const dateTile = d => { const m = String(d || '').match(/(\d{4})-(\d{2})-(\d{2})/) || (x => x && [0, x[3], x[2].padStart(2, '0'), x[1].padStart(2, '0')])(String(d || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)); return m ? `<span class="v4-date" aria-hidden="true"><b>${m[3]}</b><small>Th ${Number(m[2])}</small></span>` : ''; };
  // [mẫu nhãn, biểu tượng, sắc nền]. Nhãn lạ dùng biểu tượng trung tính.
  const MAP = [
    [/ca hôm nay|ca làm việc/i, 'clock', 'i'], [/phép còn lại|có thể đăng ký/i, 'tree-palm', 'g'], [/giữ chỗ/i, 'hourglass', 'o'], [/đã sử dụng|đã dùng/i, 'calendar-check', 'b'],
    [/đơn tôi gửi/i, 'send', 'b'], [/việc đến hạn|quá hạn|trễ|sự cố/i, 'circle-alert', 'r'], [/chờ tôi duyệt|hàng chờ/i, 'inbox', 'i'], [/đang làm việc/i, 'user-check', 'g'], [/nghỉ hôm nay|vắng/i, 'tree-palm', 'b'],
    [/nhân sự|nhân viên|hồ sơ/i, 'users', 'i'], [/mục tiêu/i, 'target', 'g'], [/check-in/i, 'calendar-check', 'b'], [/idp|kế hoạch|đào tạo|chứng chỉ/i, 'trending-up', 'l'], [/phỏng vấn/i, 'user-check', 'g'], [/sàng lọc/i, 'list-checks', 'b'],
    [/thử việc|onboarding|tiếp nhận/i, 'user-plus', 'l'], [/vào ca|giờ vào/i, 'log-in', 'g'], [/ra ca|giờ ra/i, 'log-out', 'b'], [/sửa công|chờ nghiệm thu|chờ duyệt|chờ/i, 'hourglass', 'o'], [/nghiệm thu|hoàn thành|đã khóa/i, 'circle-check', 'g'],
    [/lương|thu nhập|net|gross|chi phí|thưởng|ngân sách|đồng/i, 'wallet', 'i'], [/giờ|thời gian|hạn/i, 'clock', 'i'], [/năng lực|điểm|kết quả|xếp/i, 'award', 'm'], [/đơn vị|phòng/i, 'building-2', 'b'], [/tỷ lệ|trọng số|chỉ số/i, 'chart-column', 'i'], [/đang mở|công việc|dự án|vị trí/i, 'briefcase', 'i']
  ];
  const pick = label => MAP.find(([re]) => re.test(label)) || [0, 'layers', 'i'];
  const text = n => (n?.textContent || '').replace(/\s+/g, ' ').trim();
  const add = (el, where, html) => { if (el && html) el.insertAdjacentHTML(where, html); };

  function stats(root) {
    for (const el of root.querySelectorAll('.v3-stat,.stat-card,.upg-metric')) {
      if (el.querySelector('.v4-tile')) continue;
      const [, icon, tone] = pick(text(el.querySelector('.v3-stat-label,.stat-label,.upg-metric-label')));
      el.querySelector('.stat-icon')?.remove();
      add(el, 'afterbegin', tile(icon, tone));
    }
    for (const el of root.querySelectorAll('.v3-stat')) {
      const label = text(el.querySelector('.v3-stat-label')), small = el.querySelector('small'), s = text(small); let m;
      if (!small || small.dataset.v4) continue;
      small.dataset.v4 = '1';
      if (label === 'Phép còn lại' && (m = s.match(/giữ chỗ (\d+) ngày · đã dùng (\d+)\/(\d+)/))) {
        const held = +m[1], used = +m[2], all = +m[3], left = parseInt(text(el.querySelector('.v3-stat-value')), 10);
        if (used + held + left === all) { small.classList.add('sr-only'); add(small, 'afterend', split([['Đã dùng', used, 'i'], ['Giữ chỗ', held, 'l'], ['Còn lại', left, 'n']])); }
      } else if (label === 'Ca hôm nay' && (m = s.match(/^(.+?) · (Đã vào ca lúc [\d:]+|Đã ra ca [\d:]+)$/))) small.innerHTML = `<span class="v4-chip ok">${esc(m[2])}</span> ${esc(m[1])}`;
      else if (label === 'Việc đến hạn' && (m = s.match(/^Quá hạn (\d+) · (.+)$/)) && +m[1]) small.innerHTML = `<span class="v4-chip er">Quá hạn ${m[1]}</span> ${esc(m[2])}`;
    }
  }
  // Thanh phân bổ nhiều phần, chỉ dùng khi các phần cộng đúng tổng.
  const split = parts => `<span class="v4-split" aria-hidden="true">${parts.map(([, n, c]) => n ? `<i class="v4-c${c}" style="flex:${n} 1 0"></i>` : '').join('')}</span><span class="v4-legend">${parts.map(([l, n, c]) => `<span><i class="v4-c${c}"></i>${esc(l)} <b>${n}</b></span>`).join('')}</span>`;

  function rows(root) {
    for (const li of root.querySelectorAll('.v3-focus-row')) if (!li.querySelector('.v4-date,.v4-tile')) add(li, 'beforeend', dateTile(text(li.querySelector('.upg-due'))) || tile('inbox', 'n', 'md'));
    for (const li of root.querySelectorAll('.v3-dash .v3-agenda li')) {
      if (li.querySelector('.v4-tile')) continue; const s = text(li);
      add(li, 'afterbegin', /vào ca/i.test(s) ? tile('log-in', 'g', 'xs') : /ra ca/i.test(s) ? tile('log-out', 'b', 'xs') : /hạn/i.test(s) ? tile('circle-alert', 'o', 'xs') : /chờ duyệt|vắng|nghỉ/i.test(s) ? tile('tree-palm', 'b', 'xs') : tile('clock', 'i', 'xs'));
    }
    for (const li of root.querySelectorAll('.v3-notice-list li')) if (!li.querySelector('.v4-tile')) add(li, 'afterbegin', /ghi nhận/.test(text(li)) ? tile('award', 'm', 'md') : tile('book-open', 'l', 'md'));
    // Tên người: ảnh chữ đứng trước tên trong bảng và danh sách.
    for (const td of root.querySelectorAll('.v3-requests tbody td:first-child')) { const n = td.querySelector('strong'); if (n && !td.querySelector('.v4-ava')) { td.classList.add('v4-who'); add(td, 'afterbegin', ava(text(n))); } }
    for (const a of root.querySelectorAll('.task-card>.avatar')) { const n = text(a.parentElement.querySelector('h3')); if (n) a.outerHTML = ava(n); }
  }
  // Đầu trang: tiêu đề và đường dẫn vị trí đứng trên, tab phân hệ ngay bên dưới.
  function heading(root) {
    const main = root.querySelector('#main'), tabs = main?.querySelector(':scope>.upg-tabs'), head = main?.querySelector(':scope>.page-heading') || main?.querySelector(':scope>div>.page-heading,:scope>section>.page-heading'); if (!main) return;
    if (tabs && head && tabs.compareDocumentPosition(head) & 4) head.after(tabs);
    const h1 = head?.querySelector('h1'), hub = tabs?.getAttribute('aria-label'), cur = text(tabs?.querySelector('.upg-tab.active'));
    if (h1 && hub && !head.querySelector('.v4-crumb')) add(h1, 'afterend', `<p class="v4-crumb"><span>PeopleOS</span><span>${esc(hub)}</span>${cur && cur !== hub ? `<span>${esc(cur)}</span>` : ''}</p>`);
  }

  /* ---------- Ô nhập ngày dd/MM/yyyy và giờ 24h ----------
     Ô gốc của trình duyệt vẫn giữ tên trường, giá trị yyyy-MM-dd / HH:mm và ràng buộc min, max, required; ô chữ chỉ hiển thị và nhập. */
  const toVi = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v.split('-').reverse().join('/') : '';
  function toIso(v) { const m = String(v || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) return null; const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); return d.getUTCDate() === +m[1] && d.getUTCMonth() === +m[2] - 1 ? d.toISOString().slice(0, 10) : null; }
  const toTime = v => { const m = String(v || '').trim().match(/^([01]?\d|2[0-3])[:h]([0-5]\d)$/i); return m ? m[1].padStart(2, '0') + ':' + m[2] : null; };
  function dates(root) {
    for (const input of root.querySelectorAll('form input[type=date],form input[type=time],#demo-clock')) {
      if (input.dataset.v4) continue; input.dataset.v4 = '1';
      const day = input.type === 'date', wrap = document.createElement('span'), box = document.createElement('input');
      wrap.className = 'v4-when'; box.type = 'text'; box.inputMode = 'numeric'; box.autocomplete = 'off'; box.placeholder = day ? 'dd/mm/yyyy' : 'hh:mm'; box.className = 'input v4-when-text'; box.disabled = input.disabled;
      const label = input.getAttribute('aria-label') || text((input.closest('label') || document.querySelector(`label[for="${input.id}"]`))?.querySelector('span')).replace(/\s*(Bắt buộc|Không bắt buộc)$/, '');
      box.setAttribute('aria-label', label + (day ? ', dạng ngày/tháng/năm' : ', dạng 24 giờ'));
      input.before(wrap); wrap.append(box, input); input.classList.add('v4-when-native'); input.tabIndex = -1; input.setAttribute('aria-hidden', 'true');
      if (day && typeof input.showPicker === 'function') { add(wrap, 'beforeend', `<button type="button" class="v4-when-btn" aria-label="Mở lịch chọn ngày" tabindex="0">${svg('calendar-days')}</button>`); wrap.lastElementChild.addEventListener('click', e => { e.preventDefault(); try { input.showPicker(); } catch { box.focus(); } }); }
      const show = () => { box.value = day ? toVi(input.value) : input.value || ''; }; show();
      const mark = () => { box.setAttribute('aria-invalid', String(input.getAttribute('aria-invalid') === 'true' || Boolean(input.validity && !input.validity.valid && input.dataset.uxTouched))); };
      const push = final => {
        const v = day ? toIso(box.value) : toTime(box.value), blank = !box.value.trim();
        if (v || blank) { input.setCustomValidity(''); if (input.value !== (v || '')) { input.value = v || ''; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (final) input.setCustomValidity(day ? 'Ngày không hợp lệ. Nhập dạng dd/mm/yyyy, ví dụ 04/12/2026.' : 'Nhập giờ theo dạng 24h, ví dụ 09:00.');
        if (final) { input.dataset.uxTouched = 'true'; window.HRMUX?.showValidity?.(input); mark(); if (v) show(); }
      };
      box.addEventListener('input', e => { e.stopPropagation(); if (day && /^\d{8}$/.test(box.value)) box.value = box.value.replace(/(\d\d)(\d\d)(\d{4})/, '$1/$2/$3'); push(false); });
      box.addEventListener('change', e => e.stopPropagation());
      box.addEventListener('blur', () => push(true));
      box.addEventListener('keydown', e => { if (e.key === 'Enter') push(true); });
      input.addEventListener('change', () => { if (document.activeElement !== box) show(); mark(); });
      input.addEventListener('focus', () => box.focus()); input.addEventListener('invalid', mark);
      new MutationObserver(mark).observe(input, { attributes: true, attributeFilter: ['aria-invalid'] });
    }
  }
  function decorate(root) {
    if (!root?.querySelectorAll || !root.insertAdjacentHTML) return;
    try { heading(root); stats(root); rows(root); } catch (e) { console.error(e); }
  }
  window.HRMV4 = { decorate, dates, tile, ava, dateTile, split, svg, toIso, toVi, toTime };
})();
