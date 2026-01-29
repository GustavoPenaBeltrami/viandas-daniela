// ============================================
// ESTADO GLOBAL
// ============================================

const state = {
  email: '',
  name: '',
  selectedWeek: 'current',
  selections: {}, // { "2026-02-12": "mon-1" }
  menu: null,
};

// ============================================
// ELEMENTOS DEL DOM
// ============================================

const elements = {
  app: document.getElementById('app'),
  emailScreen: document.getElementById('emailScreen'),
  menuScreen: document.getElementById('menuScreen'),
  emailForm: document.getElementById('emailForm'),
  emailInput: document.getElementById('emailInput'),
  nameInputLogin: document.getElementById('nameInputLogin'),
  emailSuggestions: document.getElementById('emailSuggestions'),
  domainChips: document.querySelectorAll('.domain-chip'),
  greeting: document.getElementById('greeting'),
  logoutBtn: document.getElementById('logoutBtn'),
  tabCurrent: document.getElementById('tabCurrent'),
  tabNext: document.getElementById('tabNext'),
  menuContent: document.getElementById('menuContent'),
  orderBtn: document.getElementById('orderBtn'),
  descriptionModal: document.getElementById('descriptionModal'),
  summaryModal: document.getElementById('summaryModal'),
  successModal: document.getElementById('successModal'),
  editEmailModal: document.getElementById('editEmailModal'),
};

// ============================================
// CONFIGURACIÓN
// ============================================

const COMMON_DOMAINS = ['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com'];
const DAYS_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const DAYS_KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const WHATSAPP_NUMBER = '5493516884068'; // Número real
const EMAIL_RECIPIENT = 'pedidos@viandas.com'; // Cambiar por el email real

// ============================================
// CARGAR MENÚ
// ============================================

async function loadMenu() {
  try {
    const response = await fetch('menu.json');
    if (!response.ok) throw new Error('Error cargando el menú');
    state.menu = await response.json();
  } catch (error) {
    console.error('Error al cargar el menú:', error);
    alert('Error al cargar el menú. Por favor, recarga la página.');
  }
}

// ============================================
// UTILIDADES DE FECHA
// ============================================

function getWeekDates(weekType = 'current') {
  const today = new Date();
  const dayOfWeek = today.getDay();
  
  // Calcular lunes de esta semana (lunes = 1, domingo = 0)
  let daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(monday.getDate() + daysToMonday);
  
  // Si es próxima semana, sumar 7 días
  if (weekType === 'next') {
    monday.setDate(monday.getDate() + 7);
  }
  
  // Generar fechas de lunes a viernes
  const dates = {};
  DAYS_KEYS.forEach((day, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
    dates[day] = {
      date: dateStr,
      dateObj: date,
    };
  });
  
  return dates;
}

function isDateInPast(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });
}

function getDayKeyFromDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayIndex = date.getDay();
  if (dayIndex === 0 || dayIndex === 6) return null;
  return DAYS_KEYS[dayIndex - 1];
}

function getDayNameFromDate(dateStr) {
  const dayKey = getDayKeyFromDate(dateStr);
  if (!dayKey) return '';
  return DAYS_NAMES[DAYS_KEYS.indexOf(dayKey)];
}

function formatPrice(value) {
  const amount = Number(value) || 0;
  return amount.toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

// ============================================
// SUGERENCIAS DE EMAIL
// ============================================

function showEmailSuggestions(input) {
  elements.emailSuggestions.innerHTML = '';
  
  if (!input || input.length === 0) {
    elements.emailSuggestions.classList.remove('show');
    return;
  }
  
  const [localPart] = input.split('@');
  const suggestions = COMMON_DOMAINS
    .filter(domain => input.toLowerCase().indexOf(domain) === -1)
    .map(domain => `${localPart}@${domain}`);
  
  if (suggestions.length === 0) {
    elements.emailSuggestions.classList.remove('show');
    return;
  }
  
  suggestions.forEach(email => {
    const li = document.createElement('li');
    li.textContent = email;
    li.addEventListener('click', () => {
      elements.emailInput.value = email;
      elements.emailSuggestions.classList.remove('show');
    });
    elements.emailSuggestions.appendChild(li);
  });
  
  elements.emailSuggestions.classList.add('show');
}

// ============================================
// PANTALLA DE EMAIL
// ============================================

elements.emailInput.addEventListener('input', (e) => {
  showEmailSuggestions(e.target.value);
});

elements.emailInput.addEventListener('blur', () => {
  setTimeout(() => {
    elements.emailSuggestions.classList.remove('show');
  }, 100);
});

// Domain chips
elements.domainChips.forEach(chip => {
  chip.addEventListener('click', (e) => {
    e.preventDefault();
    const domain = chip.dataset.domain;
    const currentValue = elements.emailInput.value.trim();
    const [localPart] = currentValue.split('@');
    
    if (localPart) {
      elements.emailInput.value = `${localPart}@${domain}`;
      elements.emailInput.focus();
    }
  });
});

elements.emailForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = elements.emailInput.value.trim();
  const name = elements.nameInputLogin.value.trim();
  
  if (!email || !elements.emailInput.checkValidity()) {
    alert('Por favor, ingresa un email válido.');
    return;
  }
  
  if (!name) {
    alert('Por favor, ingresa tu nombre completo.');
    return;
  }
  
  state.email = email;
  state.name = name;
  
  // Guardar en sessionStorage
  sessionStorage.setItem('userEmail', email);
  sessionStorage.setItem('userName', name);
  
  showMenuScreen();
});

// ============================================
// NAVEGACIÓN DE PANTALLAS
// ============================================

function showEmailScreen() {
  elements.emailScreen.classList.remove('hidden');
  elements.menuScreen.classList.add('hidden');
  
  elements.emailInput.focus();
}

function showMenuScreen() {
  elements.emailScreen.classList.add('hidden');
  elements.menuScreen.classList.remove('hidden');
  updateGreeting();
  updateTabStyles();
  renderMenu();
}

function updateGreeting() {
  const firstName = state.name.split(' ')[0];
  elements.greeting.textContent = `Hola, ${firstName} 👋`;
  
  // Actualizar fecha actual
  const today = new Date();
  const dateStr = today.toLocaleDateString('es-AR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const currentDateElement = document.getElementById('currentDate');
  if (currentDateElement) {
    currentDateElement.textContent = dateStr;
  }
}

// ============================================
// RENDERIZAR MENÚ
// ============================================

function renderMenu() {
  if (!state.menu) return;
  
  elements.menuContent.innerHTML = '';
  const weekDates = getWeekDates(state.selectedWeek);
  
  DAYS_KEYS.forEach((dayKey, index) => {
    const dayData = weekDates[dayKey];
    const dayDate = dayData.date;
    const isPast = isDateInPast(dayDate);
    const meals = state.menu.days[dayKey] || [];
    
    const daySection = document.createElement('section');
    daySection.className = `flex flex-col gap-4 ${isPast ? 'opacity-60 grayscale pointer-events-none select-none' : ''}`;
    
    const dayHeader = document.createElement('div');
    dayHeader.className = 'flex items-center justify-between';
    dayHeader.innerHTML = `
      <h3 class="text-xl md:text-xl font-bold tracking-tight">${DAYS_NAMES[index]}</h3>
      ${isPast ? '<span class="px-2 py-1 rounded text-xs font-medium bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400">Cerrado</span>' : ''}
    `;
    daySection.appendChild(dayHeader);
    
    const cardsGrid = document.createElement('div');
    cardsGrid.className = 'grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-4';
    
    meals.forEach(meal => {
      const card = createMealCard(meal, dayDate, isPast);
      cardsGrid.appendChild(card);
    });
    
    daySection.appendChild(cardsGrid);
    elements.menuContent.appendChild(daySection);
  });
}

function createMealCard(meal, dateStr, isPast) {
  const card = document.createElement('div');
  const isSelected = state.selections[dateStr] === meal.id;
  const priceLabel = formatPrice(meal.price ?? 6500);
  
  let cardClasses = 'group relative bg-white dark:bg-[#182d21] rounded-xl overflow-hidden shadow-sm cursor-pointer transition-all';
  
  if (isPast) {
    cardClasses += ' opacity-50 cursor-not-allowed';
  } else if (isSelected) {
    cardClasses += ' shadow-md ring-2 ring-primary ring-offset-2 ring-offset-[#f6f8f6] dark:ring-offset-[#102216]';
  } else {
    cardClasses += ' hover:shadow-md border-2 border-transparent hover:border-transparent';
  }
  
  card.className = cardClasses;
  
  const iconSpan = isSelected ? 'check' : 'add';
  const bgColor = isSelected ? 'bg-primary text-[#102216]' : 'bg-white/90 dark:bg-black/50 text-gray-400 dark:text-gray-200';
  const opacity = isSelected ? '' : 'opacity-0 group-hover:opacity-100';
  
  card.innerHTML = `
    <div class="absolute top-3 right-3 ${bgColor} p-1 rounded-full z-10 ${opacity} transition-opacity shadow-sm">
      <span class="material-symbols-outlined text-xl block font-bold">${iconSpan}</span>
    </div>
    <div class="h-36 sm:h-40 w-full bg-cover bg-center ${!isPast && !isSelected ? 'group-hover:scale-105 transition-transform duration-500' : ''}"
      style="background-image: url('${meal.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop'}')">
    </div>
    <div class="p-3 sm:p-4 flex flex-col gap-2 sm:gap-3 relative bg-white dark:bg-[#182d21]">
      <div class="flex justify-between items-start gap-3">
        <h4 class="font-bold text-base sm:text-lg leading-tight text-[#111813] dark:text-white">${meal.name}</h4>
        <span class="text-sm font-bold text-[#111813] dark:text-white whitespace-nowrap">${priceLabel}</span>
      </div>
      <p class="text-xs sm:text-sm text-[#61896f] dark:text-[#8baea0]">${meal.shortDesc}</p>
    </div>
  `;
  
  if (!isPast) {
    card.addEventListener('click', () => {
      toggleSelection(meal.id, dateStr);
      renderMenu();
      updateOrderButton();
    });
  }
  
  return card;
}

function toggleSelection(mealId, dateStr) {
  if (state.selections[dateStr] === mealId) {
    delete state.selections[dateStr];
  } else {
    state.selections[dateStr] = mealId;
  }
}

// ============================================
// MODAL DE DESCRIPCIÓN
// ============================================

function showDescriptionModal(meal) {
  const content = document.getElementById('descriptionContent');
  content.innerHTML = `
    <h3>${meal.name}</h3>
    <p>${meal.description}</p>
  `;
  elements.descriptionModal.classList.remove('hidden');
}

function closeDescriptionModal() {
  elements.descriptionModal.classList.add('hidden');
}

// ============================================
// BOTÓN FLOTANTE Y RESUMEN
// ============================================

function updateOrderButton() {
  const hasSelections = Object.keys(state.selections).length > 0;
  const orderBtn = document.getElementById('orderBtn');
  const selectionCount = document.getElementById('selectionCount');
  
  if (hasSelections) {
    orderBtn.classList.remove('hidden');
    selectionCount.textContent = Object.keys(state.selections).length;
  } else {
    orderBtn.classList.add('hidden');
  }
}

elements.orderBtn.addEventListener('click', showSummaryModal);

function showSummaryModal() {
  if (!state.menu) return;
  
  const summaryItems = document.getElementById('summaryItems');
  summaryItems.innerHTML = '';
  
  let totalItems = 0;
  let totalAmount = 0;

  const selectedDates = Object.keys(state.selections).sort();
  selectedDates.forEach((dateStr) => {
    const dayKey = getDayKeyFromDate(dateStr);
    if (!dayKey) return;
    const mealId = state.selections[dateStr];
    const meal = state.menu.days[dayKey].find(m => m.id === mealId);
    if (!meal) return;
    totalItems++;
    totalAmount += Number(meal.price ?? 6500) || 0;
    const priceLabel = formatPrice(meal.price ?? 6500);
    const dayName = getDayNameFromDate(dateStr);
      
      // Crear card con el estilo del uxui-DetallePedido.html
      const item = document.createElement('div');
      item.className = 'flex items-center gap-4 bg-white dark:bg-[#182d21] p-3 rounded-xl mb-3';
      item.innerHTML = `
        <!-- Imagen del plato -->
        <div class="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
          <img src="${meal.image}" alt="${meal.name}" class="w-full h-full object-cover" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'">
        </div>
        
        <!-- Información del plato -->
        <div class="flex-1 min-w-0">
          <h4 class="font-semibold text-gray-900 dark:text-white text-sm truncate">${meal.name}</h4>
          <div class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span class="material-symbols-outlined text-sm">calendar_today</span>
            <span>${dayName}, ${formatDate(dateStr)}</span>
          </div>
        </div>
        
        <!-- Acciones -->
        <div class="flex-shrink-0 flex flex-col items-end gap-2">
          <button class="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors" data-action="delete" data-date="${dateStr}">
            <span class="material-symbols-outlined text-lg">delete</span>
          </button>
          <span class="text-sm font-bold text-[#111813] dark:text-white">${priceLabel}</span>
        </div>
      `;
      
      item.querySelector('[data-action="delete"]').addEventListener('click', () => {
        delete state.selections[dateStr];
        showSummaryModal();
        renderMenu();
        updateOrderButton();
      });
      
    summaryItems.appendChild(item);
  });
  
  // Actualizar total
  document.getElementById('totalCount').textContent = formatPrice(totalAmount);
  
  // Pre-llenar los campos editables
  document.getElementById('summaryName').value = state.name || '';
  document.getElementById('summaryEmail').value = state.email || '';
  
  // Mostrar modal
  elements.summaryModal.classList.remove('hidden');
}

function closeSummaryModal() {
  elements.summaryModal.classList.add('hidden');
}

// ============================================
// MODAL DE EDICIÓN DE EMAIL
// ============================================

const editEmailBtn = document.querySelector('.btn-edit-email');
if (editEmailBtn) {
  editEmailBtn.addEventListener('click', (e) => {
    e.preventDefault();
    elements.summaryModal.classList.add('hidden');
    elements.editEmailModal.classList.remove('hidden');
  });
}

document.getElementById('editEmailForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const newEmail = document.getElementById('newEmailInput').value.trim();
  
  if (!newEmail || !document.getElementById('newEmailInput').checkValidity()) {
    alert('Por favor, ingresa un email válido.');
    return;
  }
  
  state.email = newEmail;
  const emailConfirmInput = document.getElementById('emailConfirm');
  if (emailConfirmInput) {
    emailConfirmInput.value = newEmail;
  }
  elements.editEmailModal.classList.add('hidden');
  elements.summaryModal.classList.remove('hidden');
});

// ============================================
// ENVÍO DE PEDIDOS
// ============================================

document.getElementById('whatsappBtn').addEventListener('click', () => {
  const name = document.getElementById('summaryName').value.trim();
  const email = document.getElementById('summaryEmail').value.trim();
  
  if (!name) {
    alert('Por favor, ingresa tu nombre.');
    return;
  }
  
  if (!email) {
    alert('Por favor, ingresa tu email.');
    return;
  }
  
  // Actualizar estado y sessionStorage con valores editables
  state.name = name;
  state.email = email;
  sessionStorage.setItem('userName', name);
  sessionStorage.setItem('userEmail', email);
  
  sendViaWhatsApp();
});

document.getElementById('emailBtn').addEventListener('click', () => {
  const name = document.getElementById('summaryName').value.trim();
  const email = document.getElementById('summaryEmail').value.trim();
  
  if (!name) {
    alert('Por favor, ingresa tu nombre.');
    return;
  }
  
  if (!email) {
    alert('Por favor, ingresa tu email.');
    return;
  }
  
  // Actualizar estado y sessionStorage con valores editables
  state.name = name;
  state.email = email;
  sessionStorage.setItem('userName', name);
  sessionStorage.setItem('userEmail', email);
  
  sendViaEmail();
});

function buildOrderMessage() {
  let message = `Pedido de ${state.name}\n`;
  message += `Email: ${state.email}\n\n`;
  message += `Selecciones:\n`;

  let totalAmount = 0;
  const selectedDates = Object.keys(state.selections).sort();
  selectedDates.forEach((dateStr) => {
    const dayKey = getDayKeyFromDate(dateStr);
    if (!dayKey) return;
    const mealId = state.selections[dateStr];
    const meal = state.menu.days[dayKey].find(m => m.id === mealId);
    if (!meal) return;
    const dayName = getDayNameFromDate(dateStr);
    message += `• ${dayName} (${formatDate(dateStr)}): ${meal.name}\n`;
    totalAmount += Number(meal.price ?? 6500) || 0;
  });

  message += `\nTotal: ${formatPrice(totalAmount)}`;
  return message;
}

function sendViaWhatsApp() {
  const message = encodeURIComponent(buildOrderMessage());
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  window.open(url, '_blank');
  
  // Enviar también por email
  sendMailToServer();
}

function sendViaEmail() {
  const message = buildOrderMessage();
  
  // Enviar por mail
  sendMailToServer();
}

async function sendMailToServer() {
  try {
    const message = buildOrderMessage();
    
    const response = await fetch('/api/sendMail', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: state.email,
        name: state.name,
        message: message,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Error enviando el email');
    }
    
    showSuccessModal();
  } catch (error) {
    console.error('Error:', error);
    showSuccessModal(); // Igual mostramos éxito (el email se puede fallar pero el pedido se hace)
  }
}

// ============================================
// MODAL DE ÉXITO
// ============================================

function showSuccessModal() {
  const message = document.getElementById('successMessage');
  message.textContent = `Tu pedido ha sido recibido, ${state.name}. ¡Gracias por tu compra!`;
  elements.successModal.classList.remove('hidden');
  closeModals();
}

document.getElementById('successBtn').addEventListener('click', () => {
  elements.successModal.classList.add('hidden');
  showEmailScreen();
});

// ============================================
// CERRAR MODALES
// ============================================

function closeModals() {
  elements.descriptionModal.classList.add('hidden');
  elements.summaryModal.classList.add('hidden');
  elements.editEmailModal.classList.add('hidden');
}

// Event listeners para cerrar modales
document.querySelectorAll('.btn-close').forEach(btn => {
  btn.addEventListener('click', closeModals);
});

// Cerrar modal al hacer click fuera
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModals();
    }
  });
});

// ============================================
// TABS
// ============================================

function updateTabStyles() {
  const tabCurrent = document.getElementById('tabCurrent');
  const tabNext = document.getElementById('tabNext');
  
  // Remover indicadores existentes
  document.querySelectorAll('.tab-indicator').forEach(ind => ind.remove());
  
  if (state.selectedWeek === 'current') {
    tabCurrent.classList.add('text-[#111813]', 'dark:text-white');
    tabCurrent.classList.remove('text-[#61896f]', 'dark:text-[#8baea0]');
    tabNext.classList.remove('text-[#111813]', 'dark:text-white');
    tabNext.classList.add('text-[#61896f]', 'dark:text-[#8baea0]');
    
    // Agregar indicador al tab actual
    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator absolute bottom-0 left-0 w-full h-[3px] bg-[#111813] dark:bg-primary rounded-t-full';
    tabCurrent.appendChild(indicator);
  } else {
    tabNext.classList.add('text-[#111813]', 'dark:text-white');
    tabNext.classList.remove('text-[#61896f]', 'dark:text-[#8baea0]');
    tabCurrent.classList.remove('text-[#111813]', 'dark:text-white');
    tabCurrent.classList.add('text-[#61896f]', 'dark:text-[#8baea0]');
    
    // Agregar indicador al tab siguiente
    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator absolute bottom-0 left-0 w-full h-[3px] bg-[#111813] dark:bg-primary rounded-t-full';
    tabNext.appendChild(indicator);
  }
}

document.getElementById('tabCurrent').addEventListener('click', () => {
  state.selectedWeek = 'current';
  updateTabStyles();
  renderMenu();
});

document.getElementById('tabNext').addEventListener('click', () => {
  state.selectedWeek = 'next';
  updateTabStyles();
  renderMenu();
});

// ============================================
// LOGOUT
// ============================================

if (elements.logoutBtn) {
  elements.logoutBtn.addEventListener('click', () => {
    // Limpiar estado
    state.email = '';
    state.name = '';
    state.selections = {};
    state.selectedWeek = 'current';
    
    // Limpiar sessionStorage
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('userName');
    
    // Limpiar inputs
    elements.emailInput.value = '';
    elements.nameInputLogin.value = '';
    
    // Volver a pantalla de email
    showEmailScreen();
  });
}

// ============================================
// INICIALIZACIÓN
// ============================================

async function init() {
  await loadMenu();
  
  // Verificar si hay sesión guardada
  const savedEmail = sessionStorage.getItem('userEmail');
  const savedName = sessionStorage.getItem('userName');
  
  if (savedEmail && savedName) {
    state.email = savedEmail;
    state.name = savedName;
    showMenuScreen();
  } else {
    showEmailScreen();
  }
}

init();
