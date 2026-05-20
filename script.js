document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('table-body');
    const noData = document.getElementById('no-data');
    
    // Dynamic Analytic Cards Counters
    const countTotal = document.getElementById('count-total');
    const countPending = document.getElementById('count-pending');
    const countConfirmed = document.getElementById('count-confirmed');

    // Pop-up Details Modal
    const modal = document.getElementById('detail-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');

    // Primary function to load entries from browser storage and render them
    function loadDashboardData() {
        // Fetch appointments from localStorage database
        const appointments = JSON.parse(localStorage.getItem('dental_appointments')) || [];
        
        // Compute and map top metric sums
        countTotal.textContent = appointments.length;
        countPending.textContent = appointments.filter(app => app.status === 'Pending').length;
        countConfirmed.textContent = appointments.filter(app => app.status === 'Confirmed').length;

        // Reset Table content area
        tableBody.innerHTML = '';
        
        // Toggle view state if database is empty
        if (appointments.length === 0) {
            noData.style.display = 'block';
            document.getElementById('appointments-table').style.display = 'none';
            return;
        }

        noData.style.display = 'none';
        document.getElementById('appointments-table').style.display = 'table';

        // Loop array to output layout code rows
        appointments.forEach(app => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${app.createdAt || 'Recent'}</td>
                <td style="font-weight: 500; color: var(--primary-dark);">${app.name}</td>
                <td><a href="tel:${app.phone}">${app.phone}</a></td>
                <td><strong style="color:#222;">${app.date}</strong></td>
                <td><span class="badge ${app.status.toLowerCase()}">${app.status}</span></td>
                <td style="text-align: right;">
                    <div class="actions-cell">
                        <button class="btn-action btn-view" title="View Details" onclick="viewDetails(${app.id})">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                        ${app.status === 'Pending' ? `
                        <button class="btn-action btn-confirm" title="Approve Slot" onclick="confirmAppointment(${app.id})">
                            <i class="fa-solid fa-check"></i>
                        </button>` : ''}
                        <button class="btn-action btn-delete" title="Delete Record" onclick="deleteAppointment(${app.id})">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    // Modal Trigger to view complete notes
    window.viewDetails = function(id) {
        const appointments = JSON.parse(localStorage.getItem('dental_appointments')) || [];
        const target = appointments.find(app => app.id === id);
        
        if(target) {
            document.getElementById('m-name').textContent = target.name;
            document.getElementById('m-phone').textContent = target.phone;
            document.getElementById('m-email').textContent = target.email;
            document.getElementById('m-date').textContent = target.date;
            document.getElementById('m-msg').textContent = target.message;
            document.getElementById('m-status').innerHTML = `<span class="badge ${target.status.toLowerCase()}">${target.status}</span>`;
            
            modal.classList.add('active');
        }
    };

    // Change request status indicator to "Confirmed"
    window.confirmAppointment = function(id) {
        let appointments = JSON.parse(localStorage.getItem('dental_appointments')) || [];
        appointments = appointments.map(app => {
            if (app.id === id) app.status = 'Confirmed';
            return app;
        });
        localStorage.setItem('dental_appointments', JSON.stringify(appointments));
        loadDashboardData();
    };

    // Safely remove structural item row from array database
    window.deleteAppointment = function(id) {
        if(confirm('Are you sure you want to permanently delete this appointment record?')) {
            let appointments = JSON.parse(localStorage.getItem('dental_appointments')) || [];
            appointments = appointments.filter(app => app.id !== id);
            localStorage.setItem('dental_appointments', JSON.stringify(appointments));
            loadDashboardData();
        }
    };

    // UI Window Closing Triggers
    closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));
    window.addEventListener('click', (e) => { if(e.target === modal) modal.classList.remove('active'); });

    // Initial load command invocation
    loadDashboardData();
});