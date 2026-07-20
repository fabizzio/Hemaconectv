/* ==========================================================================
   HEMACONNECT - VISTA LANDING PAGE & BUSCADOR PÚBLICO
   ========================================================================== */

import { COMPATIBILIDAD, Store } from '../store.js';

export function renderLanding(container) {
    container.innerHTML = `
        <!-- Navbar -->
        <nav class="navbar">
            <a href="#" class="logo">HemaConnect</a>
            <div class="nav-links">
                <a href="#buscador-publico" class="nav-link">Consulta Pública</a>
                <a href="#compatibilidad" class="nav-link">Compatibilidad</a>
                <a href="#login" class="nav-btn">Iniciar Sesión</a>
            </div>
        </nav>

        <!-- Hero Section con Buscador Público Integrado -->
        <header class="hero" style="max-width: 1200px; padding: 60px 5% 40px;">
            <div class="grid-2col" style="grid-template-columns: 1.2fr 1fr; gap: 40px; align-items: center; width: 100%; text-align: left;">
                <!-- Texto Principal -->
                <div>
                    <div class="hero-tag">
                        <span class="hero-pulse"></span>
                        <span>Red de Emergencia Activa</span>
                    </div>
                    <h1 style="font-size: 3rem; text-align: left; background: linear-gradient(135deg, #ffffff 40%, #ff8a8a 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                        Conectamos personas con donantes de sangre en segundos
                    </h1>
                    <p style="text-align: left; font-size: 1.05rem; line-height: 1.6; margin-bottom: 30px;">
                        HemaConnect es una plataforma de apoyo social diseñada para agilizar y reducir drásticamente el tiempo de búsqueda de donantes voluntarios. Facilitamos la conexión inmediata y segura para cubrir necesidades críticas en momentos de urgencia.
                    </p>
                    <div style="display: flex; gap: 15px; margin-bottom: 40px;">
                        <a href="#register" class="btn btn-primary">Registrarse como Donante</a>
                        <a href="#login" class="btn btn-secondary">Registrar Solicitud</a>
                    </div>
                    
                    <!-- Stats Cortas -->
                    <div style="display: flex; gap: 30px;" id="landing-mini-stats">
                        <div>
                            <div style="font-size: 1.75rem; font-weight: 800; color: var(--color-primary);" id="landing-stat-donors">247</div>
                            <div style="font-size: 0.75rem; color: var(--color-text-secondary); text-transform: uppercase; font-weight: 600;">Donantes en Línea</div>
                        </div>
                        <div style="border-left: 1px solid var(--color-border); height: 40px;"></div>
                        <div>
                            <div style="font-size: 1.75rem; font-weight: 800; color: var(--color-success);" id="landing-stat-requests">1,820</div>
                            <div style="font-size: 0.75rem; color: var(--color-text-secondary); text-transform: uppercase; font-weight: 600;">Conexiones Completadas</div>
                        </div>
                    </div>
                </div>

                <!-- Buscador de Disponibilidad Público (Lado Derecho) -->
                <div class="card-glass" id="buscador-publico" style="padding: 30px; border-color: rgba(239, 68, 68, 0.15);">
                    <h3 style="font-family: var(--font-heading); font-size: 1.35rem; font-weight: 800; margin-bottom: 8px;">
                        Consulta Rápida de Donadores
                    </h3>
                    <p style="color: var(--color-text-secondary); font-size: 0.85rem; margin-bottom: 20px;">
                        Verifica al instante la disponibilidad de donantes voluntarios compatibles registrados en nuestra red.
                    </p>
                    
                    <div style="display: flex; gap: 12px; margin-bottom: 15px;">
                        <div style="flex-grow: 1;">
                            <label class="form-label" style="font-size: 0.75rem;">Grupo Sanguíneo Necesitado</label>
                            <select id="public-search-blood" class="form-control">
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
                        <button class="btn btn-primary" id="btn-public-search" style="padding: 10px 18px; margin-top: 22px;">
                            Consultar
                        </button>
                    </div>

                    <div id="public-results-box" style="margin-top: 15px;">
                        <!-- Resultados del escaneo público -->
                        <div style="border: 1px dashed var(--color-border); border-radius: var(--radius-md); padding: 20px; text-align: center; color: var(--color-text-muted); font-size: 0.8rem;">
                            Selecciona un tipo sanguíneo para consultar la disponibilidad activa en la red.
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Widget Interactivo de Compatibilidad -->
        <section id="compatibilidad" style="padding: 60px 5%; max-width: 1200px; margin: 0 auto;">
            <div class="card-glass" style="padding: 40px;">
                <div class="panel-header" style="text-align: center; display: block; margin-bottom: 30px;">
                    <h2 style="font-size: 1.8rem; margin-bottom: 10px;">Tabla de Compatibilidad Sanguínea</h2>
                    <p style="color: var(--color-text-secondary); max-width: 600px; margin: 0 auto;">
                        Selecciona un tipo de sangre para conocer de forma instantánea a quién puedes donar o de quién puedes recibir sangre en caso de urgencia.
                    </p>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;" class="grid-2col">
                    <!-- Selector de Sangre -->
                    <div style="display: flex; flex-direction: column; align-items: center; gap: 15px;">
                        <h4 style="color: var(--color-text-secondary); text-transform: uppercase; font-size: 0.85rem; letter-spacing: 1px;">
                            Selecciona Tipo de Sangre:
                        </h4>
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; width: 100%; max-width: 320px;">
                            ${['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(type => `
                                <button class="blood-selector-btn" data-type="${type}">
                                    ${type}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- Resultados de Compatibilidad -->
                    <div style="display: flex; flex-direction: column; gap: 20px;">
                        <div class="compatibility-result-box card-glass" style="background: rgba(255,255,255,0.02); padding: 20px;">
                            <h5 style="color: var(--color-success); font-weight: 700; margin-bottom: 8px; font-size: 0.95rem;">
                                Receptores Compatibles (A quién puede donar):
                            </h5>
                            <div id="donate-targets" style="display: flex; gap: 8px; flex-wrap: wrap;">
                                <span style="color: var(--color-text-muted); font-size: 0.9rem;">Selecciona un tipo de sangre...</span>
                            </div>
                        </div>
                        
                        <div class="compatibility-result-box card-glass" style="background: rgba(255,255,255,0.02); padding: 20px;">
                            <h5 style="color: var(--color-secondary); font-weight: 700; margin-bottom: 8px; font-size: 0.95rem;">
                                Donantes Compatibles (De quién puede recibir):
                            </h5>
                            <div id="receive-sources" style="display: flex; gap: 8px; flex-wrap: wrap;">
                                <span style="color: var(--color-text-muted); font-size: 0.9rem;">Selecciona un tipo de sangre...</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Footer -->
        <footer style="padding: 40px 5%; border-top: 1px solid var(--color-border); text-align: center; color: var(--color-text-muted); font-size: 0.85rem; margin-top: 60px;">
            <p>© 2026 HemaConnect. Todos los derechos reservados. Conectando voluntades para salvar vidas.</p>
        </footer>
    `;

    // Añadir lógica interactiva al selector de compatibilidades
    const buttons = container.querySelectorAll('.blood-selector-btn');
    const donateContainer = container.querySelector('#donate-targets');
    const receiveContainer = container.querySelector('#receive-sources');

    // Estilos temporales para el selector de sangre e info
    const style = document.createElement('style');
    style.innerHTML = `
        .blood-selector-btn {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--color-border);
            color: var(--color-text-primary);
            font-family: var(--font-heading);
            font-weight: 800;
            font-size: 1.15rem;
            padding: 15px 0;
            border-radius: var(--radius-md);
            cursor: pointer;
            transition: var(--transition-smooth);
        }
        .blood-selector-btn:hover {
            background: rgba(255, 255, 255, 0.08);
            border-color: var(--color-primary-glow);
        }
        .blood-selector-btn.active {
            background: var(--color-primary);
            color: white;
            border-color: var(--color-primary);
            box-shadow: var(--shadow-neon);
            transform: scale(1.05);
        }
        .comp-badge {
            padding: 4px 12px;
            border-radius: var(--radius-sm);
            font-weight: 700;
            font-size: 0.9rem;
            background: rgba(255,255,255,0.05);
            border: 1px solid var(--color-border);
            animation: popBadge 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes popBadge {
            from { transform: scale(0.7); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
    `;
    container.appendChild(style);

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const type = btn.getAttribute('data-type');
            const canDonate = COMPATIBILIDAD.donarA[type];
            const canReceive = COMPATIBILIDAD.recibirDe[type];

            donateContainer.innerHTML = canDonate.map(t => `
                <span class="comp-badge" style="border-color: rgba(16, 185, 129, 0.3); color: var(--color-success);">${t}</span>
            `).join('');

            receiveContainer.innerHTML = canReceive.map(t => `
                <span class="comp-badge" style="border-color: rgba(99, 102, 241, 0.3); color: var(--color-secondary);">${t}</span>
            `).join('');
        });
    });

    buttons[0].click();

    // Lógica del Buscador Público
    const btnPublicSearch = container.querySelector('#btn-public-search');
    const publicResultsBox = container.querySelector('#public-results-box');

    btnPublicSearch.addEventListener('click', () => {
        const type = container.querySelector('#public-search-blood').value;
        
        publicResultsBox.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 15px 0;">
                <span class="spinner" style="width: 30px; height: 30px; border-width: 2px; margin-bottom: 10px;"></span>
                <span style="font-size: 0.85rem; color: var(--color-text-secondary);">Buscando donantes compatibles...</span>
            </div>
        `;

        setTimeout(() => {
            const users = Store.getUsers();
            const compatibleTypes = COMPATIBILIDAD.recibirDe[type];

            const matchingDonors = users.filter(u => 
                u.role === 'donor' && 
                u.available && 
                compatibleTypes.includes(u.bloodType)
            );

            const locationCounts = {};
            matchingDonors.forEach(d => {
                const loc = d.location || 'Santiago Centro';
                locationCounts[loc] = (locationCounts[loc] || 0) + 1;
            });

            const locationDetails = Object.entries(locationCounts)
                .map(([loc, count]) => `${count} en ${loc}`)
                .join(', ');

            let alertHtml = '';
            if (matchingDonors.length === 0) {
                alertHtml = `
                    <div style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: var(--radius-md); padding: 15px; margin-top: 10px; text-align: left;">
                        <h4 style="color: var(--color-primary); font-size: 0.9rem; font-weight: 700; margin-bottom: 5px;">⚠️ Alerta de Stock Crítico</h4>
                        <p style="font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.4;">
                            No encontramos donantes de tipo compatible disponibles hoy en la zona de búsqueda pública.
                        </p>
                        <a href="#register" class="btn btn-primary btn-block" style="margin-top: 10px; font-size: 0.8rem; padding: 8px;">
                            Registrar Solicitud Urgente
                        </a>
                    </div>
                `;
            } else {
                alertHtml = `
                    <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: var(--radius-md); padding: 15px; margin-top: 10px; text-align: left;">
                        <h4 style="color: var(--color-success); font-size: 0.9rem; font-weight: 700; margin-bottom: 5px;">🟢 Donantes Compatibles Disponibles</h4>
                        <p style="font-size: 0.85rem; font-weight: 800; color: var(--color-text-primary); margin-bottom: 5px;">
                            Contamos con ${matchingDonors.length} donante(s) apto(s) en línea.
                        </p>
                        <p style="font-size: 0.75rem; color: var(--color-text-muted); line-height: 1.3;">
                            Sectores: ${locationDetails || 'Santiago Centro'}
                        </p>
                        <a href="#login" class="btn btn-secondary btn-block" style="margin-top: 12px; font-size: 0.8rem; padding: 8px;">
                            Iniciar Sesión para Solicitar Conexión
                        </a>
                    </div>
                `;
            }

            publicResultsBox.innerHTML = alertHtml;
        }, 1200);
    });

    const users = Store.getUsers();
    const requests = Store.getRequests();
    const transfers = Store.getTransfers();
    
    const activeDonors = users.filter(u => u.role === 'donor' && u.available).length;
    const completedConns = requests.filter(r => r.status === 'completed').length + 
                           transfers.filter(t => t.status === 'completed').length;

    container.querySelector('#landing-stat-donors').textContent = activeDonors + 143;
    container.querySelector('#landing-stat-requests').textContent = completedConns + 45;
}
