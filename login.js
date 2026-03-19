// ===== Login System for UniHostel =====

// Mock warden credentials
const WARDEN_CREDENTIALS = [
    { email: 'balaji@admin.com', password: 'password', name: 'Balaji Warden', assignedHostel: 'Balaji' },
    { email: 'national@admin.com', password: 'password', name: 'National Warden', assignedHostel: 'National' },
    { email: 'international@admin.com', password: 'password', name: 'International Warden', assignedHostel: 'International' },
    { email: 'lord@admin.com', password: 'password', name: 'Lord Warden', assignedHostel: 'Lord' },
    { email: 'winners@admin.com', password: 'password', name: 'Winners Warden', assignedHostel: 'Winners' }
];

// Mock official credentials
const OFFICIAL_CREDENTIALS = [
    { email: 'dean@university.edu', password: 'password', name: 'Dean', role: 'Dean' },
    { email: 'vc@university.edu', password: 'password', name: 'Vice Chancellor', role: 'Vice Chancellor' }
];

// ===== DOM ELEMENTS =====
const btnStudent = document.getElementById('btn-student');
const btnOfficial = document.getElementById('btn-official');
const toggleSlider = document.getElementById('toggle-slider');
const formStudent = document.getElementById('form-student');
const formOfficial = document.getElementById('form-official');
const studentError = document.getElementById('student-error');
const officialError = document.getElementById('official-error');
const togglePasswordOfficial = document.getElementById('toggle-password-official');

// ===== CHECK IF ALREADY LOGGED IN =====
(function checkSession() {
    const session = sessionStorage.getItem('hostel_session');
    if (session) {
        window.location.href = 'index.html';
    }
})();

// ===== ROLE TOGGLE =====
function switchRole(role) {
    // Reset all tabs
    btnStudent.classList.remove('active');
    btnOfficial.classList.remove('active');
    formStudent.classList.remove('active');
    formOfficial.classList.remove('active');
    toggleSlider.classList.remove('official');

    if (role === 'student') {
        btnStudent.classList.add('active');
        formStudent.classList.add('active');
        studentError.textContent = '';
    } else if (role === 'official') {
        btnOfficial.classList.add('active');
        formOfficial.classList.add('active');
        toggleSlider.classList.add('official');
        officialError.textContent = '';
    }
}

btnStudent.addEventListener('click', () => switchRole('student'));
btnOfficial.addEventListener('click', () => switchRole('official'));

// ===== PASSWORD VISIBILITY TOGGLE =====
function setupPasswordToggle(btnElement, inputElement) {
    btnElement.addEventListener('click', () => {
        const icon = btnElement.querySelector('.material-icons-round');
        if (inputElement.type === 'password') {
            inputElement.type = 'text';
            icon.textContent = 'visibility';
        } else {
            inputElement.type = 'password';
            icon.textContent = 'visibility_off';
        }
    });
}

setupPasswordToggle(document.getElementById('toggle-password-official'), document.getElementById('official-password'));

// ===== STUDENT LOGIN =====
formStudent.addEventListener('submit', function (e) {
    e.preventDefault();
    studentError.textContent = '';

    const vtu = document.getElementById('vtu-number').value.trim().toUpperCase();

    // Validate VTU number format (alphanumeric, at least 8 characters)
    if (!vtu) {
        studentError.textContent = '⚠ Please enter your VTU number.';
        return;
    }

    if (vtu.length < 8 || !/^[A-Z0-9]+$/.test(vtu)) {
        studentError.textContent = '⚠ Invalid VTU number. It should be at least 8 alphanumeric characters (e.g. 1RV21CS001).';
        return;
    }

    // Create session
    const session = {
        role: 'student',
        id: vtu,
        name: vtu,
        loginTime: new Date().toISOString()
    };

    const btn = formStudent.querySelector('.btn-login');
    btn.classList.add('loading');

    setTimeout(() => {
        sessionStorage.setItem('hostel_session', JSON.stringify(session));
        window.location.href = 'index.html';
    }, 600);
});

// ===== OFFICIAL LOGIN =====
formOfficial.addEventListener('submit', function (e) {
    e.preventDefault();
    officialError.textContent = '';

    const email = document.getElementById('official-email').value.trim().toLowerCase();
    const password = document.getElementById('official-password').value;

    if (!email || !password) {
        officialError.textContent = '⚠ Please fill in all fields.';
        return;
    }

    // Check against mock credentials (combining both arrays for testing)
    const allStaff = [...WARDEN_CREDENTIALS, ...OFFICIAL_CREDENTIALS];
    const matched = allStaff.find(
        cred => cred.email === email && cred.password === password
    );

    if (!matched) {
        officialError.textContent = '⚠ Invalid email or password. Please try again.';
        return;
    }

    // Create session (use 'official' role generically, map actual permissions via logic later)
    const session = {
        role: matched.assignedHostel ? 'warden' : 'official',
        id: matched.email,
        name: matched.name,
        officialRole: matched.role || 'Warden',
        assignedHostel: matched.assignedHostel || null,
        loginTime: new Date().toISOString()
    };

    const btn = formOfficial.querySelector('.btn-login');
    btn.classList.add('loading');

    setTimeout(() => {
        sessionStorage.setItem('hostel_session', JSON.stringify(session));
        window.location.href = 'index.html';
    }, 600);
});

// ===== OFFICIAL LOGIN =====
formOfficial.addEventListener('submit', function (e) {
    e.preventDefault();
    officialError.textContent = '';

    const email = document.getElementById('official-email').value.trim().toLowerCase();
    const password = document.getElementById('official-password').value;

    if (!email || !password) {
        officialError.textContent = '⚠ Please fill in all fields.';
        return;
    }

    // Check against mock credentials
    const matched = OFFICIAL_CREDENTIALS.find(
        cred => cred.email === email && cred.password === password
    );

    if (!matched) {
        officialError.textContent = '⚠ Invalid email or password. Please try again.';
        return;
    }

    // Create session
    const session = {
        role: 'official',
        id: matched.email,
        name: matched.name,
        officialRole: matched.role,
        loginTime: new Date().toISOString()
    };

    const btn = formOfficial.querySelector('.btn-login');
    btn.classList.add('loading');

    setTimeout(() => {
        sessionStorage.setItem('hostel_session', JSON.stringify(session));
        window.location.href = 'index.html';
    }, 600);
});
