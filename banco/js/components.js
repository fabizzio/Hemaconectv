/* ==========================================================================
   HEMACONNECT - COMPONENTES VISUALES INTERACTIVOS
   ========================================================================== */

// --- Sistema de Notificaciones Flotantes (Toasts) ---
export function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    toast.innerHTML = `
        <div>
            <span style="display: block; font-weight: 500;">${message}</span>
        </div>
    `;

    container.appendChild(toast);

    // Animación de salida y remoción
    setTimeout(() => {
        toast.style.animation = 'toastIn 0.3s ease-out reverse forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3500);
}

// --- Gráfico SVG de Niveles de Stock de Sangre ---
export function createStockChart(stocks) {
    const types = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
    const maxVal = Math.max(...types.map(t => stocks[t] || 0), 10);
    const chartHeight = 160;
    const chartWidth = 320;
    const paddingLeft = 30;
    const paddingRight = 10;
    const paddingTop = 15;
    const paddingBottom = 25;
    
    const plotWidth = chartWidth - paddingLeft - paddingRight;
    const plotHeight = chartHeight - paddingTop - paddingBottom;
    
    const barWidth = (plotWidth / types.length) - 8;
    
    // Generar barras del SVG
    let barsMarkup = '';
    types.forEach((type, index) => {
        const val = stocks[type] || 0;
        const barHeight = (val / maxVal) * plotHeight;
        const x = paddingLeft + (index * (plotWidth / types.length)) + 4;
        const y = chartHeight - paddingBottom - barHeight;
        
        // Color en base a la urgencia (crítico menos de 3 unidades, saludable más de 10)
        let fill = 'url(#gradient-medium)';
        if (val <= 3) fill = 'url(#gradient-critical)';
        else if (val >= 10) fill = 'url(#gradient-good)';
        
        barsMarkup += `
            <g class="chart-bar-group" data-type="${type}" data-value="${val}">
                <!-- Barra -->
                <rect class="chart-bar" x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="4" fill="${fill}" />
                <!-- Valor flotante -->
                <text x="${x + barWidth / 2}" y="${y - 5}" text-anchor="middle" font-size="9" fill="#f3f4f6" font-weight="700">${val}</text>
                <!-- Etiqueta tipo de sangre -->
                <text x="${x + barWidth / 2}" y="${chartHeight - 8}" text-anchor="middle" font-size="10" fill="#9ca3af" font-weight="600">${type}</text>
            </g>
        `;
    });

    return `
        <svg viewBox="0 0 ${chartWidth} ${chartHeight}" class="svg-chart" style="width: 100%; height: 100%;">
            <defs>
                <!-- Gradientes para las barras -->
                <linearGradient id="gradient-critical" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#ef4444" />
                    <stop offset="100%" stop-color="#7f1d1d" />
                </linearGradient>
                <linearGradient id="gradient-medium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#f59e0b" />
                    <stop offset="100%" stop-color="#78350f" />
                </linearGradient>
                <linearGradient id="gradient-good" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#10b981" />
                    <stop offset="100%" stop-color="#064e3b" />
                </linearGradient>
            </defs>
            
            <!-- Líneas de cuadrícula de fondo -->
            <line x1="${paddingLeft}" y1="${paddingTop}" x2="${chartWidth - paddingRight}" y2="${paddingTop}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3" />
            <line x1="${paddingLeft}" y1="${paddingTop + plotHeight / 2}" x2="${chartWidth - paddingRight}" y2="${paddingTop + plotHeight / 2}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="3" />
            <line x1="${paddingLeft}" y1="${chartHeight - paddingBottom}" x2="${chartWidth - paddingRight}" y2="${chartHeight - paddingBottom}" stroke="rgba(255,255,255,0.1)" />
            
            <!-- Eje Y etiquetas -->
            <text x="${paddingLeft - 8}" y="${paddingTop + 3}" text-anchor="end" font-size="8" fill="#6b7280">${Math.round(maxVal)} U</text>
            <text x="${paddingLeft - 8}" y="${paddingTop + (plotHeight / 2) + 3}" text-anchor="end" font-size="8" fill="#6b7280">${Math.round(maxVal / 2)} U</text>
            <text x="${paddingLeft - 8}" y="${chartHeight - paddingBottom + 3}" text-anchor="end" font-size="8" fill="#6b7280">0 U</text>
            
            ${barsMarkup}
        </svg>
    `;
}

// --- Componente Radar de Búsqueda Visual ---
export function createRadarHTML() {
    return `
        <div class="radar-panel card-glass">
            <div class="radar-container">
                <div class="radar-circle-1"></div>
                <div class="radar-circle-2"></div>
                <div class="radar-line"></div>
                <div class="radar-center"></div>
                
                <!-- Puntos de donantes simulados -->
                <div class="radar-donor-dot" style="top: 25%; left: 35%; animation-delay: 0.2s;"></div>
                <div class="radar-donor-dot" style="top: 60%; left: 70%; animation-delay: 0.8s;"></div>
                <div class="radar-donor-dot" style="top: 75%; left: 20%; animation-delay: 1.4s;"></div>
            </div>
            <div class="radar-loading-text">
                <span class="spinner" style="width: 16px; height: 16px; border-width: 2px;"></span>
                <span>Escaneando compatibilidades en tiempo real...</span>
            </div>
        </div>
    `;
}

// --- Modal de Confirmación y Acciones ---
export function openModal(title, bodyHTML, footerHTML = '') {
    // Cerrar modal existente si lo hay
    closeModal();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'app-modal';
    
    overlay.innerHTML = `
        <div class="modal-content card-glass">
            <div class="panel-header" style="margin-bottom: 15px; border-bottom: 1px solid var(--color-border); padding-bottom: 10px;">
                <h2>${title}</h2>
                <button class="btn btn-secondary" id="close-modal-btn" style="padding: 5px 10px; border-radius: var(--radius-sm);">✕</button>
            </div>
            <div class="modal-body" style="margin-bottom: 20px;">
                ${bodyHTML}
            </div>
            <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: 10px;">
                ${footerHTML}
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    // Eventos para cerrar
    document.getElementById('close-modal-btn').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });
}

export function closeModal() {
    const modal = document.getElementById('app-modal');
    if (modal) {
        modal.style.animation = 'fadeIn 0.3s ease-out reverse forwards';
        modal.querySelector('.modal-content').style.animation = 'slideUp 0.3s ease-out reverse forwards';
        
        modal.addEventListener('animationend', () => {
            modal.remove();
        });
    }
}
