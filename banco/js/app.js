/* ==========================================================================
   HEMACONNECT - ENRUTADOR Y CONTROLADOR PRINCIPAL
   ========================================================================== */

import { Store } from './store.js';
import { renderLanding } from './views/landing.js';
import { renderAuth } from './views/auth.js';
import { renderDonorDashboard } from './views/donorDashboard.js';
import { renderRecipientDashboard } from './views/recipientDashboard.js';
import { renderBankDashboard } from './views/bankDashboard.js';
import { renderAdminDashboard } from './views/adminDashboard.js';

// --- Rutas de la Aplicación ---
const ROUTES = {
    '': { render: renderLanding, title: 'HemaConnect - Conectando Donantes de Sangre' },
    '#': { render: renderLanding, title: 'HemaConnect - Conectando Donantes de Sangre' },
    '#login': { render: (c) => renderAuth(c, false), title: 'HemaConnect - Iniciar Sesión' },
    '#register': { render: (c) => renderAuth(c, true), title: 'HemaConnect - Registrarse' },
    '#dashboard-donor': { render: renderDonorDashboard, title: 'HemaConnect - Portal del Donante', protected: true, role: 'donor' },
    '#dashboard-recipient': { render: renderRecipientDashboard, title: 'HemaConnect - Portal del Solicitante', protected: true, role: 'recipient' },
    '#dashboard-bank': { render: renderBankDashboard, title: 'HemaConnect - Portal de Banco de Sangre', protected: true, role: 'bank' },
    '#dashboard-admin': { render: renderAdminDashboard, title: 'HemaConnect - Panel del Creador', protected: true, role: 'admin' }
};

// --- Enrutador de Rutas (Router) ---
function router() {
    const container = document.getElementById('app');
    if (!container) return;

    const hash = window.location.hash || '';
    
    // Si la ruta no está registrada, redireccionar a landing o 404
    let route = ROUTES[hash];
    
    if (!route) {
        // Fallback a 404 profesional o redirección
        container.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 80vh; text-align: center; padding: 20px;">
                <div style="font-size: 3.5rem; font-weight: 800; display: block; margin-bottom: 20px; color: var(--color-primary);">404</div>
                <h1 style="font-family: var(--font-heading); font-size: 2.5rem; font-weight: 800; margin-bottom: 10px;">404 - Ruta No Encontrada</h1>
                <p style="color: var(--color-text-secondary); margin-bottom: 25px; max-width: 450px;">
                    La sección a la que intentas acceder no existe en la plataforma de emergencias.
                </p>
                <a href="#" class="btn btn-primary">Volver al Inicio</a>
            </div>
        `;
        document.title = 'HemaConnect - 404 No Encontrado';
        return;
    }

    // --- Control de Acceso Protegido ---
    if (route.protected) {
        const sessionUser = sessionStorage.getItem('current_user');
        if (!sessionUser) {
            // No logueado -> Redirección a login
            window.location.hash = '#login';
            return;
        }

        const user = JSON.parse(sessionUser);
        if (user.role !== route.role) {
            // Rol no autorizado -> Redirección a su dashboard correspondiente
            window.location.hash = `#dashboard-${user.role}`;
            return;
        }
    }

    // Actualizar título del navegador
    document.title = route.title;

    // Ejecutar render de la vista correspondiente
    try {
        route.render(container);
    } catch (err) {
        console.error('Error al cargar la interfaz:', err);
        container.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 80vh; text-align: center; padding: 20px;">
                <div style="font-size: 2.5rem; font-weight: 800; display: block; margin-bottom: 15px; color: var(--color-warning);">!</div>
                <h2 style="font-family: var(--font-heading); font-weight: 800;">Falla Crítica al Inyectar Interfaz</h2>
                <p style="color: var(--color-text-secondary); margin-top: 5px;">${err.message}</p>
                <button onclick="window.location.reload()" class="btn btn-primary" style="margin-top: 20px;">Recargar Aplicación</button>
            </div>
        `;
    }
}

// --- Inicialización de la Aplicación ---
function initApp() {
    // Inicializar almacén de base de datos
    Store.init();

    // Registrar enrutador
    window.addEventListener('hashchange', router);
    window.addEventListener('load', () => {
        // Remover loader inicial e iniciar enrutamiento
        router();
    });

    // Registrar log inicial para consola de soporte
    Store.addLog('info', 'SISTEMA', 'Controlador de rutas inicializado y cargado.');
}

// Arrancar App
initApp();
