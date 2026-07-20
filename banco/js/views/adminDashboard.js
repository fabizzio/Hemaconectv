/* ==========================================================================
   HEMACONNECT - PANEL DE SOPORTE DEL CREADOR (ADMINISTRADOR)
   ========================================================================== */

import { Store } from '../store.js';
import { showToast, openModal, closeModal } from '../components.js';

let simInterval = null;

export function renderAdminDashboard(container) {
    const user = JSON.parse(sessionStorage.getItem('current_user'));
    if (!user || user.role !== 'admin') {
        window.location.hash = '#login';
        return;
    }

    container.innerHTML = `
        <div class="dashboard-container">
            <!-- Sidebar -->
            <aside class="sidebar">
                <div>
                    <div class="sidebar-user">
                        <div class="user-avatar" style="background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-size: 0.9rem;">A</div>
                        <div class="user-info">
                            <div class="user-name">${user.name}</div>
                            <div class="user-role">Creador / Soporte</div>
                        </div>
                    </div>
                    <nav class="sidebar-menu">
                        <a href="#dashboard-admin" class="sidebar-item active">
                            Panel de Control
                        </a>
                        <a href="#database-support" class="sidebar-item" id="sidebar-db-btn">
                            Soporte de Usuarios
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
                <!-- Header -->
                <div class="panel-header" style="margin-bottom: 30px;">
                    <div>
                        <h1 style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800;">Panel del Desarrollador</h1>
                        <p style="color: var(--color-text-secondary);">Consola central para dar soporte y simular tráfico en tiempo real.</p>
                    </div>
                    <span class="hero-tag" style="margin: 0; background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); color: var(--color-primary); font-weight: 700;">
                        Modo Root Administrador
                    </span>
                </div>

                <!-- Tarjetas de Estadísticas Globales -->
                <div class="admin-stats" id="admin-stats-grid">
                    <!-- Dinámico -->
                </div>

                <div class="grid-2col" style="grid-template-columns: 1fr 1fr; margin-bottom: 30px;">
                    <!-- Consola de Logs en Tiempo Real -->
                    <div>
                        <div class="panel-header">
                            <h2>Consola del Servidor (Logs del Sistema)</h2>
                            <button class="btn btn-secondary" id="btn-clear-logs" style="padding: 4px 10px; font-size: 0.75rem;">
                                Limpiar Consola
                            </button>
                        </div>
                        
                        <div class="console-panel">
                            <div class="console-header">
                                <span>hema-stream-live v1.0.0</span>
                                <span style="color: var(--color-success);" id="console-status-text">● Escuchando eventos...</span>
                            </div>
                            <div class="console-body" id="console-logs-body">
                                <!-- Logs de sistema dinámicos -->
                            </div>
                        </div>
                    </div>

                    <!-- Controles de Simulación y Soporte -->
                    <div>
                        <div class="panel-header">
                            <h2>Entorno de Prueba de Red y Eventos</h2>
                        </div>
                        <div class="card-glass" style="display: flex; flex-direction: column; gap: 15px; margin-bottom: 30px;">
                            <p style="color: var(--color-text-secondary); font-size: 0.85rem;">
                                Activa el motor de actualizaciones automatizadas para emular el tráfico de red, los intercambios de stock interbancarios y evaluar la reactividad de la plataforma.
                            </p>
                            
                            <div style="display: flex; gap: 12px;">
                                <button class="btn btn-primary" id="btn-toggle-sim" style="flex-grow: 1;">
                                    Iniciar Actualización Automática
                                </button>
                                <button class="btn btn-secondary" id="btn-force-tick" style="padding: 10px 15px;">
                                    Forzar Evento
                                </button>
                            </div>
                            
                            <div style="display: flex; gap: 12px; border-top: 1px solid var(--color-border); padding-top: 15px; margin-top: 5px;">
                                <button class="btn btn-secondary" id="btn-mock-donor" style="flex-grow: 1; font-size: 0.85rem;">
                                    Registrar Donante en Línea
                                </button>
                                <button class="btn btn-danger" id="btn-reset-db" style="font-size: 0.85rem;">
                                    Restablecer Datos de Red
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tabla de Gestión de Usuarios y Soporte -->
                <div class="panel-header" id="user-support-section">
                    <h2>Soporte y Gestión de Usuarios Registrados</h2>
                </div>
                <div class="card-glass" style="padding: 15px;">
                    <div class="user-table-wrapper">
                        <table class="user-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Email</th>
                                    <th>Rol</th>
                                    <th>Detalles / Sangre</th>
                                    <th style="text-align: right;">Acción de Soporte</th>
                                </tr>
                            </thead>
                            <tbody id="admin-users-table-body">
                                <!-- Dinámico -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;

    // Adjuntar Eventos
    container.querySelector('#logout-btn').addEventListener('click', () => {
        // Apagar simulación si está prendida
        stopSimulation(container);
        sessionStorage.removeItem('current_user');
        showToast('Sesión de administrador cerrada.', 'info');
        window.location.hash = '#login';
    });

    container.querySelector('#btn-clear-logs').addEventListener('click', () => {
        Store.clearLogs();
        loadSystemLogs(container);
    });

    container.querySelector('#btn-toggle-sim').addEventListener('click', () => {
        toggleSimulation(container);
    });

    container.querySelector('#btn-force-tick').addEventListener('click', () => {
        Store.tickSimulation();
        showToast('Tick de simulación forzado.', 'success');
        refreshAdminUI(container);
    });

    container.querySelector('#btn-mock-donor').addEventListener('click', () => {
        createMockDonor();
        refreshAdminUI(container);
    });

    container.querySelector('#btn-reset-db').addEventListener('click', () => {
        if (confirm('¿Estás seguro de restablecer toda la base de datos a sus valores iniciales? Se perderán las pruebas creadas.')) {
            // Apagar simulación si está prendida
            stopSimulation(container);
            Store.resetDatabase();
            showToast('Base de datos restablecida.', 'success');
            refreshAdminUI(container);
        }
    });

    // Escuchador de logs en tiempo real
    window.addEventListener('hema-log', handleIncomingLog);

    // Inicializar UI
    refreshAdminUI(container);

    // Sidebar Support Scroll Link
    container.querySelector('#sidebar-db-btn').addEventListener('click', (e) => {
        e.preventDefault();
        container.querySelector('#user-support-section').scrollIntoView({ behavior: 'smooth' });
    });
}

function handleIncomingLog(e) {
    const logsBody = document.getElementById('console-logs-body');
    if (!logsBody) return;

    const log = e.detail;
    const logLine = createLogLineHTML(log);
    logsBody.insertAdjacentHTML('afterbegin', logLine);
}

function refreshAdminUI(container) {
    renderGlobalStats(container);
    loadSystemLogs(container);
    loadUsersTable(container);
}

function renderGlobalStats(container) {
    const statsGrid = container.querySelector('#admin-stats-grid');
    const users = Store.getUsers();
    const requests = Store.getRequests();
    const transfers = Store.getTransfers();

    const totalDonors = users.filter(u => u.role === 'donor').length;
    const activeDonors = users.filter(u => u.role === 'donor' && u.available).length;
    const totalRequests = requests.length;
    const pendingRequests = requests.filter(r => r.status === 'pending').length;
    const completedTransfers = transfers.filter(t => t.status === 'completed').length;
    const totalBanks = users.filter(u => u.role === 'bank').length;

    // Calcular volumen total acumulado en los bancos de sangre
    let totalLiters = 0;
    users.forEach(u => {
        if (u.role === 'bank') {
            totalLiters += Object.values(u.stocks).reduce((a, b) => a + b, 0);
        }
    });

    statsGrid.innerHTML = `
        <div class="stat-card card-glass" style="padding: 15px;">
            <div class="stat-number" style="font-size: 1.75rem;">${totalDonors} <span style="font-size: 0.9rem; color: var(--color-success); font-weight: 500;">(${activeDonors} Disp)</span></div>
            <div class="stat-label">Total Donantes</div>
        </div>
        <div class="stat-card card-glass" style="padding: 15px;">
            <div class="stat-number" style="font-size: 1.75rem; color: var(--color-warning);">${pendingRequests} Sol. / ${completedTransfers} Traslados</div>
            <div class="stat-label">Urgencias / Traslados</div>
        </div>
        <div class="stat-card card-glass" style="padding: 15px;">
            <div class="stat-number" style="font-size: 1.75rem; color: var(--color-info);">${totalBanks} Bancos</div>
            <div class="stat-label">Alianzas en Red</div>
        </div>
        <div class="stat-card card-glass" style="padding: 15px;">
            <div class="stat-number" style="font-size: 1.75rem; color: var(--color-primary);">${totalLiters} Unidades</div>
            <div class="stat-label">Stock Global Compartido</div>
        </div>
    `;
}

function createLogLineHTML(log) {
    const timeStr = new Date(log.time).toLocaleTimeString();
    return `
        <div class="console-line">
            <span class="console-time">[${timeStr}]</span>
            <span class="console-tag ${log.type}">${log.tag}</span>
            <span class="console-message">${log.message}</span>
        </div>
    `;
}

function loadSystemLogs(container) {
    const logsBody = container.querySelector('#console-logs-body');
    const logs = Store.getLogs();
    
    logsBody.innerHTML = logs.map(log => createLogLineHTML(log)).join('');
}

function loadUsersTable(container) {
    const tableBody = container.querySelector('#admin-users-table-body');
    const users = Store.getUsers();

    tableBody.innerHTML = users.map(u => {
        let details = '-';
        if (u.role === 'donor') {
            details = `<span class="blood-badge" style="width: 32px; height: 32px; font-size: 0.8rem; display: inline-flex; margin-right: 5px;">${u.bloodType}</span> ${u.available ? '🟢 Disponible' : '🔴 Ocupado'}`;
        } else if (u.role === 'bank') {
            details = `📍 Stock: <strong>${Object.values(u.stocks).reduce((a,b)=>a+b, 0)} U</strong>`;
        }

        let roleBadgeColor = 'var(--color-text-secondary)';
        if (u.role === 'donor') roleBadgeColor = 'var(--color-success)';
        if (u.role === 'recipient') roleBadgeColor = 'var(--color-secondary)';
        if (u.role === 'bank') roleBadgeColor = 'var(--color-info)';
        if (u.role === 'admin') roleBadgeColor = 'var(--color-primary)';

        const roleText = u.role.toUpperCase();

        return `
            <tr>
                <td style="font-size: 0.75rem; color: var(--color-text-muted); font-family: monospace;">${u.id.substring(0, 8)}...</td>
                <td style="font-weight: 600;">${u.name}</td>
                <td>${u.email}</td>
                <td><span style="color: ${roleBadgeColor}; font-weight: 700; font-size: 0.75rem;">${roleText}</span></td>
                <td>${details}</td>
                <td style="text-align: right;">
                    ${u.role !== 'admin' ? `
                        <button class="btn btn-secondary admin-edit-btn" data-id="${u.id}" style="padding: 4px 10px; font-size: 0.75rem;">🛠️ Soporte</button>
                        <button class="btn btn-danger admin-delete-btn" data-id="${u.id}" style="padding: 4px 10px; font-size: 0.75rem; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); color: var(--color-primary);">✕</button>
                    ` : '<span style="color: var(--color-text-muted); font-size: 0.75rem;">Protegido</span>'}
                </td>
            </tr>
        `;
    }).join('');

    // Eventos editar
    tableBody.querySelectorAll('.admin-edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.getAttribute('data-id');
            openSupportModal(userId, container);
        });
    });

    // Eventos eliminar
    tableBody.querySelectorAll('.admin-delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.getAttribute('data-id');
            const targetUser = users.find(u => u.id === userId);
            if (confirm(`¿Estás seguro de eliminar de forma permanente al usuario "${targetUser.name}"?`)) {
                const updatedUsers = users.filter(u => u.id !== userId);
                Store.saveUsers(updatedUsers);
                Store.addLog('error', 'SISTEMA', `SOPORTE: Usuario eliminado de la base de datos: ${targetUser.name} (${targetUser.role})`);
                showToast('Usuario eliminado del sistema.', 'info');
                refreshAdminUI(container);
            }
        });
    });
}

function openSupportModal(userId, mainContainer) {
    const user = Store.getUser(userId);
    if (!user) return;

    let roleSpecificHtml = '';
    if (user.role === 'donor') {
        roleSpecificHtml = `
            <div class="form-row" style="margin-top: 15px;">
                <div class="form-group">
                    <label class="form-label" for="edit-blood">Tipo Sangre</label>
                    <select id="edit-blood" class="form-control">
                        ${['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(t => `
                            <option value="${t}" ${user.bloodType === t ? 'selected' : ''}>${t}</option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label" for="edit-available">Disponibilidad</label>
                    <select id="edit-available" class="form-control">
                        <option value="true" ${user.available ? 'selected' : ''}>Disponible (🟢)</option>
                        <option value="false" ${!user.available ? 'selected' : ''}>Ocupado / No apto (🔴)</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label" for="edit-donations">Total Donaciones Realizadas</label>
                <input type="number" id="edit-donations" class="form-control" value="${user.totalDonations || 0}" min="0">
            </div>
        `;
    } else if (user.role === 'bank') {
        roleSpecificHtml = `
            <div class="form-group" style="margin-top: 15px;">
                <label class="form-label" for="edit-bank-location">Dirección del Establecimiento</label>
                <input type="text" id="edit-bank-location" class="form-control" value="${user.location}">
            </div>
        `;
    }

    const body = `
        <div style="font-size: 0.9rem;">
            <p style="color: var(--color-text-secondary); margin-bottom: 15px;">
                Estás editando la información del usuario en modo Soporte Técnico del Creador.
            </p>
            <div class="form-group">
                <label class="form-label" for="edit-name">Nombre / Razón Social</label>
                <input type="text" id="edit-name" class="form-control" value="${user.name}">
            </div>
            <div class="form-group">
                <label class="form-label" for="edit-phone">Contacto</label>
                <input type="text" id="edit-phone" class="form-control" value="${user.phone}">
            </div>
            ${roleSpecificHtml}
        </div>
    `;

    const footer = `
        <button class="btn btn-secondary" id="edit-cancel">Cancelar</button>
        <button class="btn btn-primary" id="edit-save">Guardar Cambios</button>
    `;

    openModal(`Soporte de Usuario: ${user.name}`, body, footer);

    document.getElementById('edit-cancel').addEventListener('click', closeModal);
    document.getElementById('edit-save').addEventListener('click', () => {
        const updatedFields = {
            name: document.getElementById('edit-name').value.trim(),
            phone: document.getElementById('edit-phone').value.trim()
        };

        if (user.role === 'donor') {
            updatedFields.bloodType = document.getElementById('edit-blood').value;
            updatedFields.available = document.getElementById('edit-available').value === 'true';
            updatedFields.totalDonations = parseInt(document.getElementById('edit-donations').value);
        } else if (user.role === 'bank') {
            updatedFields.location = document.getElementById('edit-bank-location').value.trim();
        }

        Store.updateUser(user.id, updatedFields);
        Store.addLog('warn', 'SISTEMA', `SOPORTE: Administrador modificó ficha de ${user.name} (${user.role})`);
        
        closeModal();
        showToast('Ficha de usuario guardada con éxito.', 'success');
        refreshAdminUI(mainContainer);
    });
}

function toggleSimulation(container) {
    const btn = container.querySelector('#btn-toggle-sim');
    const statusText = container.querySelector('#console-status-text');

    if (simInterval) {
        // Apagar
        stopSimulation(container);
    } else {
        // Encender
        simInterval = setInterval(() => {
            Store.tickSimulation();
            // Actualizar la vista si estamos aquí
            if (window.location.hash === '#dashboard-admin') {
                renderGlobalStats(container);
                loadUsersTable(container);
            }
        }, 4000);
        btn.textContent = '🛑 Detener Actualización Automática';
        btn.className = 'btn btn-danger';
        statusText.textContent = '● Canal de Eventos Activo (Actualizando red cada 4s)';
        statusText.style.color = 'var(--color-primary)';
        Store.addLog('info', 'SISTEMA', 'Actualizaciones de red automáticas iniciadas.');
        showToast('Canal de eventos en línea.', 'success');
    }
}

function stopSimulation(container) {
    if (simInterval) {
        clearInterval(simInterval);
        simInterval = null;
        
        const btn = container.querySelector('#btn-toggle-sim');
        const statusText = container.querySelector('#console-status-text');
        
        if (btn) {
            btn.textContent = '🚀 Iniciar Actualización Automática';
            btn.className = 'btn btn-primary';
        }
        if (statusText) {
            statusText.textContent = '● Escuchando eventos...';
            statusText.style.color = 'var(--color-success)';
        }
        
        Store.addLog('info', 'SISTEMA', 'Actualizaciones de red automáticas detenidas.');
        showToast('Canal de eventos en pausa.', 'info');
    }
}

function createMockDonor() {
    const names = ['Mateo Riquelme', 'Valentina Jara', 'Ignacio Soto', 'Camila Vargas', 'Diego Rojas'];
    const locations = ['Maipú', 'La Florida', 'Ñuñoa', 'Recoleta', 'Macul'];
    const bloodTypes = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

    const mockDonor = {
        name: names[Math.floor(Math.random() * names.length)],
        email: `voluntario_${Date.now()}@hema.cl`,
        phone: `+56 9 ${Math.floor(10000000 + Math.random() * 90000000)}`,
        role: 'donor',
        bloodType: bloodTypes[Math.floor(Math.random() * bloodTypes.length)],
        available: Math.random() > 0.1,
        location: locations[Math.floor(Math.random() * locations.length)],
        totalDonations: Math.floor(Math.random() * 5),
        history: []
    };

    Store.registerUser(mockDonor);
    showToast(`Donante voluntario registrado en red: ${mockDonor.name} (${mockDonor.bloodType})`, 'success');
}
