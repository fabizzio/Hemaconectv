/* ==========================================================================
   HEMACONNECT - DASHBOARD DE RECEPTOR (PACIENTE / FAMILIAR)
   ========================================================================== */

import { Store, COMPATIBILIDAD } from '../store.js';
import { showToast, openModal, closeModal, createRadarHTML } from '../components.js';

export function renderRecipientDashboard(container) {
    const user = JSON.parse(sessionStorage.getItem('current_user'));
    if (!user || user.role !== 'recipient') {
        window.location.hash = '#login';
        return;
    }

    container.innerHTML = `
        <div class="dashboard-container">
            <!-- Sidebar -->
            <aside class="sidebar">
                <div>
                    <div class="sidebar-user">
                        <div class="user-avatar" style="background: linear-gradient(135deg, var(--color-secondary), var(--color-info));">🤕</div>
                        <div class="user-info">
                            <div class="user-name">${user.name}</div>
                            <div class="user-role">Solicitante / Paciente</div>
                        </div>
                    </div>
                    <nav class="sidebar-menu">
                        <a href="#dashboard-recipient" class="sidebar-item active">
                            <span>🏠</span> Inicio / Panel Principal
                        </a>
                        <a href="#search-donors" class="sidebar-item" id="sidebar-search-btn">
                            <span>🔍</span> Buscar Compatibles
                        </a>
                    </nav>
                </div>
                <div class="sidebar-footer">
                    <button class="btn btn-secondary btn-block" id="logout-btn">
                        <span>🚪</span> Cerrar Sesión
                    </button>
                </div>
            </aside>

            <!-- Main Content Area -->
            <main class="main-content">
                <div class="grid-2col">
                    <!-- Buscador e Integración de Bancos (Lado Izquierdo) -->
                    <div>
                        <div class="panel-header">
                            <h2>Búsqueda Rápida de Donadores y Bancos</h2>
                        </div>
                        
                        <div class="card-glass" style="margin-bottom: 30px; padding: 20px;">
                            <div style="display: flex; gap: 15px; align-items: flex-end; margin-bottom: 20px;">
                                <div style="flex-grow: 1;">
                                    <label class="form-label" for="search-blood-type">Selecciona el Tipo Requerido</label>
                                    <select id="search-blood-type" class="form-control">
                                        <option value="O-">O-</option>
                                        <option value="O+">O+</option>
                                        <option value="A-">A-</option>
                                        <option value="A+" selected>A+</option>
                                        <option value="B-">B-</option>
                                        <option value="B+">B+</option>
                                        <option value="AB-">AB-</option>
                                        <option value="AB+">AB+</option>
                                    </select>
                                </div>
                                <button class="btn btn-primary" id="btn-run-search" style="padding: 12px 24px;">
                                    🔍 Iniciar Escaneo
                                </button>
                            </div>

                            <!-- Área dinámica de radar/resultados -->
                            <div id="search-results-area">
                                <div style="text-align: center; padding: 45px 20px; color: var(--color-text-secondary);">
                                    <span style="font-size: 3rem; display: block; margin-bottom: 10px;">📡</span>
                                    Selecciona un tipo de sangre e inicia el escaneo para buscar donantes disponibles y stock en bancos de sangre asociados.
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Nueva solicitud y solicitudes activas (Lado Derecho) -->
                    <div>
                        <!-- Crear Solicitud de Sangre Urgente -->
                        <div class="panel-header">
                            <h2>Nueva Solicitud de Sangre</h2>
                        </div>
                        
                        <div class="card-glass" style="margin-bottom: 30px;">
                            <form id="request-blood-form">
                                <div class="form-row">
                                    <div class="form-group">
                                        <label class="form-label" for="req-blood-type">Tipo de Sangre</label>
                                        <select id="req-blood-type" class="form-control">
                                            <option value="O-">O-</option>
                                            <option value="O+">O+</option>
                                            <option value="A-">A-</option>
                                            <option value="A+" selected>A+</option>
                                            <option value="B-">B-</option>
                                            <option value="B+">B+</option>
                                            <option value="AB-">AB-</option>
                                            <option value="AB+">AB+</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label class="form-label" for="req-units">Unidades (Bolsas)</label>
                                        <input type="number" id="req-units" class="form-control" min="1" max="10" value="2" required>
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label class="form-label" for="req-location">Centro de Salud / Hospital</label>
                                    <input type="text" id="req-location" class="form-control" placeholder="Hospital del Salvador, Santiago" required>
                                </div>

                                <div class="form-group">
                                    <label class="form-label" for="req-urgency">Nivel de Urgencia</label>
                                    <select id="req-urgency" class="form-control">
                                        <option value="low">Baja (Preventiva)</option>
                                        <option value="medium">Media (Cirugía programada)</option>
                                        <option value="critical" selected>Crítica (Urgencia Vital)</option>
                                    </select>
                                </div>

                                <button type="submit" class="btn btn-primary btn-block">
                                    📢 Publicar Solicitud de Emergencia
                                </button>
                            </form>
                        </div>

                        <!-- Mis Solicitudes de Sangre -->
                        <div class="panel-header">
                            <h2>Historial de Mis Solicitudes</h2>
                        </div>
                        <div class="request-list" id="my-requests-list">
                            <!-- Inyectado dinámicamente -->
                        </div>
                    </div>
                </div>
            </main>
        </div>
    `;

    // Logout
    container.querySelector('#logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('current_user');
        showToast('Sesión cerrada correctamente.', 'info');
        window.location.hash = '#login';
    });

    // Crear Solicitud Form
    const reqForm = container.querySelector('#request-blood-form');
    reqForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newReq = {
            recipientId: user.id,
            recipientName: user.name,
            recipientPhone: user.phone,
            bloodType: reqForm.querySelector('#req-blood-type').value,
            unitsRequired: parseInt(reqForm.querySelector('#req-units').value),
            location: reqForm.querySelector('#req-location').value.trim(),
            urgency: reqForm.querySelector('#req-urgency').value
        };

        Store.createRequest(newReq);
        showToast('¡Solicitud publicada en la red de emergencia!', 'success');
        reqForm.reset();
        
        // Recargar lista de solicitudes
        loadMyRequests(user.id, container);
    });

    // Buscar Donadores Compatibles
    const btnSearch = container.querySelector('#btn-run-search');
    btnSearch.addEventListener('click', () => {
        const type = container.querySelector('#search-blood-type').value;
        runRadarSearch(type, container);
    });

    // Cargar solicitudes al iniciar
    loadMyRequests(user.id, container);

    // Sidebar Enlace Buscar Donantes hace scroll e indica foco
    container.querySelector('#sidebar-search-btn').addEventListener('click', (e) => {
        e.preventDefault();
        container.querySelector('#search-blood-type').focus();
        showToast('Elige el tipo de sangre y pulsa "Iniciar Escaneo".', 'info');
    });
}

function loadMyRequests(recipientId, container) {
    const listContainer = container.querySelector('#my-requests-list');
    const requests = Store.getRequests().filter(r => r.recipientId === recipientId);

    if (requests.length === 0) {
        listContainer.innerHTML = `
            <div class="card-glass" style="text-align: center; color: var(--color-text-muted); padding: 30px 10px;">
                No has publicado ninguna solicitud de sangre aún.
            </div>
        `;
        return;
    }

    listContainer.innerHTML = requests.map(req => {
        let statusHtml = '';
        let actionButtonHtml = '';

        if (req.status === 'pending') {
            statusHtml = `<span style="color: var(--color-warning); font-size: 0.8rem; font-weight: 700;">Pendiente de Donante</span>`;
            actionButtonHtml = `
                <button class="btn btn-secondary cancel-req-btn" data-id="${req.id}" style="padding: 4px 10px; font-size: 0.75rem;">
                    Cancelar
                </button>
            `;
        } else if (req.status === 'assigned') {
            const donor = Store.getUser(req.assignedDonorId);
            statusHtml = `
                <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: var(--radius-sm); padding: 8px; font-size: 0.8rem; margin-top: 5px;">
                    <p style="color: var(--color-success); font-weight: 700;">Donante Comprometido:</p>
                    <p style="font-weight: 600;">${donor ? donor.name : 'Donante Voluntario'}</p>
                    <p style="color: var(--color-text-secondary);">Teléfono: ${donor ? donor.phone : 'N/A'}</p>
                </div>
            `;
            actionButtonHtml = `
                <button class="btn btn-primary complete-req-btn" data-id="${req.id}" style="padding: 4px 10px; font-size: 0.75rem; background: var(--color-success); border-color: var(--color-success);">
                    ✓ Completado
                </button>
            `;
        } else if (req.status === 'dispatched') {
            const bank = Store.getUser(req.assignedBankId);
            statusHtml = `
                <div style="background: rgba(6, 182, 212, 0.08); border: 1px solid rgba(6, 182, 212, 0.2); border-radius: var(--radius-sm); padding: 8px; font-size: 0.8rem; margin-top: 5px;">
                    <p style="color: var(--color-info); font-weight: 700;">Suministrado por Banco:</p>
                    <p style="font-weight: 600;">${bank ? bank.name : 'Banco Asociado'}</p>
                    <p style="color: var(--color-text-secondary);">${bank ? bank.location : ''}</p>
                    <p style="color: var(--color-info); font-weight: 600; margin-top: 4px;">Suministro en camino al hospital</p>
                </div>
            `;
            actionButtonHtml = `
                <button class="btn btn-primary complete-req-btn" data-id="${req.id}" style="padding: 4px 10px; font-size: 0.75rem; background: var(--color-success); border-color: var(--color-success);">
                    ✓ Confirmar Recepción
                </button>
            `;
        } else if (req.status === 'completed') {
            statusHtml = `<span style="color: var(--color-success); font-size: 0.8rem; font-weight: 700;">✓ Recibido y Completado</span>`;
        }

        return `
            <div class="request-card" style="flex-direction: column; align-items: stretch; gap: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div style="display: flex; gap: 12px; align-items: center;">
                        <div class="blood-badge">${req.bloodType}</div>
                        <div>
                            <h4 style="font-size: 0.9rem;">${req.location}</h4>
                            <p style="font-size: 0.8rem; color: var(--color-text-secondary);">Requeridas: ${req.unitsRequired} Unidades | ${new Date(req.timestamp).toLocaleTimeString()}</p>
                        </div>
                    </div>
                    <span class="tag-urgency ${req.urgency}">${req.urgency === 'critical' ? 'Crítica' : req.urgency === 'medium' ? 'Media' : 'Baja'}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid var(--color-border); padding-top: 8px;">
                    <div>
                        ${statusHtml}
                    </div>
                    <div>
                        ${actionButtonHtml}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Manejar Evento Completar Solicitud
    listContainer.querySelectorAll('.complete-req-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const reqId = btn.getAttribute('data-id');
            Store.updateRequest(reqId, { status: 'completed' });
            showToast('Solicitud marcada como completada con éxito. ¡Gracias!', 'success');
            loadMyRequests(recipientId, container);
        });
    });

    // Manejar Evento Cancelar Solicitud
    listContainer.querySelectorAll('.cancel-req-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const reqId = btn.getAttribute('data-id');
            const reqs = Store.getRequests().filter(r => r.id !== reqId);
            Store.saveRequests(reqs);
            Store.addLog('info', 'SOLICITUD', `Solicitud ${reqId} cancelada por el solicitante.`);
            showToast('Solicitud cancelada.', 'info');
            loadMyRequests(recipientId, container);
        });
    });
}

function runRadarSearch(bloodType, container) {
    const resultsArea = container.querySelector('#search-results-area');
    
    // Inyectar Radar de escaneo animado
    resultsArea.innerHTML = createRadarHTML();

    // Simular retraso de red de 2 segundos para dar un efecto ultra-profesional
    setTimeout(() => {
        // Buscar donantes compatibles activos
        const users = Store.getUsers();
        const compatibleTypes = COMPATIBILIDAD.recibirDe[bloodType];

        // 1. Filtrar Donantes Compatibles y Disponibles
        const matchingDonors = users.filter(u => 
            u.role === 'donor' && 
            u.available && 
            compatibleTypes.includes(u.bloodType)
        );

        // 2. Filtrar Bancos de Sangre que tengan stock compatible (> 0 unidades)
        const matchingBanks = [];
        users.forEach(u => {
            if (u.role === 'bank') {
                // Verificar si tiene stock en alguno de los tipos compatibles
                let totalStock = 0;
                const availableStocks = {};
                compatibleTypes.forEach(t => {
                    const stockVal = u.stocks[t] || 0;
                    if (stockVal > 0) {
                        totalStock += stockVal;
                        availableStocks[t] = stockVal;
                    }
                });

                if (totalStock > 0) {
                    matchingBanks.push({
                        ...u,
                        totalStock,
                        availableStocks
                    });
                }
            }
        });

        // Imprimir resultados en la pantalla
        if (matchingDonors.length === 0 && matchingBanks.length === 0) {
            resultsArea.innerHTML = `
                <div style="text-align: center; padding: 40px 10px;">
                    <div style="font-size: 2rem; font-weight: 800; display: block; margin-bottom: 10px; color: var(--color-warning);">!</div>
                    <p style="font-weight: 600; font-size: 1rem;">No se encontraron donantes ni bancos con stock compatible.</p>
                    <p style="color: var(--color-text-secondary); font-size: 0.85rem; margin-top: 5px;">
                        Te sugerimos publicar una solicitud de emergencia para que la red global reciba una alerta de inmediato.
                    </p>
                </div>
            `;
            return;
        }

        // Renderizar donantes y bancos
        let donorsHtml = '';
        if (matchingDonors.length > 0) {
            donorsHtml = `
                <h4 style="font-size: 0.85rem; text-transform: uppercase; color: var(--color-success); margin-bottom: 10px; font-weight: 700; letter-spacing: 0.5px;">
                    Donantes Disponibles Encontrados (${matchingDonors.length})
                </h4>
                <div class="donors-results" style="margin-bottom: 25px;">
                    ${matchingDonors.map(d => `
                        <div class="donor-item">
                            <div class="donor-item-left">
                                <div class="donor-avatar-small">${d.bloodType}</div>
                                <div>
                                    <div class="donor-name-sm">${d.name}</div>
                                    <div class="donor-location">Comuna: ${d.location}</div>
                                </div>
                            </div>
                            <button class="btn btn-primary contact-donor-btn" data-id="${d.id}" style="padding: 6px 12px; font-size: 0.75rem;">
                                Solicitar Donación
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        let banksHtml = '';
        if (matchingBanks.length > 0) {
            banksHtml = `
                <h4 style="font-size: 0.85rem; text-transform: uppercase; color: var(--color-info); margin-bottom: 10px; font-weight: 700; letter-spacing: 0.5px;">
                    Bancos de Sangre con Stock Compatible (${matchingBanks.length})
                </h4>
                <div class="donors-results">
                    ${matchingBanks.map(b => {
                        const stockDetails = Object.entries(b.availableStocks)
                            .map(([type, qty]) => `<strong style="color: var(--color-primary);">${type}:</strong> ${qty} U`)
                            .join(', ');

                        return `
                            <div class="donor-item" style="border-color: rgba(6, 182, 212, 0.2); background: rgba(6, 182, 212, 0.01);">
                                <div class="donor-item-left">
                                    <div class="donor-avatar-small" style="background: var(--color-info);">B</div>
                                    <div>
                                        <div class="donor-name-sm">${b.name}</div>
                                        <div style="font-size: 0.75rem; color: var(--color-text-secondary); margin: 3px 0;">
                                            Stock Compatible: ${stockDetails}
                                        </div>
                                        <div class="donor-location">${b.location}</div>
                                    </div>
                                </div>
                                <button class="btn btn-secondary request-bank-btn" data-bank-id="${b.id}" style="padding: 6px 12px; font-size: 0.75rem; border-color: var(--color-info); color: var(--color-info);">
                                    Solicitar Suministro
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }

        resultsArea.innerHTML = `
            <div style="animation: fadeIn 0.4s ease-out;">
                <div class="hero-tag" style="margin-bottom: 20px; background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.2); color: var(--color-success);">
                    <span>Escaneo completado con éxito</span>
                </div>
                ${donorsHtml}
                ${banksHtml}
            </div>
        `;

        // Eventos para solicitar donación a un donante individual
        resultsArea.querySelectorAll('.contact-donor-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const donorId = btn.getAttribute('data-id');
                const donor = matchingDonors.find(d => d.id === donorId);
                triggerDirectRequest(donor, null, bloodType, container);
            });
        });

        // Eventos para solicitar sangre a un banco
        resultsArea.querySelectorAll('.request-bank-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const bankId = btn.getAttribute('data-bank-id');
                const bank = matchingBanks.find(b => b.id === bankId);
                triggerDirectRequest(null, bank, bloodType, container);
            });
        });

        showToast('Escaneo completo de la red.', 'success');
    }, 2000);
}

function triggerDirectRequest(donor, bank, bloodType, container) {
    const isDonor = !!donor;
    const targetName = isDonor ? donor.name : bank.name;
    
    const body = `
        <div style="text-align: center; padding: 10px 0;">
            <p style="font-size: 1rem; margin-bottom: 15px;">
                ¿Deseas enviar una solicitud directa de suministro a <strong>${targetName}</strong>?
            </p>
            <div class="form-group" style="text-align: left;">
                <label class="form-label" for="dir-req-hospital">Centro de Salud / Hospital de Destino</label>
                <input type="text" id="dir-req-hospital" class="form-control" placeholder="Hospital del Salvador, Santiago" required>
            </div>
            <div class="form-group" style="text-align: left;">
                <label class="form-label" for="dir-req-units">Unidades de Sangre ${bloodType} Requeridas</label>
                <input type="number" id="dir-req-units" class="form-control" min="1" max="10" value="2" required>
            </div>
            <p style="color: var(--color-text-secondary); font-size: 0.75rem; margin-top: 10px;">
                Se generará una solicitud formal vinculada en el sistema. El ${isDonor ? 'donante' : 'banco'} recibirá una notificación instantánea en su panel para confirmar el despacho.
            </p>
        </div>
    `;

    const footer = `
        <button class="btn btn-secondary" id="dir-req-cancel">Cancelar</button>
        <button class="btn btn-primary" id="dir-req-confirm">Enviar Solicitud</button>
    `;

    openModal(isDonor ? 'Solicitar Donación Voluntaria' : 'Solicitar Despacho de Sangre', body, footer);

    document.getElementById('dir-req-cancel').addEventListener('click', closeModal);
    document.getElementById('dir-req-confirm').addEventListener('click', () => {
        const hospital = document.getElementById('dir-req-hospital').value.trim();
        const units = parseInt(document.getElementById('dir-req-units').value);
        
        if (!hospital) {
            showToast('Por favor, ingresa el centro de salud de destino.', 'warning');
            return;
        }

        const currentUser = JSON.parse(sessionStorage.getItem('current_user'));
        const newReq = {
            recipientId: currentUser.id,
            recipientName: currentUser.name,
            recipientPhone: currentUser.phone,
            bloodType,
            unitsRequired: units,
            location: hospital,
            urgency: 'critical',
            status: 'pending',
            assignedDonorId: isDonor ? donor.id : null,
            assignedBankId: !isDonor ? bank.id : null
        };

        Store.createRequest(newReq);
        closeModal();
        
        showToast(`Solicitud enviada a ${targetName}.`, 'success');
        loadMyRequests(currentUser.id, container);
    });
}
