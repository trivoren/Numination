/* Numination Billing — uses the active Supabase Edge Function payment contract. */
(function () {
  'use strict';

  const plansRoot = document.getElementById('numination-plans');
  if (!plansRoot) return;
  const notice = document.getElementById('numination-payment-notice');
  let loadingPlans = false;
  let plansLoaded = false;

  function showNotice(message, kind) {
    if (!notice) return;
    notice.textContent = message;
    notice.style.display = 'block';
    notice.style.borderColor = kind === 'error' ? 'var(--danger)' : kind === 'success' ? 'var(--success)' : 'var(--border)';
    notice.style.color = 'var(--text)';
  }

  async function api(path, options) {
    const response = await fetch(path, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json', ...(options && options.headers || {}) },
      ...(options || {}),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.error || payload.message || `El servidor respondió ${response.status}.`);
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  function node(tag, text, className) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = String(text);
    if (className) item.className = className;
    return item;
  }

  function cop(value) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(value) || 0);
  }

  async function startCheckout(plan, button) {
    if (!button || button.disabled) return;
    button.disabled = true;
    const original = button.textContent;
    button.textContent = 'Creando orden segura…';
    try {
      const order = await api('/api/payments/paypal/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId: plan.id }),
      });
      if (!order.approvalUrl || !/^https:\/\//i.test(order.approvalUrl) || !order.paymentId) {
        throw new Error('PayPal no devolvió una orden de pago válida.');
      }
      try { sessionStorage.setItem('numination-pending-payment', order.paymentId); } catch (_) {}
      window.location.assign(order.approvalUrl);
    } catch (error) {
      showNotice(error.message, 'error');
      button.disabled = false;
      button.textContent = original;
    }
  }

  async function loadHistory() {
    const historyRoot = document.getElementById('numination-payment-history');
    if (!historyRoot) return;
    try {
      const payload = await api('/api/payments/history?limit=10');
      const payments = Array.isArray(payload.payments) ? payload.payments : [];
      historyRoot.replaceChildren();
      if (!payments.length) return;
      historyRoot.appendChild(node('h3', 'Pagos recientes', 'plan-name'));
      payments.forEach((payment) => {
        const row = node('div', undefined, 'connector-card');
        const label = `${String(payment.package_id || 'Compra').replaceAll('_', ' ')} · ${String(payment.status || 'PENDING')}`;
        row.appendChild(node('div', label, 'connector-name'));
        row.appendChild(node('div', `${payment.currency || 'USD'} ${payment.amount} · ${Number(payment.credits_granted || 0).toLocaleString('es-CO')} créditos`, 'connector-desc'));
        if (payment.created_at) row.appendChild(node('div', new Date(payment.created_at).toLocaleString('es-CO'), 'connector-desc'));
        historyRoot.appendChild(row);
      });
    } catch (error) {
      historyRoot.textContent = error.status === 404 ? '' : (error.message || 'No se pudo cargar el historial de pagos.');
    }
  }

  function renderPlans(payload) {
    plansRoot.replaceChildren();
    const plans = Array.isArray(payload.plans) ? payload.plans : [];
    if (!plans.length) {
      plansRoot.appendChild(node('p', 'No hay planes publicados en este momento.'));
      return;
    }

    if (!payload.methods || payload.methods.paypal !== true) {
      showNotice('Los planes están disponibles, pero PayPal todavía no está configurado en el servidor. No se muestra un método de pago simulado.', 'info');
    } else {
      showNotice(payload.conversionNote || 'Los precios y métodos se consultan directamente al backend.', 'info');
    }

    plans.forEach((plan) => {
      const card = node('article', undefined, 'plan-card' + (plan.bestValue ? ' is-featured' : ''));
      if (plan.bestValue) card.appendChild(node('div', 'MÁS CAPACIDAD', 'plan-badge'));
      card.appendChild(node('div', plan.title || plan.id, 'plan-name'));
      const price = node('div', cop(plan.priceCop), 'plan-price');
      card.appendChild(price);
      card.appendChild(node('div', `por ${plan.period === 'monthly' ? 'mes' : 'periodo'}`, 'plan-period'));
      card.appendChild(node('p', `${Number(plan.credits || 0).toLocaleString('es-CO')} créditos · ${plan.tierDurationDays || 30} días`, 'connector-desc'));
      card.appendChild(node('p', plan.priceLabel || 'El precio final se confirma en PayPal.', 'connector-desc'));
      const button = node('button', payload.methods?.paypal === true ? 'Continuar con PayPal' : 'PayPal no disponible', 'plan-btn');
      button.type = 'button';
      button.disabled = payload.methods?.paypal !== true;
      button.addEventListener('click', () => startCheckout(plan, button));
      card.appendChild(button);
      plansRoot.appendChild(card);
    });
  }

  async function loadPlans(force) {
    if (loadingPlans || (plansLoaded && !force)) return;
    loadingPlans = true;
    plansRoot.textContent = 'Cargando planes…';
    try {
      const payload = await api('/api/payments/plans');
      renderPlans(payload);
      plansLoaded = true;
      void loadHistory();
    } catch (error) {
      plansRoot.textContent = error.message || 'No se pudieron cargar los planes.';
      showNotice(error.message, 'error');
      plansLoaded = false;
    } finally {
      loadingPlans = false;
    }
  }

  async function handlePayPalReturn() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'paypal') return;
    const status = params.get('status');
    const paymentId = params.get('paymentId');

    const page = document.getElementById('page-subscriptions');
    if (page) page.classList.add('is-active');

    if (status === 'cancelled') {
      showNotice('El pago fue cancelado. No se realizó ningún cobro ni se acreditaron créditos.', 'info');
      cleanPaymentQuery(params);
      return;
    }
    if (status !== 'approved' || !paymentId) {
      showNotice('No se pudo identificar el retorno de PayPal. Consulta el estado de tu pago con el ID de la orden.', 'error');
      return;
    }

    showNotice('PayPal devolvió la orden. Numination está verificando el pago en el servidor…', 'info');
    try {
      const result = await api('/api/payments/paypal/capture-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId }),
      });
      if (result.status === 'COMPLETED') {
        const credits = await api('/api/credits');
        if (typeof window.updateCreditsDisplay === 'function') window.updateCreditsDisplay(credits.balance);
        showNotice(`Pago confirmado. Se acreditaron ${Number(result.creditsGranted || 0).toLocaleString('es-CO')} créditos.`, 'success');
        if (window.showToast) window.showToast('Pago confirmado por PayPal.', 'success');
      } else {
        showNotice(result.message || 'El pago todavía está pendiente de confirmación. Puedes consultar el estado de nuevo en unos minutos.', 'info');
      }
      cleanPaymentQuery(params);
    } catch (error) {
      if (error.status === 401) {
        showNotice('Inicia sesión con la cuenta que comenzó la compra y vuelve a esta página para confirmar el pago.', 'error');
      } else {
        showNotice(error.message || 'No se pudo confirmar el pago. El saldo no se modificó.', 'error');
      }
    }
  }

  function cleanPaymentQuery(params) {
    params.delete('payment');
    params.delete('status');
    params.delete('paymentId');
    const query = params.toString();
    history.replaceState({}, '', location.pathname + (query ? '?' + query : '') + location.hash);
  }

  document.querySelector('#page-subscriptions .page-refresh')?.addEventListener('click', () => loadPlans(true));
  const originalOpenPage = window.openPage;
  if (typeof originalOpenPage === 'function') {
    window.openPage = function (pageId) {
      const result = originalOpenPage.apply(this, arguments);
      if (pageId === 'subscriptions') loadPlans(false);
      return result;
    };
  }

  window.NuminationPayments = { refreshPlans: () => loadPlans(true) };
  loadPlans(false);
  handlePayPalReturn();
})();
