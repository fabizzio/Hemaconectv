/* ==========================================================================
   HEMACONNECT - BASE DE DATOS LOCAL Y SIMULADOR
   ========================================================================== */

// --- Matriz de Compatibilidad de Sangre ---
export const COMPATIBILIDAD = {
    // A quién puede DONAR cada tipo (Donante -> Receptores)
    donarA: {
        'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
        'O+': ['O+', 'A+', 'B+', 'AB+'],
        'A-': ['A-', 'A+', 'AB-', 'AB+'],
        'A+': ['A+', 'AB+'],
        'B-': ['B-', 'B+', 'AB-', 'AB+'],
        'B+': ['B+', 'AB+'],
        'AB-': ['AB-', 'AB+'],
        'AB+': ['AB+']
    },
    // De quién puede RECIBIR cada tipo (Receptor <- Donantes)
    recibirDe: {
        'O-': ['O-'],
        'O+': ['O-', 'O+'],
        'A-': ['O-', 'A-'],
        'A+': ['O-', 'O+', 'A-', 'A+'],
        'B-': ['O-', 'B-'],
        'B+': ['O-', 'O+', 'B-', 'B+'],
        'AB-': ['O-', 'A-', 'B-', 'AB-'],
        'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
    }
};

// --- Datos Semilla (Seed Data) ---
const INITIAL_USERS = [
    // Donantes
    {
        id: 'user_donor_1',
        name: 'Carlos Mendoza',
        email: 'carlos@gmail.com',
        phone: '+56 9 8765 4321',
        role: 'donor',
        bloodType: 'O-',
        available: true,
        location: 'Santiago Centro',
        totalDonations: 4,
        history: [
            { date: '2026-03-12', place: 'Banco Central', status: 'Completado' },
            { date: '2026-06-05', place: 'Hospital Clínico', status: 'Completado' }
        ]
    },
    {
        id: 'user_donor_2',
        name: 'Sofía Valenzuela',
        email: 'sofia@gmail.com',
        phone: '+56 9 1234 5678',
        role: 'donor',
        bloodType: 'A+',
        available: true,
        location: 'Providencia',
        totalDonations: 2,
        history: [
            { date: '2026-05-20', place: 'Clínica Alemana', status: 'Completado' }
        ]
    },
    {
        id: 'user_donor_3',
        name: 'Andrés Silva',
        email: 'andres@gmail.com',
        phone: '+56 9 5555 4444',
        role: 'donor',
        bloodType: 'AB+',
        available: false,
        location: 'Las Condes',
        totalDonations: 0,
        history: []
    },
    {
        id: 'user_donor_4',
        name: 'Camila Rojas',
        email: 'camila@gmail.com',
        phone: '+56 9 4444 3333',
        role: 'donor',
        bloodType: 'O+',
        available: true,
        location: 'Maipú',
        totalDonations: 1,
        history: [{ date: '2026-04-10', place: 'Clínica Las Condes', status: 'Completado' }]
    },
    // Receptores
    {
        id: 'user_recipient_1',
        name: 'Elena Fuentes',
        email: 'elena@gmail.com',
        phone: '+56 9 9999 8888',
        role: 'recipient'
    },
    // Bancos de Sangre (Alianzas de Red)
    {
        id: 'user_bank_1',
        name: 'Banco Central de Sangre',
        email: 'banco.central@hema.cl',
        role: 'bank',
        location: 'Av. Providencia 1200, Providencia',
        stocks: { 'O-': 5, 'O+': 28, 'A-': 8, 'A+': 32, 'B-': 3, 'B+': 14, 'AB-': 2, 'AB+': 9 },
        logs: [
            { date: '2026-07-19T10:00:00Z', type: 'O+', units: 2, action: 'Ingreso Donación' },
            { date: '2026-07-19T12:30:00Z', type: 'A-', units: -1, action: 'Despacho Urgencia' }
        ]
    },
    {
        id: 'user_bank_2',
        name: 'Centro de Sangre San Lucas',
        email: 'sanlucas@hema.cl',
        role: 'bank',
        location: 'Calle Principal 450, Santiago',
        stocks: { 'O-': 2, 'O+': 12, 'A-': 3, 'A+': 19, 'B-': 1, 'B+': 8, 'AB-': 0, 'AB+': 4 },
        logs: [
            { date: '2026-07-19T09:15:00Z', type: 'O-', units: 1, action: 'Ingreso Donación' }
        ]
    },
    {
        id: 'user_bank_3',
        name: 'Clínica Alemana de Santiago',
        email: 'alemana@hema.cl',
        role: 'bank',
        location: 'Av. Vitacura 5951, Vitacura',
        stocks: { 'O-': 8, 'O+': 40, 'A-': 6, 'A+': 25, 'B-': 4, 'B+': 16, 'AB-': 2, 'AB+': 10 },
        logs: [
            { date: '2026-07-19T08:00:00Z', type: 'AB+', units: 3, action: 'Stock Inicializado' }
        ]
    },
    {
        id: 'user_bank_4',
        name: 'Hospital Salvador Urgencias',
        email: 'salvador.urgencias@hema.cl',
        role: 'bank',
        location: 'Av. Salvador 360, Providencia',
        stocks: { 'O-': 1, 'O+': 6, 'A-': 2, 'A+': 10, 'B-': 0, 'B+': 3, 'AB-': 0, 'AB+': 1 },
        logs: [
            { date: '2026-07-19T08:15:00Z', type: 'O-', units: 1, action: 'Stock Crítico Ajustado' }
        ]
    },
    // Creador / Admin (Soporte)
    {
        id: 'user_creator',
        name: 'Creador HemaConnect',
        email: 'creador@hema.cl',
        password: 'admin',
        role: 'admin'
    }
];

const INITIAL_REQUESTS = [
    {
        id: 'req_1',
        recipientId: 'user_recipient_1',
        recipientName: 'Elena Fuentes',
        recipientPhone: '+56 9 9999 8888',
        bloodType: 'O-',
        unitsRequired: 3,
        location: 'Hospital del Salvador',
        urgency: 'critical',
        status: 'pending',
        assignedDonorId: null,
        assignedBankId: null,
        timestamp: '2026-07-19T16:45:00Z'
    },
    {
        id: 'req_2',
        recipientId: 'user_recipient_1',
        recipientName: 'Elena Fuentes',
        recipientPhone: '+56 9 9999 8888',
        bloodType: 'A+',
        unitsRequired: 2,
        location: 'Clínica Las Condes',
        urgency: 'medium',
        status: 'dispatched',
        assignedDonorId: null,
        assignedBankId: 'user_bank_1',
        timestamp: '2026-07-19T14:20:00Z'
    }
];

const INITIAL_TRANSFERS = [
    {
        id: 'trans_1',
        fromBankId: 'user_bank_4', // Solicitante del traslado
        fromBankName: 'Hospital Salvador Urgencias',
        toBankId: 'user_bank_1', // Suministrador
        toBankName: 'Banco Central de Sangre',
        bloodType: 'O-',
        units: 2,
        status: 'completed',
        timestamp: '2026-07-19T11:00:00Z'
    },
    {
        id: 'trans_2',
        fromBankId: 'user_bank_4',
        fromBankName: 'Hospital Salvador Urgencias',
        toBankId: 'user_bank_3',
        toBankName: 'Clínica Alemana de Santiago',
        bloodType: 'O-',
        units: 2,
        status: 'pending',
        timestamp: '2026-07-19T17:30:00Z'
    }
];

const INITIAL_LOGS = [
    { id: 'log_1', time: '2026-07-19T18:00:00Z', type: 'info', tag: 'SISTEMA', message: 'HemaConnect inicializado con éxito.' },
    { id: 'log_2', time: '2026-07-19T18:02:15Z', type: 'success', tag: 'REGISTRO', message: 'Banco Central de Sangre conectado al servidor en tiempo real.' },
    { id: 'log_3', time: '2026-07-19T18:03:00Z', type: 'success', tag: 'REGISTRO', message: 'Centro de Sangre San Lucas conectado al servidor en tiempo real.' },
    { id: 'log_4', time: '2026-07-19T18:04:10Z', type: 'info', tag: 'ALIANZA', message: 'Red de Alianza Interbancaria en línea: 4 bancos sincronizados.' }
];

// --- Gestión de Almacenamiento ---
export const Store = {
    // Cargar todos los datos
    init() {
        if (!localStorage.getItem('hema_users')) {
            localStorage.setItem('hema_users', JSON.stringify(INITIAL_USERS));
        }
        if (!localStorage.getItem('hema_requests')) {
            localStorage.setItem('hema_requests', JSON.stringify(INITIAL_REQUESTS));
        }
        if (!localStorage.getItem('hema_transfers')) {
            localStorage.setItem('hema_transfers', JSON.stringify(INITIAL_TRANSFERS));
        }
        if (!localStorage.getItem('hema_logs')) {
            localStorage.setItem('hema_logs', JSON.stringify(INITIAL_LOGS));
        }
    },

    // Usuarios
    getUsers() {
        return JSON.parse(localStorage.getItem('hema_users')) || [];
    },

    getUser(id) {
        return this.getUsers().find(u => u.id === id);
    },

    saveUsers(users) {
        localStorage.setItem('hema_users', JSON.stringify(users));
    },

    registerUser(userData) {
        const users = this.getUsers();
        if (users.find(u => u.email === userData.email)) {
            throw new Error('El correo electrónico ya está registrado.');
        }

        const newUser = {
            id: 'user_' + Date.now(),
            totalDonations: 0,
            history: [],
            ...userData
        };

        // Si es un banco, inicializar con stocks aleatorios
        if (userData.role === 'bank') {
            newUser.stocks = { 'O-': 2, 'O+': 15, 'A-': 4, 'A+': 20, 'B-': 2, 'B+': 10, 'AB-': 1, 'AB+': 5 };
            newUser.logs = [{ date: new Date().toISOString(), type: 'INFO', units: 0, action: 'Registro de Banco' }];
        }

        users.push(newUser);
        this.saveUsers(users);
        this.addLog('success', 'REGISTRO', `Nuevo usuario registrado: ${userData.name} (${userData.role})`);
        return newUser;
    },

    loginUser(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email);
        if (!user) {
            throw new Error('El correo electrónico no existe en el sistema.');
        }
        if (user.role === 'admin' && password !== 'admin') {
            throw new Error('Contraseña de Administrador incorrecta.');
        }

        this.addLog('info', 'LOGIN', `Inicio de sesión exitoso: ${user.name} (${user.role})`);
        return user;
    },

    updateUser(id, updatedFields) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updatedFields };
            this.saveUsers(users);
            return users[index];
        }
        return null;
    },

    // Solicitudes
    getRequests() {
        return JSON.parse(localStorage.getItem('hema_requests')) || [];
    },

    saveRequests(requests) {
        localStorage.setItem('hema_requests', JSON.stringify(requests));
    },

    createRequest(requestData) {
        const requests = this.getRequests();
        const newRequest = {
            id: 'req_' + Date.now(),
            status: 'pending',
            assignedDonorId: null,
            assignedBankId: null,
            timestamp: new Date().toISOString(),
            ...requestData
        };
        requests.unshift(newRequest);
        this.saveRequests(requests);
        this.addLog('warn', 'SOLICITUD', `Nueva solicitud urgente de sangre ${requestData.bloodType} en ${requestData.location}`);
        return newRequest;
    },

    updateRequest(id, updatedFields) {
        const requests = this.getRequests();
        const index = requests.findIndex(r => r.id === id);
        if (index !== -1) {
            requests[index] = { ...requests[index], ...updatedFields };
            this.saveRequests(requests);
            this.addLog('info', 'SOLICITUD', `Solicitud ${id} actualizada a estado: ${requests[index].status}`);
            return requests[index];
        }
        return null;
    },

    // Transferencias Interbancarias (Alianzas)
    getTransfers() {
        return JSON.parse(localStorage.getItem('hema_transfers')) || [];
    },

    saveTransfers(transfers) {
        localStorage.setItem('hema_transfers', JSON.stringify(transfers));
    },

    requestInterBankTransfer(fromBankId, toBankId, bloodType, units) {
        const transfers = this.getTransfers();
        const fromBank = this.getUser(fromBankId);
        const toBank = this.getUser(toBankId);

        if (!fromBank || !toBank) throw new Error('Establecimientos de origen o destino inválidos.');

        const newTransfer = {
            id: 'trans_' + Date.now(),
            fromBankId,
            fromBankName: fromBank.name,
            toBankId,
            toBankName: toBank.name,
            bloodType,
            units,
            status: 'pending',
            timestamp: new Date().toISOString()
        };

        transfers.unshift(newTransfer);
        this.saveTransfers(transfers);

        this.addLog('warn', 'ALIANZA', `Banco ${fromBank.name} solicita traslado de ${units}U de ${bloodType} a ${toBank.name}`);
        return newTransfer;
    },

    respondToTransferRequest(transferId, action) {
        // action: 'approve' (aprobar/despachar), 'reject' (cancelar/rechazar)
        const transfers = this.getTransfers();
        const transferIndex = transfers.findIndex(t => t.id === transferId);
        if (transferIndex === -1) throw new Error('Traslado no encontrado.');

        const transfer = transfers[transferIndex];
        if (transfer.status !== 'pending') throw new Error('Este traslado ya fue procesado.');

        const donorBank = this.getUser(transfer.toBankId);
        const receiverBank = this.getUser(transfer.fromBankId);

        if (action === 'approve') {
            // Verificar stock en el banco donante
            const donorStock = donorBank.stocks[transfer.bloodType] || 0;
            if (donorStock < transfer.units) {
                throw new Error(`Stock insuficiente en el banco donante (${donorStock} unidades disponibles).`);
            }

            // Descontar del donante
            donorBank.stocks[transfer.bloodType] -= transfer.units;
            donorBank.logs.unshift({
                date: new Date().toISOString(),
                type: transfer.bloodType,
                units: -transfer.units,
                action: `Traslado despachado a ${receiverBank.name}`
            });

            // Sumar al receptor
            receiverBank.stocks[transfer.bloodType] += transfer.units;
            receiverBank.logs.unshift({
                date: new Date().toISOString(),
                type: transfer.bloodType,
                units: transfer.units,
                action: `Traslado recibido de ${donorBank.name}`
            });

            // Guardar cambios de usuarios
            const users = this.getUsers();
            const donorIndex = users.findIndex(u => u.id === donorBank.id);
            const receiverIndex = users.findIndex(u => u.id === receiverBank.id);
            users[donorIndex] = donorBank;
            users[receiverIndex] = receiverBank;
            this.saveUsers(users);

            // Actualizar estado del traslado
            transfer.status = 'completed';
            this.addLog('success', 'STOCK', `ALIANZA COMPLETADA: Traslado de ${transfer.units}U de ${transfer.bloodType} desde ${donorBank.name} a ${receiverBank.name} finalizado con éxito.`);
        } else {
            transfer.status = 'rejected';
            this.addLog('info', 'ALIANZA', `Traslado de ${transfer.units}U de ${transfer.bloodType} rechazado por ${donorBank.name}.`);
        }

        transfers[transferIndex] = transfer;
        this.saveTransfers(transfers);
        
        // Disparar evento de actualización de stock para refrescar dashboards
        const event = new CustomEvent('hema-stock-update');
        window.dispatchEvent(event);

        return transfer;
    },

    // Logs del Sistema
    getLogs() {
        return JSON.parse(localStorage.getItem('hema_logs')) || [];
    },

    addLog(type, tag, message) {
        const logs = this.getLogs();
        const newLog = {
            id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            time: new Date().toISOString(),
            type,
            tag,
            message
        };
        logs.unshift(newLog);
        if (logs.length > 100) logs.pop();
        localStorage.setItem('hema_logs', JSON.stringify(logs));
        
        const event = new CustomEvent('hema-log', { detail: newLog });
        window.dispatchEvent(event);
    },

    clearLogs() {
        localStorage.setItem('hema_logs', JSON.stringify([]));
        this.addLog('info', 'SISTEMA', 'Consola de soporte limpiada.');
    },

    resetDatabase() {
        localStorage.setItem('hema_users', JSON.stringify(INITIAL_USERS));
        localStorage.setItem('hema_requests', JSON.stringify(INITIAL_REQUESTS));
        localStorage.setItem('hema_transfers', JSON.stringify(INITIAL_TRANSFERS));
        localStorage.setItem('hema_logs', JSON.stringify(INITIAL_LOGS));
        this.addLog('warn', 'SISTEMA', 'Base de datos restablecida a los valores predeterminados.');
    },

    // --- Simulación de Stock y Eventos "En Tiempo Real" ---
    tickSimulation() {
        const users = this.getUsers();
        let changed = false;

        users.forEach(user => {
            if (user.role === 'bank') {
                if (Math.random() > 0.5) {
                    const bloodTypes = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
                    const randomType = bloodTypes[Math.floor(Math.random() * bloodTypes.length)];
                    
                    const change = Math.random() > 0.4 ? 1 : -1;
                    const oldStock = user.stocks[randomType];
                    const newStock = Math.max(0, Math.min(60, oldStock + change));
                    
                    if (oldStock !== newStock) {
                        user.stocks[randomType] = newStock;
                        changed = true;
                        
                        user.logs.unshift({
                            date: new Date().toISOString(),
                            type: randomType,
                            units: change,
                            action: change > 0 ? 'Donación Recibida' : 'Suministro Hospitalario'
                        });
                        if (user.logs.length > 20) user.logs.pop();

                        const actionText = change > 0 ? 'aumentó' : 'disminuyó';
                        this.addLog(
                            change > 0 ? 'success' : 'warn',
                            'STOCK',
                            `El ${user.name} ${actionText} stock de ${randomType} a ${newStock} unidades.`
                        );
                    }
                }
            }
        });

        // 10% de probabilidad de que simule un traslado automático entre bancos en segundo plano si corre el simulador
        if (Math.random() > 0.9) {
            const banks = users.filter(u => u.role === 'bank');
            if (banks.length >= 2) {
                const b1 = banks[Math.floor(Math.random() * banks.length)];
                let b2 = banks[Math.floor(Math.random() * banks.length)];
                while (b1.id === b2.id) {
                    b2 = banks[Math.floor(Math.random() * banks.length)];
                }

                // Generar traslado mock
                const bloodTypes = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+'];
                const randomType = bloodTypes[Math.floor(Math.random() * bloodTypes.length)];
                const units = Math.floor(1 + Math.random() * 3);

                if ((b2.stocks[randomType] || 0) >= units) {
                    try {
                        const newTrans = this.requestInterBankTransfer(b1.id, b2.id, randomType, units);
                        setTimeout(() => {
                            try {
                                this.respondToTransferRequest(newTrans.id, 'approve');
                            } catch (e) {}
                        }, 2000);
                    } catch (e) {}
                }
            }
        }

        if (changed) {
            this.saveUsers(users);
            const event = new CustomEvent('hema-stock-update');
            window.dispatchEvent(event);
        }
    }
};
