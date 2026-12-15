// Resolve website interactions — prototype frontend logic.
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (menuBtn && nav) menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  // Diagnostic wizard
  const form = document.querySelector('#diagnostic-form');
  if (form) {
    let step = 0;
    const steps = [...document.querySelectorAll('.question-step')];
    const back = document.querySelector('#back-step');
    const next = document.querySelector('#next-step');
    const submit = document.querySelector('#generate-result');
    const error = document.querySelector('#form-error');
    const progress = document.querySelector('#progress-bar');
    const label = document.querySelector('#step-label');
    const percent = document.querySelector('#progress-percent');
    const showStep = () => {
      steps.forEach((el, i) => el.classList.toggle('active', i === step));
      back.disabled = step === 0;
      next.classList.toggle('hidden', step === 3);
      submit.classList.toggle('hidden', step !== 3);
      progress.style.width = `${(step + 1) * 25}%`;
      label.textContent = `STEP 0${step + 1} OF 04`;
      percent.textContent = `${(step + 1) * 25}%`;
      error.textContent = '';
      if (step === 3) renderSummary();
    };
    const checked = name => form.querySelector(`input[name="${name}"]:checked`)?.value || '';
    const renderSummary = () => {
      const details = form.elements.details.value.trim();
      document.querySelector('#diagnostic-summary').innerHTML = `
        <p><b>Device:</b> ${escapeHTML(checked('device'))}</p>
        <p><b>Issue:</b> ${escapeHTML(checked('issue'))}</p>
        <p><b>Started:</b> ${escapeHTML(checked('timing'))}</p>
        ${details ? `<p><b>Additional details:</b> ${escapeHTML(details)}</p>` : ''}`;
    };
    next.addEventListener('click', () => {
      const required = ['device','issue','timing'][step];
      if (step < 3 && !checked(required)) { error.textContent = 'Please select an option before continuing.'; return; }
      step = Math.min(3, step + 1); showStep();
    });
    back.addEventListener('click', () => { step = Math.max(0, step - 1); showStep(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!document.querySelector('#safety-check').checked) { error.textContent = 'Please acknowledge the note before generating your suggestions.'; return; }
      const record = {
        id: Date.now(), device: checked('device'), issue: checked('issue'),
        timing: checked('timing'), details: form.elements.details.value.trim(),
        status: 'open', date: new Date().toISOString()
      };
      const history = JSON.parse(localStorage.getItem('resolveHistory') || '[]');
      history.unshift(record);
      localStorage.setItem('resolveHistory', JSON.stringify(history));
      showDiagnosticResult(record);
      form.classList.add('hidden');
      document.querySelector('.progress-head').classList.add('hidden');
      document.querySelector('.progress-track').classList.add('hidden');
    });
  }

  // Diagnostic results generated from selected issue.
  function showDiagnosticResult(r) {
    const result = document.querySelector('#diagnostic-result');
    if (!result) return;
    let steps = ['Restart the device or application, if it is safe to do so.','Check for pending updates through the device or software provider’s official settings.','Try to reproduce the issue and note any error message or pattern.'];
    if (r.issue.includes('slow')) steps = ['Restart your device and close applications you are not using.','Check available storage and review background applications.','Install updates from your operating system’s official update settings.'];
    if (r.issue.includes('connect')) steps = ['Check that the correct network is selected and airplane mode is off.','Restart your router using its normal instructions, then reconnect.','Test another device on the same network to narrow down the cause.'];
    if (r.issue.includes('turn on')) steps = ['Check the power source, charging cable and outlet for visible issues.','Allow the device to charge for the period recommended by its manufacturer.','If it still will not start, consult the manufacturer or a qualified technician.'];
    if (r.issue.includes('error')) steps = ['Write down the complete error message or code.','Restart the affected application or device.','Search the exact error on the official software or device support website.'];
    result.innerHTML = `<span class="eyebrow">YOUR SUGGESTED NEXT STEPS</span><h2>Here's a place to begin.</h2><p class="muted">Based on your answers, these general checks may help narrow down the issue. They are not a confirmed diagnosis.</p><ol>${steps.map(s=>`<li>${escapeHTML(s)}</li>`).join('')}</ol><div class="summary-box"><p><b>Device:</b> ${escapeHTML(r.device)}</p><p><b>Issue:</b> ${escapeHTML(r.issue)}</p><p><b>Started:</b> ${escapeHTML(r.timing)}</p></div><div class="result-actions"><a class="btn btn-dark" href="history.html">View issue history ↗</a><a class="btn btn-light" href="solutions.html">Browse solutions ↗</a><button class="btn btn-outline" id="new-diagnosis">Start another</button></div>`;
    result.classList.remove('hidden');
    document.querySelector('#new-diagnosis').addEventListener('click', () => location.reload());
  }

  // Expand/collapse technical solution steps.
  document.querySelectorAll('.step-toggle').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.solution-item');
    item.classList.toggle('collapsed');
    btn.textContent = item.classList.contains('collapsed') ? '+' : '−';
  }));
  const search = document.querySelector('#solution-search');
  if (search) search.addEventListener('input', () => {
    const q = search.value.toLowerCase();
    document.querySelectorAll('.solution-item').forEach(item => item.classList.toggle('hidden', !item.dataset.search.includes(q) && !item.textContent.toLowerCase().includes(q)));
  });

  // FAQ category tabs.
  document.querySelectorAll('.faq-tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.faq-tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.faq-group').forEach(g => g.classList.toggle('active', g.dataset.faqGroup === tab.dataset.faqTab));
  }));

  // Issue history.
  const historyList = document.querySelector('#history-list');
  if (historyList) {
    let history = JSON.parse(localStorage.getItem('resolveHistory') || '[]');
    document.querySelector('#history-total').textContent = history.length;
    document.querySelector('#history-recent').textContent = history.length ? new Date(history[0].date).toLocaleDateString() : '—';
    const renderHistory = filter => {
      const filtered = history.filter(r => filter === 'all' || (filter === 'open' && r.status === 'open') || (filter === 'resolved' && r.status === 'resolved') || (filter === 'unresolved' && r.status === 'unresolved'));
      if (!filtered.length) {
        historyList.innerHTML = `<div class="empty-state"><div>◎</div><h2>${history.length ? 'Nothing in this category yet.' : 'Your history starts here.'}</h2><p>${history.length ? 'Try another filter to see your saved issues.' : 'Completed diagnostic summaries will appear here, so you can revisit them whenever you need.'}</p><a class="btn btn-dark" href="diagnostic.html">Start a diagnosis ↗</a></div>`;
        return;
      }
      historyList.innerHTML = filtered.map(r => `<article class="issue-card"><div><span class="tag">${escapeHTML(r.device)}</span><h3>${escapeHTML(r.issue)}</h3><p>${new Date(r.date).toLocaleString()} · Started: ${escapeHTML(r.timing)}</p>${r.details ? `<p>${escapeHTML(r.details)}</p>` : ''}</div><div><select aria-label="Issue status" data-status="${r.id}"><option value="open" ${r.status==='open'?'selected':''}>In progress</option><option value="resolved" ${r.status==='resolved'?'selected':''}>Resolved</option><option value="unresolved" ${r.status==='unresolved'?'selected':''}>Unresolved</option></select><br><button data-delete="${r.id}">Remove record</button></div></article>`).join('');
      historyList.querySelectorAll('[data-status]').forEach(sel => sel.addEventListener('change', () => {
        const record = history.find(x => x.id == sel.dataset.status); if(record) record.status = sel.value;
        localStorage.setItem('resolveHistory', JSON.stringify(history)); document.querySelector('#history-total').textContent = history.length;
      }));
      historyList.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', () => {
        history = history.filter(x => x.id != btn.dataset.delete); localStorage.setItem('resolveHistory', JSON.stringify(history));
        document.querySelector('#history-total').textContent = history.length; renderHistory(filter);
      }));
    };
    document.querySelectorAll('[data-history-filter]').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('[data-history-filter]').forEach(b => b.classList.toggle('active', b === btn)); renderHistory(btn.dataset.historyFilter);
    }));
    renderHistory('all');
  }

  // Shop filters and demo bag.
  let cart = JSON.parse(localStorage.getItem('resolveCart') || '[]');
  const cartCount = document.querySelector('#cart-count');
  const updateCart = () => { if(cartCount) cartCount.textContent = `${cart.length} item${cart.length===1?'':'s'} in bag`; localStorage.setItem('resolveCart', JSON.stringify(cart)); };
  updateCart();
  document.querySelectorAll('.add-cart').forEach(btn => btn.addEventListener('click', () => {
    cart.push(btn.dataset.product); updateCart(); btn.textContent = 'Added ✓'; setTimeout(()=>btn.textContent='Add to bag +',1200);
  }));
  document.querySelectorAll('[data-shop-filter]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-shop-filter]').forEach(b=>b.classList.toggle('active',b===btn));
    document.querySelectorAll('.product-card').forEach(card=>card.classList.toggle('hidden',btn.dataset.shopFilter!=='all' && card.dataset.category!==btn.dataset.shopFilter));
  }));

  // Subscription billing toggle and plan selection demo.
  const billing = document.querySelector('#billing-switch');
  if (billing) billing.addEventListener('click', () => {
    const yearly = billing.getAttribute('aria-pressed') !== 'true';
    billing.setAttribute('aria-pressed', String(yearly));
    document.querySelectorAll('.price strong[data-month]').forEach(price => price.textContent = yearly ? price.dataset.year : price.dataset.month);
    document.querySelectorAll('.year-note').forEach(note => note.classList.toggle('hidden', !yearly));
    document.querySelectorAll('.price>span').forEach(span => { if(span.childElementCount===0) span.textContent = yearly ? '/ month' : '/ month'; });
  });
  document.querySelectorAll('.plan-select').forEach(link => link.addEventListener('click', e => {
    if (link.dataset.plan) {
      e.preventDefault();
      const note = document.querySelector('#plan-note');
      if (note) { note.textContent = `${link.dataset.plan} selected. This is a prototype selection only; no payment has been taken and no subscription has been activated.`; note.classList.remove('hidden'); }
    }
  }));

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
});