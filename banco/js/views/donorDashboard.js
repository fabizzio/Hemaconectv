/* ==========================================================================
   HEMACONNECT - DASHBOARD DE DONANTE
   ========================================================================== */

import { Store, COMPATIBILIDAD } from '../store.js';
import { showToast, openModal, closeModal } from '../components.js';

export function renderDonorDashboard(container) {
    const user = JSON.parse(sessionStorage.getItem('current_user'));
    if (!user || user.role !== 'donor') {
        window.location.hash = '#login';
        return;
    }

    // Volver a obtener el usuario actualizado desde el almacén
    const donor = Store.getUser(user.id);

    container.innerHTML = `
        <div class="dashboard-container">
            <!-- Sidebar -->
            <aside class="sidebar">
                <div>
                    <div class="sidebar-user">
                        <div class="user-avatar">${donor.bloodType}</div>
                        <div class="user-info">
                            <div class="user-name">${donor.name}</div>
                            <div class="user-role">Donante Voluntario</div>
                        </div>
                    </div>
                    <nav class="sidebar-menu">
                        <a href="#dashboard-donor" class="sidebar-item active">
                            Inicio / Buscar Solicitudes
                        </a>
                        <a href="#profile-donor" class="sidebar-item" id="sidebar-profile-link">
                            Mi Ficha Médica
                        </a>
                    </nav>
                </div>
                <div class="sidebar-footer">
                    <button class="btn btn-secondary btn-block" id="logout-btn">
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            <!-- Main Content Area -->
            <main class="main-content">
                <!-- Status Banner (Disponibilidad) -->
                <div class="status-banner">
                    <div class="status-left">
                        <div class="status-dot-large ${donor.available ? 'available' : 'unavailable'}" id="status-dot"></div>
                        <div class="status-details">
                            <h3 id="status-title">${donor.available ? 'Disponible para Donar' : 'No Disponible Temporalmente'}</h3>
                            <p id="status-desc">
                                ${donor.available ? 'Tu perfil es visible para búsquedas de receptores compatibles.' : 'Los receptores no verán tu perfil en las búsquedas urgentes.'}
                            </p>
                        </div>
                    </div>
                    <label class="switch-control">
                        <input type="checkbox" id="availability-toggle" ${donor.available ? 'checked' : ''}>
                        <span class="slider"></span>
                    </label>
                </div>

                <div class="grid-2col">
                    <!-- Solicitudes urgentes compatibles -->
                    <div>
                        <div class="panel-header">
                            <h2>Solicitudes de Sangre Compatibles</h2>
                            <span class="hero-tag" style="margin: 0; padding: 4px 10px;">
                                Sangre Tipo ${donor.bloodType}
                            </span>
                        </div>
                        
                        <div class="request-list" id="donor-requests-list">
                            <!-- Inyectado dinámicamente -->
                        </div>
                    </div>

                    <!-- Estadísticas e historial -->
                    <div>
                        <div class="panel-header">
                            <h2>Mi Actividad</h2>
                        </div>
                        
                        <div class="card-glass" style="margin-bottom: 25px;">
                            <div style="display: flex; justify-content: space-around; text-align: center;">
                                <div>
                                    <div class="stat-number" style="font-size: 2rem;">${donor.totalDonations}</div>
                                    <div class="stat-label">Donaciones</div>
                                </div>
                                <div style="border-left: 1px solid var(--color-border); height: 50px;"></div>
                                <div>
                                    <div class="stat-number" style="font-size: 2rem; color: var(--color-success);">Apto</div>
                                    <div class="stat-label">Estado Médico</div>
                                </div>
                            </div>
                        </div>

                        <div class="card-glass">
                            <h3 style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 15px;">Historial de Donaciones</h3>
                            <div id="donor-history-list" style="display: flex; flex-direction: column; gap: 10px;">
                                <!-- Historial -->
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    `;

    // Evento de Logout
    container.querySelector('#logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('current_user');
        showToast('Sesión cerrada correctamente.', 'info');
        window.location.hash = '#login';
    });

    // Evento de Toggle de disponibilidad
    const toggle = container.querySelector('#availability-toggle');
    const statusDot = container.querySelector('#status-dot');
    const statusTitle = container.querySelector('#status-title');
    const statusDesc = container.querySelector('#status-desc');

    toggle.addEventListener('change', () => {
        const isAvailable = toggle.checked;
        
        // Actualizar base de datos
        Store.updateUser(donor.id, { available: isAvailable });
        
        // Actualizar UI
        if (isAvailable) {
            statusDot.className = 'status-dot-large available';
            statusTitle.textContent = 'Disponible para Donar';
            statusDesc.textContent = 'Tu perfil es visible para búsquedas de receptores compatibles.';
            showToast('Ahora estás disponible para recibir solicitudes.', 'success');
        } else {
            statusDot.className = 'status-dot-large unavailable';
            statusTitle.textContent = 'No Disponible Temporalmente';
            statusDesc.textContent = 'Los receptores no verán tu perfil en las búsquedas urgentes.';
            showToast('Has desactivado tu visibilidad de donación.', 'info');
        }
    });

    // Cargar listas
    loadCompatibleRequests(donor, container);
    loadDonationHistory(donor, container);
    
    // Perfil Click
    container.querySelector('#sidebar-profile-link').addEventListener('click', (e) => {
        e.preventDefault();
        openProfileModal(donor);
    });
}

function loadCompatibleRequests(donor, container) {
    const listContainer = container.querySelector('#donor-requests-list');
    const requests = Store.getRequests();

    // Filtrar solicitudes activas compatibles
    // El donante puede donar a receptores cuyo tipo de sangre figure en COMPATIBILIDAD.donarA[donor.bloodType]
    const compatibles = requests.filter(req => {
        const isPending = req.status === 'pending';
        const isCompatible = COMPATIBILIDAD.donarA[donor.bloodType].includes(req.bloodType);
        return isPending && isCompatible;
    });

    if (compatibles.length === 0) {
        listContainer.innerHTML = `
            <div class="card-glass" style="text-align: center; color: var(--color-text-muted); padding: 40px 20px;">
                No hay solicitudes de sangre urgentes compatibles con tu tipo de sangre en este momento.
            </div>
        `;
        return;
    }

    listContainer.innerHTML = compatibles.map(req => `
        <div class="request-card">
            <div class="request-info">
                <div class="blood-badge">${req.bloodType}</div>
                <div class="request-meta">
                    <h4>Receptor: ${req.recipientName}</h4>
                    <p>📍 Hospital: <strong>${req.location}</strong></p>
                    <p>Necesita: <strong>${req.unitsRequired} Unidades</strong></p>
                </div>
            </div>
            <div style="text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
                <span class="tag-urgency ${req.urgency}">${req.urgency === 'critical' ? 'Crítica' : req.urgency === 'medium' ? 'Media' : 'Baja'}</span>
                <button class="btn btn-primary offer-btn" data-id="${req.id}" style="padding: 6px 12px; font-size: 0.8rem;">
                    Ofrecer Donar
                </button>
            </div>
        </div>
    `).join('');

    // Agregar eventos a botones de Oferta
    listContainer.querySelectorAll('.offer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const reqId = btn.getAttribute('data-id');
            const req = requests.find(r => r.id === reqId);
            confirmDonationOffer(donor, req, container);
        });
    });
}

function loadDonationHistory(donor, container) {
    const historyContainer = container.querySelector('#donor-history-list');
    if (!donor.history || donor.history.length === 0) {
        historyContainer.innerHTML = `
            <p style="color: var(--color-text-muted); font-size: 0.85rem; text-align: center; padding: 15px 0;">
                Aún no has registrado donaciones en la app.
            </p>
        `;
        return;
    }

    historyContainer.innerHTML = donor.history.map(hist => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-bottom: 1px solid var(--color-border); font-size: 0.85rem;">
            <div>
                <span style="font-weight: 600; display: block;">${hist.place}</span>
                <span style="color: var(--color-text-muted);">${hist.date}</span>
            </div>
            <span style="color: var(--color-success); font-weight: 600;">✓ ${hist.status}</span>
        </div>
    `).join('');
}

function confirmDonationOffer(donor, request, mainContainer) {
    const modalBody = `
        <div style="text-align: center; padding: 10px 0;">
            <p style="margin-bottom: 15px; font-size: 1rem;">
                ¿Deseas comprometerte a donar sangre a la solicitud de <strong>${request.recipientName}</strong>?
            </p>
            <div class="card-glass" style="background: rgba(255,255,255,0.02); text-align: left; padding: 15px; font-size: 0.9rem;">
                <p><strong>Tipo Necesitado:</strong> ${request.bloodType}</p>
                <p><strong>Hospital / Lugar:</strong> ${request.location}</p>
                <p><strong>Contacto Receptor:</strong> ${request.recipientPhone}</p>
            </div>
            <p style="margin-top: 15px; color: var(--color-text-secondary); font-size: 0.8rem;">
                Al aceptar, se te asignará como el donante comprometido y el receptor podrá ver tus datos de contacto para coordinar la donación.
            </p>
        </div>
    `;

    const modalFooter = `
        <button class="btn btn-secondary" id="cancel-offer-btn">Cancelar</button>
        <button class="btn btn-primary" id="accept-offer-btn">Aceptar y Contactar</button>
    `;

    openModal('Confirmar Oferta de Donación', modalBody, modalFooter);

    document.getElementById('cancel-offer-btn').addEventListener('click', closeModal);
    document.getElementById('accept-offer-btn').addEventListener('click', () => {
        // Actualizar solicitud
        Store.updateRequest(request.id, {
            status: 'assigned',
            assignedDonorId: donor.id
        });

        // Actualizar historial del donante
        const updatedHistory = [...donor.history];
        updatedHistory.unshift({
            date: new Date().toISOString().split('T')[0],
            place: request.location,
            status: 'Comprometido'
        });

        // Incrementar donaciones totales
        Store.updateUser(donor.id, {
            totalDonations: donor.totalDonations + 1,
            history: updatedHistory
        });

        // Log del sistema
        Store.addLog('success', 'SOLICITUD', `Donante ${donor.name} se comprometió a donar a la solicitud de ${request.recipientName}`);

        closeModal();
        showToast('¡Muchas gracias! Te has comprometido como donante.', 'success');

        // Mostrar aviso con datos de coordinación de urgencia
        setTimeout(() => {
            const coordBody = `
                <div style="text-align: center;">
                    <span style="font-size: 3rem; display: block; margin-bottom: 10px;">📞</span>
                    <p style="font-size: 1.05rem; margin-bottom: 15px;">
                        Coordinación directa para la donación:
                    </p>
                    <div class="card-glass" style="background: rgba(255,255,255,0.02); text-align: center; padding: 20px;">
                        <h4 style="font-size: 1.25rem; font-weight: 800; color: var(--color-primary); margin-bottom: 5px;">
                            ${request.recipientPhone}
                        </h4>
                        <p style="color: var(--color-text-secondary); font-size: 0.85rem;">Teléfono de contacto del solicitante</p>
                    </div>
                    <p style="margin-top: 15px; font-size: 0.85rem; color: var(--color-text-secondary);">
                        Por favor contáctate de inmediato o espera la llamada del paciente o familiares para programar la extracción.
                    </p>
                </div>
            `;
            openModal('Coordinar Donación', coordBody, `<button class="btn btn-primary" id="coord-ok">Entendido</button>`);
            document.getElementById('coord-ok').addEventListener('click', () => {
                closeModal();
                // Recargar dashboard
                renderDonorDashboard(mainContainer);
            });
        }, 300);
    });
}

function openProfileModal(donor) {
    const body = `
        <div style="font-size: 0.9rem;">
            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
                <div class="blood-badge" style="width: 60px; height: 60px; font-size: 1.5rem;">${donor.bloodType}</div>
                <div>
                    <h3 style="font-family: var(--font-heading);">${donor.name}</h3>
                    <p style="color: var(--color-text-secondary);">${donor.email}</p>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Teléfono Móvil</label>
                <input type="text" class="form-control" value="${donor.phone}" readonly>
            </div>
            <div class="form-group">
                <label class="form-label">Comuna / Dirección</label>
                <input type="text" class="form-control" value="${donor.location}" readonly>
            </div>
            <div class="card-glass" style="background: rgba(255,255,255,0.01); padding: 12px; margin-top: 15px;">
                <h4 style="font-size: 0.8rem; text-transform: uppercase; color: var(--color-warning); margin-bottom: 5px;">⚠️ Recordatorio Médico</h4>
                <p style="font-size: 0.75rem; color: var(--color-text-secondary); line-height: 1.4;">
                    Para donar debes ser mayor de 18 años, pesar más de 50 kg y haber transcurrido al menos 3 meses desde tu última donación de sangre.
                </p>
            </div>
        </div>
    `;
    openModal('Ficha Médica del Donante', body, `<button class="btn btn-secondary" id="prof-close">Cerrar</button>`);
    document.getElementById('prof-close').addEventListener('click', closeModal);
}
