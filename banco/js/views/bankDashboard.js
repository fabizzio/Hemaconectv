/* ==========================================================================
   HEMACONNECT - DASHBOARD DE BANCOS DE SANGRE Y ALIANZAS INTERBANCARIAS
   ========================================================================== */

import { Store } from '../store.js';
import { showToast, createStockChart, openModal, closeModal } from '../components.js';

let activeTab = 'inventory'; // 'inventory' o 'alliances'

export function renderBankDashboard(container) {
    const user = JSON.parse(sessionStorage.getItem('current_user'));
    if (!user || user.role !== 'bank') {
        window.location.hash = '#login';
        return;
    }

    let bank = Store.getUser(user.id);

    container.innerHTML = `
        <div class="dashboard-container">
            <!-- Sidebar -->
            <aside class="sidebar">
                <div>
                    <div class="sidebar-user">
                        <div class="user-avatar" style="background: var(--color-primary);">B</div>
                        <div class="user-info">
                            <div class="user-name">${bank.name}</div>
                            <div class="user-role">Banco de Sangre</div>
                        </div>
                    </div>
                    <nav class="sidebar-menu">
                        <a href="#" class="sidebar-item active" id="tab-inventory-btn">
                            Mi Inventario
                        </a>
                        <a href="#" class="sidebar-item" id="tab-alliances-btn">
                            Red de Alianzas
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
            <main class="main-content" id="bank-main-content">
                <!-- Se inyectará el contenido según la pestaña activa -->
            </main>
        </div>
    `;

    // Logout
    container.querySelector('#logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('current_user');
        showToast('Sesión cerrada correctamente.', 'info');
        window.location.hash = '#login';
    });

    // Control de Navegación de Pestañas
    const tabInventoryBtn = container.querySelector('#tab-inventory-btn');
    const tabAlliancesBtn = container.querySelector('#tab-alliances-btn');

    tabInventoryBtn.addEventListener('click', (e) => {
        e.preventDefault();
        activeTab = 'inventory';
        tabInventoryBtn.classList.add('active');
        tabAlliancesBtn.classList.remove('active');
        renderActiveTab(bank, container);
    });

    tabAlliancesBtn.addEventListener('click', (e) => {
        e.preventDefault();
        activeTab = 'alliances';
        tabInventoryBtn.classList.remove('active');
        tabAlliancesBtn.classList.add('active');
        renderActiveTab(bank, container);
    });

    // Suscribirse a actualizaciones globales
    window.addEventListener('hema-stock-update', () => {
        if (window.location.hash === '#dashboard-bank') {
            const freshBank = Store.getUser(user.id);
            if (freshBank) {
                bank = freshBank;
                renderActiveTab(bank, container);
            }
        }
    });

    // Renderizar Pestaña Inicial
    renderActiveTab(bank, container);
}

function renderActiveTab(bank, container) {
    const mainContent = container.querySelector('#bank-main-content');
    if (activeTab === 'inventory') {
        renderInventoryTab(bank, mainContent, container);
    } else {
        renderAlliancesTab(bank, mainContent, container);
    }
}

// --- PESTAÑA 1: MI INVENTARIO ---
function renderInventoryTab(bank, target, parentContainer) {
    target.innerHTML = `
        <!-- Info Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;" class="grid-2col">
            <div>
                <h1 style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800;">Inventario de Sangre</h1>
                <p style="color: var(--color-text-secondary);">Ubicación: <strong>${bank.location}</strong></p>
            </div>
            <div class="hero-tag" style="margin: 0; background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.2); color: var(--color-success); font-weight: 700;">
                <span class="hero-pulse" style="background: var(--color-success);"></span>
                <span>Sincronizado en Tiempo Real</span>
            </div>
        </div>

        <div class="grid-2col">
            <!-- Existencias y Gráfica SVG -->
            <div>
                <div class="panel-header">
                    <h2>Existencias por Tipo de Sangre</h2>
                </div>
                <div class="stock-grid" id="bank-stock-cards">
                    <!-- Dinámico -->
                </div>

                <div class="panel-header" style="margin-top: 30px;">
                    <h2>Visualización Analítica del Inventario</h2>
                </div>
                <div class="card-glass" style="padding: 20px;">
                    <div class="chart-container" id="bank-chart-container">
                        <!-- Dinámico -->
                    </div>
                </div>
            </div>

            <!-- Formularios y Solicitudes Clínicas -->
            <div>
                <div class="panel-header">
                    <h2>Actualización Rápida de Unidades</h2>
                </div>
                <div class="card-glass" style="margin-bottom: 30px;">
                    <form id="update-stock-form" style="display: grid; grid-template-columns: 1fr 1fr auto; gap: 15px; align-items: flex-end;">
                        <div>
                            <label class="form-label" for="stock-blood-type">Tipo de Sangre</label>
                            <select id="stock-blood-type" class="form-control">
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
                        <div>
                            <label class="form-label" for="stock-qty-value">Cantidad Final</label>
                            <input type="number" id="stock-qty-value" class="form-control" min="0" max="100" value="10" required>
                        </div>
                        <button type="submit" class="btn btn-primary" style="padding: 12px 20px;">
                            Guardar
                        </button>
                    </form>
                </div>

                <div class="panel-header">
                    <h2>Solicitudes Clínicas Urgentes</h2>
                </div>
                <div class="request-list" id="bank-orders-list" style="margin-bottom: 30px;">
                    <!-- Dinámico -->
                </div>

                <div class="panel-header">
                    <h2>Historial de Movimientos Recientes</h2>
                </div>
                <div class="card-glass" style="max-height: 250px; overflow-y: auto; padding: 15px;">
                    <div id="bank-moves-list" style="display: flex; flex-direction: column; gap: 10px;">
                        <!-- Dinámico -->
                    </div>
                </div>
            </div>
        </div>
    `;

    // Recargar sub-componentes
    refreshInventoryUI(bank, target);

    // Formulario de stock manual
    const form = target.querySelector('#update-stock-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = form.querySelector('#stock-blood-type').value;
        const qty = parseInt(form.querySelector('#stock-qty-value').value);

        const currentStocks = { ...bank.stocks };
        const diff = qty - (currentStocks[type] || 0);

        if (diff === 0) {
            showToast('El stock no ha variado.', 'info');
            return;
        }

        currentStocks[type] = qty;
        
        const updatedLogs = [...bank.logs];
        updatedLogs.unshift({
            date: new Date().toISOString(),
            type: type,
            units: diff,
            action: diff > 0 ? 'Ajuste Manual (+)' : 'Ajuste Manual (-)'
        });

        Store.updateUser(bank.id, {
            stocks: currentStocks,
            logs: updatedLogs
        });

        const actionText = diff > 0 ? 'aumentó' : 'disminuyó';
        Store.addLog(
            diff > 0 ? 'success' : 'warn',
            'STOCK',
            `El ${bank.name} actualizó stock de ${type} a ${qty} unidades.`
        );

        const freshBank = Store.getUser(bank.id);
        showToast(`Stock de ${type} guardado con éxito.`, 'success');
        refreshInventoryUI(freshBank, target);
    });
}

function refreshInventoryUI(bank, container) {
    // 1. Tarjetas de Stock
    const cardsBox = container.querySelector('#bank-stock-cards');
    const types = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
    
    cardsBox.innerHTML = types.map(t => {
        const qty = bank.stocks[t] || 0;
        let status = 'good';
        if (qty <= 3) status = 'critical';
        else if (qty <= 9) status = 'medium';

        let width = Math.min(100, (qty / 40) * 100);

        return `
            <div class="stock-card" data-type="${t}">
                <div class="stock-card-type">${t}</div>
                <div class="stock-card-value">${qty} <span style="font-size:0.75rem; font-weight:normal;">U</span></div>
                <div class="stock-indicator">
                    <div class="stock-indicator-bar ${status}" style="width: ${width}%;"></div>
                </div>
            </div>
        `;
    }).join('');

    cardsBox.querySelectorAll('.stock-card').forEach(c => {
        c.addEventListener('click', () => {
            const type = c.getAttribute('data-type');
            const qty = bank.stocks[type] || 0;
            container.querySelector('#stock-blood-type').value = type;
            container.querySelector('#stock-qty-value').value = qty;
            container.querySelector('#stock-qty-value').focus();
            
            cardsBox.querySelectorAll('.stock-card').forEach(card => card.classList.remove('selected'));
            c.classList.add('selected');
        });
    });

    // 2. Gráfica SVG
    container.querySelector('#bank-chart-container').innerHTML = createStockChart(bank.stocks);

    // 3. Solicitudes clínicas
    const ordersBox = container.querySelector('#bank-orders-list');
    const requests = Store.getRequests();
    const valid = requests.filter(r => {
        const isPending = r.status === 'pending';
        const canSupply = (bank.stocks[r.bloodType] || 0) >= r.unitsRequired;
        return (isPending && canSupply) || (r.status === 'dispatched' && r.assignedBankId === bank.id);
    });

    if (valid.length === 0) {
        ordersBox.innerHTML = `<div class="card-glass" style="text-align: center; color: var(--color-text-muted); padding: 25px;">No hay solicitudes que requieran stock compatible.</div>`;
    } else {
        ordersBox.innerHTML = valid.map(req => {
            const isDispatched = req.status === 'dispatched';
            return `
                <div class="request-card" style="border-color: ${isDispatched ? 'var(--color-info)' : 'var(--color-border)'}">
                    <div class="request-info">
                        <div class="blood-badge">${req.bloodType}</div>
                        <div class="request-meta">
                            <h4>📍 Destino: ${req.location}</h4>
                            <p>Solicita: ${req.recipientName} | Unidades: ${req.unitsRequired}</p>
                        </div>
                    </div>
                    <div>
                        ${isDispatched ? `
                            <span style="color: var(--color-info); font-size: 0.8rem; font-weight:600;">🚚 Despachado</span>
                        ` : `
                            <button class="btn btn-primary dispatch-btn" data-id="${req.id}" style="padding: 6px 12px; font-size: 0.75rem;">
                                Despachar
                            </button>
                        `}
                    </div>
                </div>
            `;
        }).join('');

        ordersBox.querySelectorAll('.dispatch-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const reqId = btn.getAttribute('data-id');
                const req = requests.find(r => r.id === reqId);
                confirmDispatch(bank, req, container);
            });
        });
    }

    // 4. Movimientos
    const movesBox = container.querySelector('#bank-moves-list');
    if (!bank.logs || bank.logs.length === 0) {
        movesBox.innerHTML = `<p style="color: var(--color-text-muted); font-size: 0.8rem; text-align: center; padding: 15px 0;">No hay movimientos.</p>`;
    } else {
        movesBox.innerHTML = bank.logs.slice(0, 10).map(l => {
            const pos = l.units > 0;
            const sign = pos ? '+' : '';
            const color = pos ? 'var(--color-success)' : 'var(--color-primary)';
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--color-border); padding: 8px 0; font-size: 0.8rem;">
                    <div>
                        <span style="font-weight:600; display:block;">${l.action}</span>
                        <span style="color: var(--color-text-muted); font-size: 0.75rem;">${new Date(l.date).toLocaleString()}</span>
                    </div>
                    <span style="font-weight:700; color:${color};">${l.type} (${sign}${l.units} U)</span>
                </div>
            `;
        }).join('');
    }
}

// --- PESTAÑA 2: RED DE ALIANZAS INTERBANCARIAS ---
function renderAlliancesTab(bank, target, parentContainer) {
    target.innerHTML = `
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;" class="grid-2col">
            <div>
                <h1 style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800;">Red de Alianzas Interbancarias</h1>
                <p style="color: var(--color-text-secondary);">Portal cerrado seguro de apoyo mutuo y traslado de existencias en tiempo real.</p>
            </div>
            <span class="hero-tag" style="margin: 0; background: rgba(99, 102, 241, 0.1); border-color: rgba(99, 102, 241, 0.2); color: var(--color-secondary); font-weight: 700;">
                Red de Alianzas Activa
            </span>
        </div>

        <div class="grid-2col" style="grid-template-columns: 1.2fr 1fr; gap: 30px;">
            <!-- Otras instituciones -->
            <div>
                <div class="panel-header">
                    <h2>Establecimientos Conectados en la Red</h2>
                </div>
                <div id="alliance-banks-list" style="display: flex; flex-direction: column; gap: 15px;">
                    <!-- Dinámico -->
                </div>
            </div>

            <!-- Bandeja de Transferencias -->
            <div>
                <!-- Formulario de solicitud rápida -->
                <div class="panel-header">
                    <h2>Solicitar Traslado de Inventario</h2>
                </div>
                <div class="card-glass" style="margin-bottom: 25px;">
                    <form id="transfer-request-form" style="display: flex; flex-direction: column; gap: 15px;">
                        <div>
                            <label class="form-label" for="transfer-to-bank">Banco de Sangre Proveedor</label>
                            <select id="transfer-to-bank" class="form-control" required>
                                <!-- Dinámico -->
                            </select>
                        </div>
                        <div class="form-row">
                            <div>
                                <label class="form-label" for="transfer-blood-type">Tipo de Sangre</label>
                                <select id="transfer-blood-type" class="form-control">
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
                            <div>
                                <label class="form-label" for="transfer-units">Unidades Solicitadas</label>
                                <input type="number" id="transfer-units" class="form-control" min="1" max="10" value="2" required>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary">
                            Enviar Solicitud de Traslado
                        </button>
                    </form>
                </div>

                <!-- Bandeja de entrada / salida -->
                <div class="panel-header">
                    <h2>Traslados Recibidos (Pendientes de Envío)</h2>
                </div>
                <div class="request-list" id="incoming-transfers-list" style="margin-bottom: 25px;">
                    <!-- Dinámico -->
                </div>

                <div class="panel-header">
                    <h2>Traslados Solicitados (Historial de Salida)</h2>
                </div>
                <div class="request-list" id="outgoing-transfers-list">
                    <!-- Dinámico -->
                </div>
            </div>
        </div>
    `;

    // Cargar listas
    refreshAlliancesUI(bank, target);

    // Formulario de traslados
    const transForm = target.querySelector('#transfer-request-form');
    transForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const toBankId = transForm.querySelector('#transfer-to-bank').value;
        const bloodType = transForm.querySelector('#transfer-blood-type').value;
        const units = parseInt(transForm.querySelector('#transfer-units').value);

        if (!toBankId) {
            showToast('Selecciona un banco proveedor.', 'warning');
            return;
        }

        try {
            Store.requestInterBankTransfer(bank.id, toBankId, bloodType, units);
            showToast('Traslado solicitado con éxito en la red.', 'success');
            transForm.reset();
            refreshAlliancesUI(bank, target);
        } catch (error) {
            showToast(error.message, 'warning');
        }
    });
}

function refreshAlliancesUI(bank, container) {
    const users = Store.getUsers();
    const transfers = Store.getTransfers();

    // 1. Cargar lista de otros bancos
    const otherBanks = users.filter(u => u.role === 'bank' && u.id !== bank.id);
    const banksListBox = container.querySelector('#alliance-banks-list');

    if (otherBanks.length === 0) {
        banksListBox.innerHTML = `<div class="card-glass" style="text-align: center; color: var(--color-text-muted); padding: 30px;">No hay otros bancos registrados en la red.</div>`;
    } else {
        banksListBox.innerHTML = otherBanks.map(b => {
            const stockSummary = Object.entries(b.stocks)
                .map(([type, qty]) => {
                    let color = 'var(--color-text-secondary)';
                    if (qty <= 3) color = 'var(--color-primary)';
                    return `<span style="display:inline-block; margin-right:8px; font-size:0.75rem; color:${color}; font-weight:700;">${type}: ${qty}</span>`;
                }).join(' ');

            return `
                <div class="card-glass" style="padding: 18px; border-color: rgba(99,102,241,0.1); background: rgba(95,95,95,0.01);">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
                        <div>
                            <h3 style="font-size:1.05rem; font-family:var(--font-heading); font-weight:700;">${b.name}</h3>
                            <p style="font-size:0.75rem; color:var(--color-text-muted);">Dirección: ${b.location}</p>
                        </div>
                        <span class="tag-urgency low" style="font-size:0.65rem;">ONLINE</span>
                    </div>
                    <div style="border-top: 1px solid var(--color-border); padding-top: 10px; margin-top: 10px;">
                        <p style="font-size:0.75rem; color:var(--color-text-secondary); text-transform:uppercase; font-weight:600; margin-bottom:5px;">Inventario Compartido:</p>
                        <div style="display:flex; flex-wrap:wrap;">
                            ${stockSummary}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Cargar selectores del formulario de traslados
        const selectElement = container.querySelector('#transfer-to-bank');
        selectElement.innerHTML = otherBanks.map(b => `
            <option value="${b.id}">${b.name}</option>
        `).join('');
    }

    // 2. Cargar traslados recibidos (Entrada - Pendientes de Aprobación)
    // Nosotros somos el proveedor (toBankId === bank.id)
    const incomingBox = container.querySelector('#incoming-transfers-list');
    const incomingTrans = transfers.filter(t => t.toBankId === bank.id && t.status === 'pending');

    if (incomingTrans.length === 0) {
        incomingBox.innerHTML = `<div class="card-glass" style="text-align: center; color: var(--color-text-muted); padding: 15px; font-size: 0.8rem;">No hay traslados pendientes que requieran tu aprobación.</div>`;
    } else {
        incomingBox.innerHTML = incomingTrans.map(t => `
            <div class="request-card" style="border-color: var(--color-warning); background: rgba(245,158,11,0.01);">
                <div class="request-info">
                    <div class="blood-badge" style="background:rgba(245,158,11,0.15); border-color:rgba(245,158,11,0.3); color:var(--color-warning);">${t.bloodType}</div>
                    <div class="request-meta">
                        <h4 style="font-size:0.85rem;">Solicita: ${t.fromBankName}</h4>
                        <p style="font-size:0.75rem; color:var(--color-text-secondary);">Unidades solicitadas: <strong>${t.units} U</strong></p>
                    </div>
                </div>
                <div style="display:flex; gap: 8px;">
                    <button class="btn btn-primary respond-approve-btn" data-id="${t.id}" style="padding: 4px 8px; font-size: 0.7rem; background: var(--color-success); border-color: var(--color-success);">
                        Autorizar
                    </button>
                    <button class="btn btn-danger respond-reject-btn" data-id="${t.id}" style="padding: 4px 8px; font-size: 0.7rem;">
                        Rechazar
                    </button>
                </div>
            </div>
        `).join('');

        incomingBox.querySelectorAll('.respond-approve-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const transId = btn.getAttribute('data-id');
                try {
                    Store.respondToTransferRequest(transId, 'approve');
                    showToast('Traslado autorizado y despachado con éxito.', 'success');
                    refreshAlliancesUI(bank, container);
                } catch (err) {
                    showToast(err.message, 'warning');
                }
            });
        });

        incomingBox.querySelectorAll('.respond-reject-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const transId = btn.getAttribute('data-id');
                Store.respondToTransferRequest(transId, 'reject');
                showToast('Solicitud de traslado rechazada.', 'info');
                refreshAlliancesUI(bank, container);
            });
        });
    }

    // 3. Cargar traslados solicitados (Salida - Nuestro historial)
    // Nosotros somos el solicitante (fromBankId === bank.id)
    const outgoingBox = container.querySelector('#outgoing-transfers-list');
    const outgoingTrans = transfers.filter(t => t.fromBankId === bank.id);

    if (outgoingTrans.length === 0) {
        outgoingBox.innerHTML = `<div class="card-glass" style="text-align: center; color: var(--color-text-muted); padding: 15px; font-size: 0.8rem;">No has realizado solicitudes de traslado aún.</div>`;
    } else {
        outgoingBox.innerHTML = outgoingTrans.map(t => {
            let statusText = '';
            let borderColor = 'var(--color-border)';
            if (t.status === 'pending') {
                statusText = '<span style="color:var(--color-warning);">Pendiente</span>';
            } else if (t.status === 'completed') {
                statusText = '<span style="color:var(--color-success);">Aprobado y Recibido</span>';
                borderColor = 'rgba(16,185,129,0.15)';
            } else {
                statusText = '<span style="color:var(--color-text-muted);">Rechazado</span>';
            }

            return `
                <div class="request-card" style="border-color:${borderColor}; padding: 12px; font-size: 0.8rem;">
                    <div class="request-info">
                        <div class="blood-badge" style="width:34px; height:34px; font-size:0.9rem;">${t.bloodType}</div>
                        <div class="request-meta">
                            <h4 style="font-size:0.8rem;">Proveedor: ${t.toBankName}</h4>
                            <p style="font-size:0.75rem; color:var(--color-text-secondary);">Traslado de ${t.units} Unidades | Estado: ${statusText}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Confirmar despacho clínico estándar
function confirmDispatch(bank, request, mainContainer) {
    const modalBody = `
        <div style="text-align: center; padding: 10px 0;">
            <p style="margin-bottom: 15px; font-size: 1rem;">
                ¿Confirmas el despacho de <strong>${request.unitsRequired} unidades</strong> de sangre tipo <strong>${request.bloodType}</strong> hacia <strong>${request.location}</strong>?
            </p>
            <div class="card-glass" style="background: rgba(255,255,255,0.02); text-align: left; padding: 15px; font-size: 0.9rem;">
                <p><strong>Destino:</strong> ${request.location}</p>
                <p><strong>Solicitante:</strong> ${request.recipientName}</p>
                <p><strong>Stock Disponible:</strong> ${bank.stocks[request.bloodType] || 0} Unidades</p>
                <p><strong>Stock Restante:</strong> ${(bank.stocks[request.bloodType] || 0) - request.unitsRequired} Unidades</p>
            </div>
        </div>
    `;

    const modalFooter = `
        <button class="btn btn-secondary" id="disp-cancel">Cancelar</button>
        <button class="btn btn-primary" id="disp-confirm" style="background: var(--color-success); border-color: var(--color-success);">
            Confirmar Despacho
        </button>
    `;

    openModal('Confirmar Despacho Clínico', modalBody, modalFooter);

    document.getElementById('disp-cancel').addEventListener('click', closeModal);
    document.getElementById('disp-confirm').addEventListener('click', () => {
        const updatedStocks = { ...bank.stocks };
        updatedStocks[request.bloodType] -= request.unitsRequired;

        const updatedLogs = [...bank.logs];
        updatedLogs.unshift({
            date: new Date().toISOString(),
            type: request.bloodType,
            units: -request.unitsRequired,
            action: `Despacho Hospitalario (Sol. ${request.id})`
        });

        Store.updateUser(bank.id, {
            stocks: updatedStocks,
            logs: updatedLogs
        });

        Store.updateRequest(request.id, {
            status: 'dispatched',
            assignedBankId: bank.id
        });

        Store.addLog(
            'success',
            'STOCK',
            `El ${bank.name} despachó ${request.unitsRequired} unidades de ${request.bloodType} al ${request.location}.`
        );

        const freshBank = Store.getUser(bank.id);
        closeModal();
        showToast('Despacho de emergencia confirmado.', 'success');
        refreshInventoryUI(freshBank, mainContainer.querySelector('#bank-main-content'));
    });
}
