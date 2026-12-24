import { trackEvent } from "./utils/analytics";

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Selector de medidas en Oferta destacada
  const sizeButtons = document.querySelectorAll('.size-btn');
  const priceListEl = document.getElementById('priceList');
  const priceMainEl = document.getElementById('priceMain');
  const priceInstallmentEl = document.getElementById('priceInstallment');
  const selectedSummaryEl = document.getElementById('selectedSummary');
  const btnComprar = document.getElementById('btnComprar');

  const ofertaHeader    = document.getElementById('ofertaHeader');
  const enviosHeader    = document.getElementById('enviosHeader');
  const preguntasHeader = document.getElementById('preguntasHeader');

  const headerLinks = [ofertaHeader, enviosHeader, preguntasHeader].filter(Boolean);

  function setActiveHeader(activeLink) {
  headerLinks.forEach((link) => {
    const isActive = link === activeLink;
    link.classList.toggle('active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  }

  headerLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (!targetId || !targetId.startsWith('#')) return;

    const section = document.querySelector(targetId);
    if (!section) return;

    e.preventDefault();
    setActiveHeader(link);
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  });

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
  const fieldPairs = [
    [nombreInput, errorNombre],
    [emailInput, errorEmail],
    [whatsappInput, errorWhatsapp]
  ]
  
  fieldPairs.forEach(([input, errEl]) => {
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      input.setAttribute('aria-invalid', 'false');
      errEl.textContent = '';
    });
  });

  if (leadForm) {
    
  const handleFormStart = (e) => {
    if (e.target.tagName === 'INPUT' && e.target.type !== 'submit') {
      // Evento de inicio de formulario 
      trackEvent('form_start', { form_id: 'registro_mundial_2026' });
      leadForm.removeEventListener('focusin', handleFormStart);
      leadForm.removeEventListener('change', handleFormStart);
    }
  };
  leadForm.addEventListener('focusin', handleFormStart);
  leadForm.addEventListener('change', handleFormStart);
    leadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();
      if (!validateFields()) {
        feedbackEl.textContent = 'Revisá los campos marcados antes de enviar.';
        feedbackEl.classList.add('error');

        // Se extrae el nombre del error o su id si es que no tiene nombre
        const errorFields = fieldPairs
        .filter(([input, errEl]) => input.classList.contains('invalid') || errEl.textContent.trim() !== '')
        .map(([input]) => input.name || input.id);

        // Evento de error en la validacion
        trackEvent('form_validation_error', {
          form_id: 'registro_mundial_2026',
          error_source: 'client',
          error_fields: errorFields
        });
        return;
      }

      const nombre = nombreInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const whatsapp = whatsappInput.value.trim();
      // Evento de intento de envio del formulario
      trackEvent("form_submit_attempt", { form_id: "registro_mundial_2026" });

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
          //throw new Error(`Error HTTP: ${response.status}`);
          trackEvent("form_validation_error", {
            form_id: "registro_mundial_2026",
            error_source: "api",
            http_status: response.status,
          });
          return;
        }
        // Evento de envio de formulario exitoso
        trackEvent("form_submit_success", { form_id: "registro_mundial_2026" });

        if (response.status === 200) {
          feedbackEl.textContent = `Ya estabas registrado, tu código sigue siendo ${data.discountCode}`;
          
        } else {
          feedbackEl.textContent = `¡Listo! Ya reservamos tu descuento del Match Sale. Tu código es ${data.discountCode}. Te contactamos a la brevedad.`;
          leadForm.reset();
        }

      } catch (error) {
        feedbackEl.textContent = 'No pudimos conectar con el servidor. Verificá que Landing CRM esté encendido en el puerto 3000.';
        feedbackEl.classList.add('error');

        // Evento de error en el envio del formulario por problemas con el servidor
        trackEvent("form_submit_error", { form_id: "registro_mundial_2026" });
        
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
  })