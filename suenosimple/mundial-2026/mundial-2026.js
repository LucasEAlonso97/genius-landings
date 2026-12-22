document.addEventListener('DOMContentLoaded', () => {
  // 1. Selector de medidas en Oferta destacada
  const sizeButtons = document.querySelectorAll('.size-btn');
  const priceListEl = document.getElementById('priceList');
  const priceMainEl = document.getElementById('priceMain');
  const priceInstallmentEl = document.getElementById('priceInstallment');
  const selectedSummaryEl = document.getElementById('selectedSummary');
  const btnComprar = document.getElementById('btnComprar');

  let selectedSize = '1 plaza';
  let selectedPrice = '130.000';

  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      sizeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      selectedSize = btn.dataset.size;
      selectedPrice = btn.dataset.price;

      priceListEl.textContent = `$ ${btn.dataset.list}`;
      priceMainEl.textContent = selectedPrice;
      priceInstallmentEl.textContent = btn.dataset.installment;
      selectedSummaryEl.innerHTML = `Medida seleccionada: <strong>${selectedSize}</strong> ($ ${selectedPrice})`;
    });
  });

  // Botón Comprar desplaza suavemente al formulario de reserva
  if (btnComprar) {
    btnComprar.addEventListener('click', () => {
      document.getElementById('reserva').scrollIntoView({ behavior: 'smooth' });
      document.getElementById('nombre').focus();
    });
  }

  // 2. Acordeón de Preguntas Frecuentes
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const questionBtn = item.querySelector('.faq-question');
    const icon = item.querySelector('.faq-icon');

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.toggle('open');
      questionBtn.setAttribute('aria-expanded', isOpen);
      icon.textContent = isOpen ? '−' : '+';
    });
  });

  // 3. Envío del formulario a Landing CRM (POST /api/landings/{id}/leads)
  const leadForm = document.getElementById('leadForm');
  const feedbackEl = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');

  const nombreInput = document.getElementById('nombre');
  const emailInput = document.getElementById('email');
  const whatsappInput = document.getElementById('whatsapp');

  const errorNombre = document.getElementById('error-nombre');
  const errorEmail = document.getElementById('error-email');
  const errorWhatsapp = document.getElementById('error-whatsapp');

  const LANDING_ID = 5;

  function clearErrors() {
    [
      [nombreInput, errorNombre],
      [emailInput, errorEmail],
      [whatsappInput, errorWhatsapp]
    ].forEach(([input, errEl]) => {
      input.classList.remove('invalid');
      input.setAttribute('aria-invalid', 'false');
      errEl.textContent = '';
    });
    feedbackEl.textContent = '';
    feedbackEl.className = 'form-feedback';
  }

  function setFieldError(input, errEl, message) {
    input.classList.add('invalid');
    input.setAttribute('aria-invalid', 'true');
    errEl.textContent = message;
  }

  function validateFields() {
    let valid = true;
    const nombre = nombreInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const whatsapp = whatsappInput.value.trim();

    if (!nombre) {
      setFieldError(nombreInput, errorNombre, 'Ingresá tu nombre y apellido.');
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setFieldError(emailInput, errorEmail, 'Ingresá tu correo electrónico.');
      valid = false;
    } else if (!emailRegex.test(email)) {
      setFieldError(emailInput, errorEmail, 'Ingresá un correo electrónico válido.');
      valid = false;
    }

    if (!whatsapp) {
      setFieldError(whatsappInput, errorWhatsapp, 'Ingresá tu número de WhatsApp.');
      valid = false;
    }

    return valid;
  }

  // Limpiar el error ni bien el usuario empieza a corregir
  [
    [nombreInput, errorNombre],
    [emailInput, errorEmail],
    [whatsappInput, errorWhatsapp]
  ].forEach(([input, errEl]) => {
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      input.setAttribute('aria-invalid', 'false');
      errEl.textContent = '';
    });
  });

  if (leadForm) {
    leadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();

      if (!validateFields()) {
        feedbackEl.textContent = 'Revisá los campos marcados antes de enviar.';
        feedbackEl.classList.add('error');
        return;
      }

      const nombre = nombreInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const whatsapp = whatsappInput.value.trim();

      feedbackEl.textContent = 'Enviando solicitud...';
      feedbackEl.className = 'form-feedback';
      submitBtn.disabled = true;

      try {
        const response = await fetch(`http://localhost:3000/api/landings/${LANDING_ID}/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nombre,
            email: email,
            phone: whatsapp,
            message: `Match Sale Mundial 2026 - Colchón Económica Pro (${selectedSize})`
          })
        });

        const data = await response.json().catch(() => null);

        if (response.status === 400) {
          const msg = (data && (data.error || data.message)) || 'Revisá los datos ingresados.';
          const lower = msg.toLowerCase();

          if (lower.includes('nombre')) {
            setFieldError(nombreInput, errorNombre, msg);
          } else if (lower.includes('correo') || lower.includes('email')) {
            setFieldError(emailInput, errorEmail, msg);
          } else if (lower.includes('tel') || lower.includes('whatsapp')) {
            setFieldError(whatsappInput, errorWhatsapp, msg);
          }

          feedbackEl.textContent = msg;
          feedbackEl.classList.add('error');
          return;
        }

        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }

        if (response.status === 200) {
          feedbackEl.textContent = `Ya estabas registrado, tu código sigue siendo ${data.discountCode}`;
        } else {
          feedbackEl.textContent = `¡Listo! Ya reservamos tu descuento del Match Sale. Tu código es ${data.discountCode}. Te contactamos a la brevedad.`;
          leadForm.reset();
        }

        feedbackEl.classList.add('ok');
      } catch (error) {
        feedbackEl.textContent = 'No pudimos conectar con el servidor. Verificá que Landing CRM esté encendido en el puerto 3000.';
        feedbackEl.classList.add('error');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
  })