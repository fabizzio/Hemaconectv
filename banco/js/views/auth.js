/* ==========================================================================
   HEMACONNECT - VISTA DE AUTENTICACIÓN (LOGIN / REGISTRO)
   ========================================================================== */

import { Store } from '../store.js';
import { showToast } from '../components.js';

export function renderAuth(container, isRegister = false) {
    container.innerHTML = `
        <!-- Navbar -->
        <nav class="navbar">
            <a href="#" class="logo">HemaConnect</a>
            <div class="nav-links">
                <a href="#" class="nav-link">Inicio</a>
                <a href="${isRegister ? '#login' : '#register'}" class="nav-btn">
                    ${isRegister ? 'Iniciar Sesión' : 'Registrarse'}
                </a>
            </div>
        </nav>

        <!-- Auth Section -->
        <div class="auth-container" style="flex-direction: column; gap: 20px;">
            <div class="auth-card card-glass">
                <div class="auth-header">
                    <h2>${isRegister ? 'Crear Cuenta' : 'Acceso al Portal'}</h2>
                    <p>${isRegister ? 'Únete a nuestra red para conectar con solicitudes críticas' : 'Ingresa tus credenciales para acceder a tus paneles'}</p>
                </div>

                <form id="auth-form">
                    ${isRegister ? renderRegisterFields() : renderLoginFields()}
                    
                    <button type="submit" class="btn btn-primary btn-block" style="margin-top: 15px;">
                        ${isRegister ? 'Registrarse' : 'Ingresar'}
                    </button>
                </form>

                <div class="auth-footer">
                    ${isRegister ? `
                        ¿Ya tienes una cuenta? <a href="#login" class="auth-link">Inicia sesión aquí</a>
                    ` : `
                        ¿No tienes una cuenta? <a href="#register" class="auth-link">Regístrate aquí</a>
                    `}
                </div>
            </div>

            <!-- Panel de Acceso de Evaluación Corporativa (Ocultable/Colapsable) -->
            ${!isRegister ? `
                <div class="card-glass" style="width: 100%; max-width: 480px; padding: 15px; border-color: rgba(99, 102, 241, 0.2);">
                    <div style="display: flex; justify-content: space-between; align-items: center; cursor: pointer;" id="toggle-demo-accounts">
                        <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-secondary); letter-spacing: 0.5px; text-transform: uppercase;">
                            Acceso Rápido para Demostración
                        </span>
                        <span id="demo-arrow" style="font-size: 0.8rem; transition: var(--transition-smooth);">▼</span>
                    </div>
                    <div id="demo-accounts-body" style="display: none; margin-top: 15px; border-top: 1px solid var(--color-border); padding-top: 12px; gap: 8px; flex-direction: column;">
                        <p style="font-size: 0.75rem; color: var(--color-text-secondary); margin-bottom: 8px;">
                            Selecciona una cuenta demo para auto-completar las credenciales:
                        </p>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                            <button class="btn btn-secondary demo-acc-btn" data-email="carlos@gmail.com" data-pass="" style="padding: 6px; font-size: 0.75rem; text-align: left; justify-content: flex-start;">
                                Donante (Carlos)
                            </button>
                            <button class="btn btn-secondary demo-acc-btn" data-email="elena@gmail.com" data-pass="" style="padding: 6px; font-size: 0.75rem; text-align: left; justify-content: flex-start;">
                                Receptor (Elena)
                            </button>
                            <button class="btn btn-secondary demo-acc-btn" data-email="banco.central@hema.cl" data-pass="" style="padding: 6px; font-size: 0.75rem; text-align: left; justify-content: flex-start;">
                                Banco (Providencia)
                            </button>
                            <button class="btn btn-secondary demo-acc-btn" data-email="creador@hema.cl" data-pass="admin" style="padding: 6px; font-size: 0.75rem; text-align: left; justify-content: flex-start; color: var(--color-primary);">
                                Administrador (Root)
                            </button>
                        </div>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    // Adjuntar controladores de eventos
    const form = container.querySelector('#auth-form');
    if (isRegister) {
        setupRegisterLogic(form);
    } else {
        setupLoginLogic(form);
        setupDemoAccountsPanel(container);
    }
}

function renderLoginFields() {
    return `
        <div class="form-group">
            <label class="form-label" for="login-email">Correo Electrónico</label>
            <input type="email" id="login-email" class="form-control" placeholder="ejemplo@correo.com" required value="carlos@gmail.com">
        </div>
        <div class="form-group">
            <label class="form-label" for="login-password">Contraseña (Solo Administradores)</label>
            <input type="password" id="login-password" class="form-control" placeholder="••••••••">
        </div>
    `;
}

function renderRegisterFields() {
    return `
        <!-- Selector de Rol -->
        <label class="form-label">Tipo de Perfil</label>
        <div class="role-selector">
            <div class="role-option selected" data-role="donor">
                <span class="role-icon"></span>
                <span class="role-title">Donante</span>
            </div>
            <div class="role-option" data-role="recipient">
                <span class="role-icon"></span>
                <span class="role-title">Receptor</span>
            </div>
            <div class="role-option" data-role="bank">
                <span class="role-icon"></span>
                <span class="role-title">Banco</span>
            </div>
        </div>

        <div class="form-group">
            <label class="form-label" for="reg-name" id="name-label">Nombre Completo</label>
            <input type="text" id="reg-name" class="form-control" placeholder="Juan Pérez" required>
        </div>

        <div class="form-group">
            <label class="form-label" for="reg-email">Correo Electrónico</label>
            <input type="email" id="reg-email" class="form-control" placeholder="juan@correo.com" required>
        </div>

        <div class="form-group">
            <label class="form-label" for="reg-phone">Teléfono Móvil</label>
            <input type="tel" id="reg-phone" class="form-control" placeholder="+56 9 1234 5678" required>
        </div>

        <!-- Campos condicionales de Donante -->
        <div id="donor-only-fields">
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label" for="reg-blood">Grupo Sanguíneo</label>
                    <select id="reg-blood" class="form-control">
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
                    <label class="form-label" for="reg-location">Comuna / Sector</label>
                    <input type="text" id="reg-location" class="form-control" placeholder="Santiago Centro">
                </div>
            </div>
        </div>

        <!-- Campos condicionales de Banco -->
        <div id="bank-only-fields" style="display: none;">
            <div class="form-group">
                <label class="form-label" for="reg-bank-location">Dirección del Establecimiento</label>
                <input type="text" id="reg-bank-location" class="form-control" placeholder="Av. Providencia 1200, Providencia">
            </div>
        </div>
    `;
}

function setupLoginLogic(form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = form.querySelector('#login-email').value.trim();
        const password = form.querySelector('#login-password').value.trim();

        try {
            const user = Store.loginUser(email, password);
            sessionStorage.setItem('current_user', JSON.stringify(user));
            showToast(`¡Acceso correcto! Bienvenido, ${user.name}.`, 'success');
            
            setTimeout(() => {
                window.location.hash = `#dashboard-${user.role}`;
            }, 500);
        } catch (error) {
            showToast(error.message, 'warning');
        }
    });
}

function setupRegisterLogic(form) {
    const roleOptions = form.querySelectorAll('.role-option');
    const donorFields = form.querySelector('#donor-only-fields');
    const bankFields = form.querySelector('#bank-only-fields');
    const nameLabel = form.querySelector('#name-label');
    const nameInput = form.querySelector('#reg-name');
    
    let selectedRole = 'donor';

    roleOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            roleOptions.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            selectedRole = opt.getAttribute('data-role');

            if (selectedRole === 'donor') {
                donorFields.style.display = 'block';
                bankFields.style.display = 'none';
                nameLabel.textContent = 'Nombre Completo';
                nameInput.placeholder = 'Juan Pérez';
            } else if (selectedRole === 'recipient') {
                donorFields.style.display = 'none';
                bankFields.style.display = 'none';
                nameLabel.textContent = 'Nombre Completo';
                nameInput.placeholder = 'Juan Pérez';
            } else if (selectedRole === 'bank') {
                donorFields.style.display = 'none';
                bankFields.style.display = 'block';
                nameLabel.textContent = 'Nombre del Establecimiento';
                nameInput.placeholder = 'Centro de Sangre Vitacura';
            }
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const userData = {
            name: form.querySelector('#reg-name').value.trim(),
            email: form.querySelector('#reg-email').value.trim(),
            phone: form.querySelector('#reg-phone').value.trim(),
            role: selectedRole
        };

        if (selectedRole === 'donor') {
            userData.bloodType = form.querySelector('#reg-blood').value;
            userData.location = form.querySelector('#reg-location').value.trim() || 'Santiago Centro';
            userData.available = true;
        } else if (selectedRole === 'bank') {
            userData.location = form.querySelector('#reg-bank-location').value.trim() || 'No especificada';
        }

        try {
            const registeredUser = Store.registerUser(userData);
            sessionStorage.setItem('current_user', JSON.stringify(registeredUser));
            showToast('Ficha de perfil registrada.', 'success');
            
            setTimeout(() => {
                window.location.hash = `#dashboard-${selectedRole}`;
            }, 500);
        } catch (error) {
            showToast(error.message, 'warning');
        }
    });
}

function setupDemoAccountsPanel(container) {
    const toggleHeader = container.querySelector('#toggle-demo-accounts');
    const body = container.querySelector('#demo-accounts-body');
    const arrow = container.querySelector('#demo-arrow');
    const emailInput = container.querySelector('#login-email');
    const passInput = container.querySelector('#login-password');

    toggleHeader.addEventListener('click', () => {
        const isCollapsed = body.style.display === 'none';
        if (isCollapsed) {
            body.style.display = 'flex';
            arrow.style.transform = 'rotate(180deg)';
        } else {
            body.style.display = 'none';
            arrow.style.transform = 'rotate(0deg)';
        }
    });

    // Auto-completar al hacer click en los botones demo
    container.querySelectorAll('.demo-acc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            emailInput.value = btn.getAttribute('data-email');
            passInput.value = btn.getAttribute('data-pass');
            showToast('Credenciales auto-completadas.', 'info');
        });
    });
}
