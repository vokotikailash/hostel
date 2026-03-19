// ===== University Hostel Booking System =====
// localStorage-based database with 4 Blocks × 4 Floors × variable Rooms × 4 Beds

// ===== AUTH GUARD =====
const hostelSession = JSON.parse(sessionStorage.getItem('hostel_session'));
if (!hostelSession) {
    window.location.href = 'login.html';
}

const BLOCKS = ['A', 'B', 'C', 'D', 'E'];
const FLOORS_PER_BLOCK = 4;
const ROOMS_PER_FLOOR = 40; // default for generic floors
const BEDS_PER_ROOM = 4;
const DB_KEY = 'hostelDB_v16';

// Floor display names (internal floor numbers 1-4 mapped to display names)
const FLOOR_NAMES = {
    1: 'Ground Floor',
    2: 'Floor 1',
    3: 'Floor 2',
    4: 'Floor 3'
};

// Floor prefix for room numbers
const FLOOR_ROOM_PREFIX = {
    1: '0',
    2: '1',
    3: '2',
    4: '3'
};

// Block prefix for room numbers
const BLOCK_ROOM_PREFIX = {
    A: 'BH',  // Balaji Hostel
    B: 'NH',  // National Hostel
    C: 'IN',  // International Hostel
    D: 'LH',  // Lord Hostel
    E: 'WH'   // Winners Hostel
};

// ===== CUSTOM FLOOR PLANS =====
// Balaji Ground Floor - 13 rooms with horizontal layout
const CUSTOM_FLOORS = {
    A: {
        1: {
            type: 'balaji_ground',
            rooms: [
                'BH002', 'BH003', 'BH004', 'BH005',
                'BH006', 'BH007', 'BH008', 'BH009', 'BH010',
                'BH011', 'BH012', 'BH013'
            ],
            topLeft: ['BH005', 'BH006', 'BH007'],
            topRight: ['BH008', 'BH009', 'BH010'],
            bottomLeft: ['BH004', 'BH003', 'BH002'],
            bottomRight: ['BH013', 'BH012', 'BH011'],
            officeRoom: 'BH001'
        },
        2: {
            type: 'balaji_upper',
            rooms: [
                'BH101', 'BH102', 'BH103', 'BH104',
                'BH105', 'BH106', 'BH107', 'BH108', 'BH109', 'BH110',
                'BH111', 'BH112', 'BH113', 'BH114'
            ],
            topLeft: ['BH104', 'BH105', 'BH106'],
            topRight: ['BH107', 'BH108', 'BH109', 'BH110'],
            bottomLeft: ['BH103', 'BH102', 'BH101'],
            bottomRight: ['BH114', 'BH113', 'BH112', 'BH111']
        },
        3: {
            type: 'balaji_upper',
            rooms: [
                'BH201', 'BH202', 'BH203', 'BH204',
                'BH205', 'BH206', 'BH207', 'BH208', 'BH209', 'BH210',
                'BH211', 'BH212', 'BH213', 'BH214'
            ],
            topLeft: ['BH204', 'BH205', 'BH206'],
            topRight: ['BH207', 'BH208', 'BH209', 'BH210'],
            bottomLeft: ['BH203', 'BH202', 'BH201'],
            bottomRight: ['BH214', 'BH213', 'BH212', 'BH211']
        },
        4: {
            type: 'balaji_upper',
            rooms: [
                'BH301', 'BH302', 'BH303', 'BH304',
                'BH305', 'BH306', 'BH307', 'BH308', 'BH309', 'BH310',
                'BH311', 'BH312', 'BH313', 'BH314'
            ],
            topLeft: ['BH304', 'BH305', 'BH306'],
            topRight: ['BH307', 'BH308', 'BH309', 'BH310'],
            bottomLeft: ['BH303', 'BH302', 'BH301'],
            bottomRight: ['BH314', 'BH313', 'BH312', 'BH311']
        }
    },
    B: {
        1: {
            type: 'national_ground',
            rooms: [
                'NH001', 'NH002', 'NH003', 'NH004', 'NH005', 'NH006', 'NH007', 'NH008', 'NH009', 'NH010',
                'NH011', 'NH012', 'NH013', 'NH014', 'NH015', 'NH016', 'NH017', 'NH018', 'NH019', 'NH020',
                'NH021', 'NH022', 'NH023', 'NH024', 'NH025', 'NH026', 'NH027', 'NH028', 'NH029', 'NH030',
                'NH031', 'NH032', 'NH033', 'NH034', 'NH035', 'NH036', 'NH037', 'NH038', 'NH039', 'NH040',
                'NH041'
            ],
            // Groups of rooms separated by corridors. Every 2 IDs = 1 row pair.
            topLeftGroups: [
                ['empty_row', 'NH039', 'NH040'],
                ['NH038', 'NH037', 'NH031', 'NH032'],
                ['NH030', 'NH027']
            ],
            topRightGroups: [
                ['NH041', 'NH036', 'NH035'],
                ['NH033', 'NH034', 'NH028', 'NH029'],
                ['NH025', 'NH026']
            ],
            bottomLeftGroups: [
                ['NH024', 'NH023'],
                ['NH022', 'NH021', 'NH016', 'NH015'],
                ['NH014', 'NH013', 'NH008', 'NH007'],
                ['NH006', 'NH005']
            ],
            bottomRightGroups: [
                ['NH020', 'NH019'],
                ['NH018', 'NH017', 'NH012', 'NH011'],
                ['NH010', 'NH009', 'NH004', 'NH003'],
                ['NH001', 'NH002']
            ],
            wideRoom: 'NH041'
        }
    },
    D: {
        1: {
            type: 'lords_ground',
            rooms: [
                'LH001', 'LH002', 'LH003', 'LH004', 'LH005', 'LH006', 'LH007', 'LH008', 'LH009', 'LH010',
                'LH011', 'LH011A', 'LH012', 'LH013', 'LH014', 'LH015', 'LH016', 'LH017', 'LH018', 'LH019', 'LH020',
                'LH021', 'LH022', 'LH023', 'LH024', 'LH025', 'LH026', 'LH027', 'LH028', 'LH029', 'LH030',
                'LH031'
            ],
            officeRoom: 'LH001',
            rightSection: ['LH022', 'LH023', 'LH024', 'LH025', 'LH026', 'LH027', 'LH028', 'LH029', 'LH030', 'LH031'],
            midSection: ['LH011A', 'LH012', 'LH013', 'LH014', 'LH015', 'LH016', 'LH017', 'LH018', 'LH019', 'LH020', 'LH021'],
            leftSection: ['LH002', 'LH003', 'LH004', 'LH005', 'LH006', 'LH007', 'LH008', 'LH009', 'LH010', 'LH011']
        },
        2: {
            type: 'lords_upper',
            rooms: [
                'LH101', 'LH102', 'LH103', 'LH104', 'LH105', 'LH106', 'LH107', 'LH108', 'LH109', 'LH110',
                'LH111', 'LH111A', 'LH112', 'LH113', 'LH114', 'LH115', 'LH116', 'LH117', 'LH118', 'LH119', 'LH120',
                'LH121', 'LH122', 'LH123', 'LH124', 'LH125', 'LH126', 'LH127', 'LH128', 'LH129', 'LH130',
                'LH131'
            ],
            rightSection: ['LH122', 'LH123', 'LH124', 'LH125', 'LH126', 'LH127', 'LH128', 'LH129', 'LH130', 'LH131'],
            midSection: ['LH111A', 'LH112', 'LH113', 'LH114', 'LH115', 'LH116', 'LH117', 'LH118', 'LH119', 'LH120', 'LH121'],
            leftSection: ['LH101', 'LH102', 'LH103', 'LH104', 'LH105', 'LH106', 'LH107', 'LH108', 'LH109', 'LH110', 'LH111']
        },
        3: {
            type: 'lords_upper',
            rooms: [
                'LH201', 'LH202', 'LH203', 'LH204', 'LH205', 'LH206', 'LH207', 'LH208', 'LH209', 'LH210',
                'LH211', 'LH211A', 'LH212', 'LH213', 'LH214', 'LH215', 'LH216', 'LH217', 'LH218', 'LH219', 'LH220',
                'LH221', 'LH222', 'LH223', 'LH224', 'LH225', 'LH226', 'LH227', 'LH228', 'LH229', 'LH230',
                'LH231'
            ],
            rightSection: ['LH222', 'LH223', 'LH224', 'LH225', 'LH226', 'LH227', 'LH228', 'LH229', 'LH230', 'LH231'],
            midSection: ['LH211A', 'LH212', 'LH213', 'LH214', 'LH215', 'LH216', 'LH217', 'LH218', 'LH219', 'LH220', 'LH221'],
            leftSection: ['LH201', 'LH202', 'LH203', 'LH204', 'LH205', 'LH206', 'LH207', 'LH208', 'LH209', 'LH210', 'LH211']
        },
        4: {
            type: 'lords_upper',
            rooms: [
                'LH301', 'LH302', 'LH303', 'LH304', 'LH305', 'LH306', 'LH307', 'LH308', 'LH309', 'LH310',
                'LH311', 'LH311A', 'LH312', 'LH313', 'LH314', 'LH315', 'LH316', 'LH317', 'LH318', 'LH319', 'LH320',
                'LH321', 'LH322', 'LH323', 'LH324', 'LH325', 'LH326', 'LH327', 'LH328', 'LH329', 'LH330',
                'LH331'
            ],
            rightSection: ['LH322', 'LH323', 'LH324', 'LH325', 'LH326', 'LH327', 'LH328', 'LH329', 'LH330', 'LH331'],
            midSection: ['LH311A', 'LH312', 'LH313', 'LH314', 'LH315', 'LH316', 'LH317', 'LH318', 'LH319', 'LH320', 'LH321'],
            leftSection: ['LH301', 'LH302', 'LH303', 'LH304', 'LH305', 'LH306', 'LH307', 'LH308', 'LH309', 'LH310', 'LH311']
        }
    }
};

// Block descriptions - updated for Balaji with correct room count
const BLOCK_INFO = {
    A: { name: 'Balaji', desc: 'Non-AC • 4 Floors • Ground: 13 Rooms • Upper: 14 Rooms each', icon: 'B' },
    B: { name: 'National', desc: 'AC • 4 Floors • Ground: 41 Rooms • Upper: 40 Rooms', icon: 'N' },
    C: { name: 'International', desc: 'AC & Non-AC • 4 Floors • 160 Rooms • 640 Beds', icon: 'I' },
    D: { name: 'Lord', desc: 'AC & Non-AC • 4 Floors • Ground: 4 Beds/Room • Upper: 5 Beds/Room', icon: 'L' },
    E: { name: 'Winners', desc: 'Non-AC • 4 Floors • 160 Rooms • 640 Beds', icon: 'WH' }
};

// ===== DATABASE =====

function initDB() {
    if (localStorage.getItem(DB_KEY)) return;
    const db = {};
    BLOCKS.forEach(block => {
        db[block] = {};
        for (let floor = 1; floor <= FLOORS_PER_BLOCK; floor++) {
            db[block][floor] = {};
            // Check for custom floor layout
            const customFloor = CUSTOM_FLOORS[block] && CUSTOM_FLOORS[block][floor];
            if (customFloor) {
                const bedCount = (customFloor.type === 'lords_upper') ? 5 : 4;
                customFloor.rooms.forEach(roomId => {
                    db[block][floor][roomId] = {
                        beds: Array(bedCount).fill(null)
                    };
                });
            } else {
                for (let room = 1; room <= ROOMS_PER_FLOOR; room++) {
                    const roomNum = `${BLOCK_ROOM_PREFIX[block]}${FLOOR_ROOM_PREFIX[floor]}${String(room).padStart(2, '0')}`;
                    db[block][floor][roomNum] = {
                        beds: [null, null, null, null]
                    };
                }
            }
        }
    });
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getDB() {
    return JSON.parse(localStorage.getItem(DB_KEY));
}

function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// ===== STATS HELPERS =====

function getBlockStats(block) {
    const db = getDB();
    let totalBeds = 0, bookedBeds = 0;
    for (let floor = 1; floor <= FLOORS_PER_BLOCK; floor++) {
        const rooms = db[block][floor];
        Object.values(rooms).forEach(room => {
            room.beds.forEach(bed => {
                totalBeds++;
                if (bed) bookedBeds++;
            });
        });
    }
    return { total: totalBeds, booked: bookedBeds, available: totalBeds - bookedBeds };
}

function getFloorStats(block, floor) {
    const db = getDB();
    const rooms = db[block][floor];
    let totalBeds = 0, bookedBeds = 0;
    Object.values(rooms).forEach(room => {
        room.beds.forEach(bed => {
            totalBeds++;
            if (bed) bookedBeds++;
        });
    });
    return { total: totalBeds, booked: bookedBeds, available: totalBeds - bookedBeds };
}

function getRoomStats(room) {
    const total = room.beds.length;
    let booked = 0;
    room.beds.forEach(bed => { if (bed) booked++; });
    return { total, booked, available: total - booked };
}

// ===== NAVIGATION STATE =====

let currentView = 'blocks';
let currentBlock = null;
let currentFloor = 1;

// ===== DOM ELEMENTS =====

const viewBlocks = document.getElementById('view-blocks');
const viewFloors = document.getElementById('view-floors');
const blocksGrid = document.getElementById('blocks-grid');
const floorTabs = document.getElementById('floor-tabs');
const roomsSection = document.getElementById('rooms-section');
const floorViewTitle = document.getElementById('floor-view-title');
const breadcrumb = document.getElementById('breadcrumb');
const headerStats = document.getElementById('header-stats');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const btnBackBlocks = document.getElementById('btn-back-blocks');
const modalClose = document.getElementById('modal-close');
const logoHome = document.getElementById('logo-home');
const toastContainer = document.getElementById('toast-container');
const searchInput = document.getElementById('global-search');
const searchResults = document.getElementById('search-results');

// Booking Modal elements
const bookingModalOverlay = document.getElementById('booking-modal-overlay');
const bookingModalClose = document.getElementById('booking-modal-close');
const bookingModalBody = document.getElementById('booking-modal-body');

// Remove unused panel references
let currentSelectedRoom = null;

// ===== RENDER BLOCKS =====

function renderBlocks() {
    currentView = 'blocks';
    currentBlock = null;
    viewBlocks.classList.add('active');
    viewFloors.classList.remove('active');
    updateBreadcrumb([{ label: 'Home', icon: 'home' }]);
    updateHeaderStats(null);

    blocksGrid.innerHTML = '';
    BLOCKS.forEach(block => {
        // Restrict based on warden's assigned hostel
        if (hostelSession && hostelSession.role === 'warden' && hostelSession.assignedHostel && hostelSession.assignedHostel !== BLOCK_INFO[block].name) {
            return;
        }

        const stats = getBlockStats(block);
        const occupancy = ((stats.booked / stats.total) * 100).toFixed(1);
        const card = document.createElement('div');
        card.className = 'block-card';
        card.dataset.block = block;
        card.innerHTML = `
            <div class="block-card-icon">${BLOCK_INFO[block].icon}</div>
            <div class="block-card-name">${BLOCK_INFO[block].name}</div>
            <div class="block-card-info">${BLOCK_INFO[block].desc}</div>
            <div class="block-card-stats">
                <div class="block-stat available">
                    <div class="block-stat-value">${stats.available}</div>
                    <div class="block-stat-label">Available</div>
                </div>
                <div class="block-stat booked">
                    <div class="block-stat-value">${stats.booked}</div>
                    <div class="block-stat-label">Booked</div>
                </div>
                <div class="block-stat total">
                    <div class="block-stat-value">${stats.total}</div>
                    <div class="block-stat-label">Total Beds</div>
                </div>
            </div>
            <div class="block-card-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${occupancy}%"></div>
                </div>
                <div class="progress-label">
                    <span>Occupancy</span>
                    <span>${occupancy}%</span>
                </div>
            </div>
        `;
        card.addEventListener('click', () => enterBlock(block));
        blocksGrid.appendChild(card);
    });
}

// ===== ENTER BLOCK =====

function enterBlock(block) {
    currentView = 'floors';
    currentBlock = block;
    currentFloor = 1;
    viewBlocks.classList.remove('active');
    viewFloors.classList.add('active');

    const blockColor = `var(--block-${block.toLowerCase()})`;
    floorViewTitle.innerHTML = `
        <span class="material-icons-round" style="color: ${blockColor}">apartment</span>
        ${BLOCK_INFO[block].name}
    `;

    renderFloorTabs();
    renderRooms();
    updateBreadcrumb([
        { label: 'Home', icon: 'home', action: () => renderBlocks() },
        { label: BLOCK_INFO[block].name, icon: 'apartment' }
    ]);
    updateHeaderStats(block);
}

// ===== FLOOR TABS =====

function renderFloorTabs() {
    floorTabs.innerHTML = '';
    for (let f = 1; f <= FLOORS_PER_BLOCK; f++) {
        const stats = getFloorStats(currentBlock, f);
        const tab = document.createElement('button');
        tab.className = `floor-tab ${f === currentFloor ? 'active' : ''}`;
        tab.innerHTML = `
            <span class="material-icons-round" style="font-size:18px">layers</span>
            ${FLOOR_NAMES[f]}
            <span class="floor-tab-count">${stats.available} free</span>
        `;
        tab.addEventListener('click', () => {
            currentFloor = f;
            closeModal();
            renderFloorTabs();
            renderRooms();
        });
        floorTabs.appendChild(tab);
    }
}

// ===== RENDER ROOMS =====

function renderRooms() {
    const db = getDB();
    const rooms = db[currentBlock][currentFloor];
    const stats = getFloorStats(currentBlock, currentFloor);

    // Check if this is a custom floor
    const customFloor = CUSTOM_FLOORS[currentBlock] && CUSTOM_FLOORS[currentBlock][currentFloor];

    if (customFloor) {
        renderCustomFloorPlan(rooms, stats, customFloor);
    } else {
        renderGenericFloor(rooms, stats);
    }

    // Re-highlight selected room if one is selected
    if (currentSelectedRoom) {
        const sel = document.querySelector(`.room-card[data-room-id="${currentSelectedRoom}"]`);
        if (sel) sel.classList.add('selected');
    }

    updateHeaderStats(currentBlock);
}

// ===== CUSTOM FLOOR PLAN RENDERER =====

function createRoomCard(roomId, rooms) {
    const room = rooms[roomId];
    const rs = getRoomStats(room);
    let statusClass = 'all-available';
    if (rs.booked === rs.total) statusClass = 'all-booked';
    else if (rs.booked > 0) statusClass = 'partial';

    const card = document.createElement('div');
    card.className = `room-card ${statusClass}`;
    card.dataset.roomId = roomId;
    card.innerHTML = `
        <div class="room-number">${roomId}</div>
        <div class="room-beds-indicator">
            ${room.beds.map(bed =>
        `<div class="bed-dot ${bed ? 'booked' : 'available'}"></div>`
    ).join('')}
        </div>
    `;
    card.addEventListener('click', () => openRoomModal(roomId));
    return card;
}

function renderCustomFloorPlan(rooms, stats, customFloor) {
    if (customFloor.type === 'balaji_ground') {
        renderBalajiGroundFloorPlan(rooms, stats, customFloor);
    } else if (customFloor.type === 'balaji_upper') {
        renderBalajiUpperFloorPlan(rooms, stats, customFloor);
    } else if (customFloor.type === 'lords_ground') {
        renderLordsGroundFloorPlan(rooms, stats, customFloor);
    } else if (customFloor.type === 'lords_upper') {
        renderLordsUpperFloorPlan(rooms, stats, customFloor);
    } else if (customFloor.type === 'national_ground') {
        renderNationalGroundFloorPlan(rooms, stats, customFloor);
    } else {
        // Fallback for unknown custom floor types, or if 'upper' is a generic type
        // The original code had a specific 'upper' type, so we'll keep that logic
        // but integrate it into this if/else if structure.
        // If 'upper' is meant to be a generic type for all upper floors,
        // then renderUpperFloorPlan should be called here.
        // For now, assuming 'upper' was a specific type like 'balaji_upper'.
        // If it's a generic 'upper', the instruction implies adding specific ones.
        // Let's assume the original 'upper' was a specific type that got replaced.
        // If not, this else block might need renderUpperFloorPlan(rooms, stats, customFloor);
        renderGenericFloor(rooms, stats); // Or handle as a generic custom floor if no specific renderer
    }
}

// ===== BALAJI GROUND FLOOR RENDERER =====
function renderBalajiGroundFloorPlan(rooms, stats, customFloor) {
    const totalRooms = 13; // Ground floor

    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">door_front</span>
                <span>Entry Gate</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">business</span>
                <span>Office Room</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Staircase</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>

        <div class="floor-plan-container">
            <div class="floor-plan-h">
                <!-- TOP ROW: BH005, BH006, BH007 | Staircase | BH008, BH009, BH010 -->
                <div class="fp-top-row">
                    <div class="fp-rooms-row" id="fp-top-left"></div>
                    <div class="fp-feature staircase">
                        <span class="material-icons-round">stairs</span>
                        <span>Steps for<br>1st Floor</span>
                        <div class="staircase-visual">
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                        </div>
                    </div>
                    <div class="fp-rooms-row" id="fp-top-right"></div>
                </div>

                <!-- DOOR INDICATORS - Top rooms -->
                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-top-left"></div>
                    <div class="fp-doors-spacer"></div>
                    <div class="fp-doors-group" id="fp-doors-top-right"></div>
                </div>

                <!-- CORRIDOR -->
                <div class="fp-corridor-h">
                    <div class="corridor-label-h">
                        <span class="material-icons-round">straighten</span>
                        CORRIDOR
                    </div>
                </div>

                <!-- DOOR INDICATORS - Bottom rooms -->
                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-bottom-left"></div>
                    <div class="fp-doors-spacer-bottom"></div>
                    <div class="fp-doors-group" id="fp-doors-bottom-right"></div>
                </div>

                <!-- BOTTOM ROW: BH004, BH003, BH002 | Entry Gate | BH001(Office), BH013, BH012, BH011 -->
                <div class="fp-bottom-row">
                    <div class="fp-rooms-row" id="fp-bottom-left"></div>
                    <div class="fp-feature entry-gate">
                        <span class="material-icons-round">door_front</span>
                        <span>Entry<br>Gate</span>
                        <div class="gate-arrow">
                            <span class="material-icons-round">south</span>
                            <small>Gates</small>
                        </div>
                    </div>
                    <div class="fp-rooms-row" id="fp-bottom-right-section"></div>
                </div>
            </div>
        </div>
    `;

    const topLeft = document.getElementById('fp-top-left');
    const topRight = document.getElementById('fp-top-right');
    const bottomLeft = document.getElementById('fp-bottom-left');
    const bottomRightSection = document.getElementById('fp-bottom-right-section');
    const doorsTopLeft = document.getElementById('fp-doors-top-left');
    const doorsTopRight = document.getElementById('fp-doors-top-right');
    const doorsBottomLeft = document.getElementById('fp-doors-bottom-left');
    const doorsBottomRight = document.getElementById('fp-doors-bottom-right');

    const leftTopRooms = customFloor.topLeft || ['BH005', 'BH006', 'BH007'];
    const rightTopRooms = customFloor.topRight || ['BH008', 'BH009', 'BH010'];
    const leftBottomRooms = customFloor.bottomLeft || ['BH004', 'BH003', 'BH002'];
    const rightBottomRooms = customFloor.bottomRight || ['BH013', 'BH012', 'BH011'];
    const officeId = customFloor.officeRoom || 'BH001';

    leftTopRooms.forEach(roomId => {
        topLeft.appendChild(createRoomCard(roomId, rooms));
        doorsTopLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    rightTopRooms.forEach(roomId => {
        topRight.appendChild(createRoomCard(roomId, rooms));
        doorsTopRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    leftBottomRooms.forEach(roomId => {
        bottomLeft.appendChild(createRoomCard(roomId, rooms));
        doorsBottomLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    // Office
    const officeDiv = document.createElement('div');
    officeDiv.className = 'fp-office-cell';
    officeDiv.innerHTML = `
        <span class="material-icons-round">business</span>
        <div class="fp-office-label">${officeId}</div>
        <div class="fp-office-sub">Office Room</div>
    `;
    bottomRightSection.appendChild(officeDiv);
    doorsBottomRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;

    rightBottomRooms.forEach(roomId => {
        bottomRightSection.appendChild(createRoomCard(roomId, rooms));
        doorsBottomRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });
}

// ===== BALAJI UPPER FLOOR RENDERER =====
function renderBalajiUpperFloorPlan(rooms, stats, customFloor) {
    const totalRooms = 14;

    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Staircase</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>

        <div class="floor-plan-container">
            <div class="floor-plan-h">
                <!-- TOP ROW -->
                <div class="fp-top-row">
                    <div class="fp-rooms-row" id="fp-top-left"></div>
                    <div class="fp-feature staircase">
                        <span class="material-icons-round">stairs</span>
                        <span>Step for<br>2nd & 3rd<br>Floor</span>
                        <div class="staircase-visual">
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                        </div>
                    </div>
                    <div class="fp-rooms-row" id="fp-top-right"></div>
                </div>

                <!-- DOOR INDICATORS - Top rooms -->
                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-top-left"></div>
                    <div class="fp-doors-spacer"></div>
                    <div class="fp-doors-group" id="fp-doors-top-right"></div>
                </div>

                <!-- CORRIDOR -->
                <div class="fp-corridor-h">
                    <div class="corridor-label-h">
                        <span class="material-icons-round">straighten</span>
                        CORRIDOR
                    </div>
                </div>

                <!-- DOOR INDICATORS - Bottom rooms -->
                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-bottom-left"></div>
                    <div class="fp-doors-spacer-bottom"></div>
                    <div class="fp-doors-group" id="fp-doors-bottom-right"></div>
                </div>

                <!-- BOTTOM ROW -->
                <div class="fp-bottom-row">
                    <div class="fp-rooms-row" id="fp-bottom-left"></div>
                    <!-- Empty space for corridor / open area -->
                    <div class="fp-feature entry-gate" style="visibility: hidden">
                    </div>
                    <div class="fp-rooms-row" id="fp-bottom-right-section"></div>
                </div>
            </div>
        </div>
    `;

    const topLeft = document.getElementById('fp-top-left');
    const topRight = document.getElementById('fp-top-right');
    const bottomLeft = document.getElementById('fp-bottom-left');
    const bottomRightSection = document.getElementById('fp-bottom-right-section');
    const doorsTopLeft = document.getElementById('fp-doors-top-left');
    const doorsTopRight = document.getElementById('fp-doors-top-right');
    const doorsBottomLeft = document.getElementById('fp-doors-bottom-left');
    const doorsBottomRight = document.getElementById('fp-doors-bottom-right');

    const leftTopRooms = customFloor.topLeft || [];
    const rightTopRooms = customFloor.topRight || [];
    const leftBottomRooms = customFloor.bottomLeft || [];
    const rightBottomRooms = customFloor.bottomRight || [];

    leftTopRooms.forEach(roomId => {
        topLeft.appendChild(createRoomCard(roomId, rooms));
        doorsTopLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    rightTopRooms.forEach(roomId => {
        topRight.appendChild(createRoomCard(roomId, rooms));
        doorsTopRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    leftBottomRooms.forEach(roomId => {
        bottomLeft.appendChild(createRoomCard(roomId, rooms));
        doorsBottomLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    rightBottomRooms.forEach(roomId => {
        bottomRightSection.appendChild(createRoomCard(roomId, rooms));
        doorsBottomRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });
}

// ===== LORDS GROUND FLOOR PLAN RENDERER =====

function renderLordsGroundFloorPlan(rooms, stats, customFloor) {
    const totalRooms = Object.keys(rooms).length;

    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">door_front</span>
                <span>Entry Gate</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">business</span>
                <span>Office Room</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Staircase</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>

        <div class="floor-plan-container">
            <div class="floor-plan-h">
                <div class="fp-top-row">
                    <div class="fp-rooms-row" id="fp-top-left"></div>
                    <div class="fp-feature staircase">
                        <span class="material-icons-round">stairs</span>
                        <span>Steps for<br>1st Floor</span>
                        <div class="staircase-visual">
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                        </div>
                    </div>
                    <div class="fp-rooms-row" id="fp-top-right"></div>
                </div>

                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-top-left"></div>
                    <div class="fp-doors-spacer"></div>
                    <div class="fp-doors-group" id="fp-doors-top-right"></div>
                </div>

                <div class="fp-corridor-h">
                    <div class="corridor-label-h">
                        <span class="material-icons-round">straighten</span>
                        CORRIDOR
                    </div>
                </div>

                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-bottom-left"></div>
                    <div class="fp-doors-spacer-bottom"></div>
                    <div class="fp-doors-group" id="fp-doors-bottom-right"></div>
                </div>

                <div class="fp-bottom-row">
                    <div class="fp-rooms-row" id="fp-bottom-left"></div>
                    <div class="fp-feature entry-gate">
                        <span class="material-icons-round">door_front</span>
                        <span>Entry<br>Gate</span>
                        <div class="gate-arrow">
                            <span class="material-icons-round">south</span>
                            <small>Gates</small>
                        </div>
                    </div>
                    <div class="fp-rooms-row" id="fp-bottom-right-section"></div>
                </div>
            </div>
        </div>
    `;

    const topLeft = document.getElementById('fp-top-left');
    const topRight = document.getElementById('fp-top-right');
    const bottomLeft = document.getElementById('fp-bottom-left');
    const bottomRightSection = document.getElementById('fp-bottom-right-section');
    const doorsTopLeft = document.getElementById('fp-doors-top-left');
    const doorsTopRight = document.getElementById('fp-doors-top-right');
    const doorsBottomLeft = document.getElementById('fp-doors-bottom-left');
    const doorsBottomRight = document.getElementById('fp-doors-bottom-right');

    customFloor.topLeft.forEach(roomId => {
        topLeft.appendChild(createRoomCard(roomId, rooms));
        doorsTopLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    customFloor.topRight.forEach(roomId => {
        topRight.appendChild(createRoomCard(roomId, rooms));
        doorsTopRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    customFloor.bottomLeft.forEach(roomId => {
        bottomLeft.appendChild(createRoomCard(roomId, rooms));
        doorsBottomLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    const officeDiv = document.createElement('div');
    officeDiv.className = 'fp-office-cell';
    officeDiv.innerHTML = `
        <span class="material-icons-round">business</span>
        <div class="fp-office-label">BH001</div>
        <div class="fp-office-sub">Office Room</div>
    `;
    bottomRightSection.appendChild(officeDiv);
    doorsBottomRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;

    customFloor.bottomRight.forEach(roomId => {
        bottomRightSection.appendChild(createRoomCard(roomId, rooms));
        doorsBottomRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });
}

// ===== UPPER FLOOR PLAN RENDERER =====

function renderUpperFloorPlan(rooms, stats, customFloor) {
    const totalRooms = Object.keys(rooms).length;

    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Staircase</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>

        <div class="floor-plan-container">
            <div class="floor-plan-h">
                <!-- TOP ROW -->
                <div class="fp-top-row">
                    <div class="fp-rooms-row" id="fp-top-left"></div>
                    <div class="fp-feature staircase">
                        <span class="material-icons-round">stairs</span>
                        <span>Steps for<br>2nd & 3rd<br>Floor</span>
                        <div class="staircase-visual">
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                            <div class="stair"></div>
                        </div>
                    </div>
                    <div class="fp-rooms-row" id="fp-top-right"></div>
                </div>

                <!-- DOOR INDICATORS - Top -->
                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-top-left"></div>
                    <div class="fp-doors-spacer"></div>
                    <div class="fp-doors-group" id="fp-doors-top-right"></div>
                </div>

                <!-- CORRIDOR -->
                <div class="fp-corridor-h">
                    <div class="corridor-label-h">
                        <span class="material-icons-round">straighten</span>
                        CORRIDOR
                    </div>
                </div>

                <!-- DOOR INDICATORS - Bottom -->
                <div class="fp-doors-row">
                    <div class="fp-doors-group" id="fp-doors-bottom-left"></div>
                    <div class="fp-doors-spacer-bottom"></div>
                    <div class="fp-doors-group" id="fp-doors-bottom-right"></div>
                </div>

                <!-- BOTTOM ROW -->
                <div class="fp-bottom-row">
                    <div class="fp-rooms-row" id="fp-bottom-left"></div>
                    <div class="fp-feature corridor-gap">
                        <span class="material-icons-round">straighten</span>
                        <span>Corridor</span>
                    </div>
                    <div class="fp-rooms-row" id="fp-bottom-right-section"></div>
                </div>
            </div>
        </div>
    `;

    const topLeft = document.getElementById('fp-top-left');
    const topRight = document.getElementById('fp-top-right');
    const bottomLeft = document.getElementById('fp-bottom-left');
    const bottomRightSection = document.getElementById('fp-bottom-right-section');
    const doorsTopLeft = document.getElementById('fp-doors-top-left');
    const doorsTopRight = document.getElementById('fp-doors-top-right');
    const doorsBottomLeft = document.getElementById('fp-doors-bottom-left');
    const doorsBottomRight = document.getElementById('fp-doors-bottom-right');

    // Top-left rooms
    customFloor.topLeft.forEach(roomId => {
        topLeft.appendChild(createRoomCard(roomId, rooms));
        doorsTopLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    // Top-right rooms
    customFloor.topRight.forEach(roomId => {
        topRight.appendChild(createRoomCard(roomId, rooms));
        doorsTopRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    // Bottom-left rooms
    customFloor.bottomLeft.forEach(roomId => {
        bottomLeft.appendChild(createRoomCard(roomId, rooms));
        doorsBottomLeft.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });

    // Bottom-right rooms
    customFloor.bottomRight.forEach(roomId => {
        bottomRightSection.appendChild(createRoomCard(roomId, rooms));
        doorsBottomRight.innerHTML += `<div class="fp-door"><span class="material-icons-round">sensor_door</span><small>Door</small></div>`;
    });
}

function renderGenericFloor(rooms, stats) {
    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Rooms
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>
        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>
        <div class="rooms-grid" id="rooms-grid-container"></div>
    `;

    const grid = document.getElementById('rooms-grid-container');
    const sortedRooms = Object.keys(rooms).sort((a, b) => {
        const numA = parseInt(a.slice(-2));
        const numB = parseInt(b.slice(-2));
        return numA - numB;
    });

    sortedRooms.forEach(roomId => {
        grid.appendChild(createRoomCard(roomId, rooms));
    });
}

// ===== LORD'S GROUND FLOOR PLAN RENDERER =====

function renderLordsGroundFloorPlan(rooms, stats, customFloor) {
    const totalRooms = Object.keys(rooms).length;

    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">door_front</span>
                <span>Entry Gate</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">business</span>
                <span>Office Room</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Staircase (2)</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>

        <div class="floor-plan-container lords-container">
            <div class="lords-scroll-wrapper">
                <div class="lords-floor-plan-h">
                    <div class="lp-entry-gate">
                        <div class="lp-entry-gate-text">Entry gate</div>
                        <span class="material-icons-round arrow">east</span>
                    </div>

                    <div class="lp-office-section">
                        <div class="lp-door-indicator" style="bottom: -20px; left: 10px;">
                            <small>Door</small>
                        </div>
                        <div class="lp-door-indicator" style="bottom: -20px; right: 10px;">
                            <small>Door</small>
                        </div>
                        <div class="lp-office-room">
                            <span class="material-icons-round" style="color:var(--blue); font-size:24px; margin-bottom:8px">business</span>
                            <strong>LH001</strong>
                            <small>Office<br>Room</small>
                        </div>
                    </div>

                    <div class="lp-rooms-row" id="lp-left-section"></div>
                    
                    <div class="lp-feature lp-staircase">
                        <span class="material-icons-round">stairs</span>
                        <span class="lp-staircase-text">Stair for<br>1st floor</span>
                    </div>

                    <div class="lp-rooms-row" id="lp-mid-section"></div>

                    <div class="lp-feature lp-staircase">
                        <span class="material-icons-round">stairs</span>
                        <span class="lp-staircase-text">Stair for<br>1st floor</span>
                    </div>

                    <div class="lp-rooms-row" id="lp-right-section"></div>
                </div>

                <div class="lords-corridor-bottom">
                    <div class="lords-dashed-line"></div>
                    <div class="lords-corridor-text">CORRIDOR</div>
                    <div class="lords-dashed-line"></div>
                </div>
            </div>
        </div>
    `;

    const leftSection = document.getElementById('lp-left-section');
    const midSection = document.getElementById('lp-mid-section');
    const rightSection = document.getElementById('lp-right-section');

    const appendRoomWithDoor = (section, roomId) => {
        const card = createRoomCard(roomId, rooms);
        card.style.position = 'relative'; // Ensure relative positioning for child overlay

        const door = document.createElement('div');
        door.className = 'lp-room-door';
        door.textContent = 'Door';
        card.appendChild(door);

        section.appendChild(card);
    };

    customFloor.leftSection.forEach(roomId => {
        appendRoomWithDoor(leftSection, roomId);
    });

    customFloor.midSection.forEach(roomId => {
        appendRoomWithDoor(midSection, roomId);
    });

    customFloor.rightSection.forEach(roomId => {
        appendRoomWithDoor(rightSection, roomId);
    });
}

// ===== LORD'S UPPER FLOORS PLAN RENDERER =====

function renderLordsUpperFloorPlan(rooms, stats, customFloor) {
    const totalRooms = Object.keys(rooms).length;

    roomsSection.innerHTML = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Staircase (2)</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item">
                <div class="legend-dot all-free"></div>
                <span>All beds free</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot partial"></div>
                <span>Partially booked</span>
            </div>
            <div class="legend-item">
                <div class="legend-dot full"></div>
                <span>Fully booked</span>
            </div>
        </div>

        <div class="floor-plan-container lords-container">
            <div class="lords-scroll-wrapper">
                <div class="lords-floor-plan-h">
                    <div class="lp-rooms-row" id="lp-left-section"></div>
                    
                    <div class="lp-feature lp-staircase">
                        <span class="material-icons-round">stairs</span>
                        <span class="lp-staircase-text">Stair</span>
                    </div>

                    <div class="lp-rooms-row" id="lp-mid-section"></div>

                    <div class="lp-feature lp-staircase">
                        <span class="material-icons-round">stairs</span>
                        <span class="lp-staircase-text">Stair</span>
                    </div>

                    <div class="lp-rooms-row" id="lp-right-section"></div>
                </div>

                <div class="lords-corridor-bottom">
                    <div class="lords-dashed-line"></div>
                    <div class="lords-corridor-text">CORRIDOR</div>
                    <div class="lords-dashed-line"></div>
                </div>
            </div>
        </div>
    `;

    const leftSection = document.getElementById('lp-left-section');
    const midSection = document.getElementById('lp-mid-section');
    const rightSection = document.getElementById('lp-right-section');

    const appendRoomWithDoor = (section, roomId) => {
        const card = createRoomCard(roomId, rooms);
        card.style.position = 'relative';

        const door = document.createElement('div');
        door.className = 'lp-room-door';
        door.textContent = 'Door';
        card.appendChild(door);

        section.appendChild(card);
    };

    customFloor.leftSection.forEach(roomId => {
        appendRoomWithDoor(leftSection, roomId);
    });

    customFloor.midSection.forEach(roomId => {
        appendRoomWithDoor(midSection, roomId);
    });

    customFloor.rightSection.forEach(roomId => {
        appendRoomWithDoor(rightSection, roomId);
    });
}

// ===== NATIONAL GROUND FLOOR PLAN RENDERER =====

function renderNationalGroundFloorPlan(rooms, stats, customFloor) {
    const totalRooms = Object.keys(rooms).length;

    // Build rows from a group array (handling wideRoom individually)
    function buildRows(group) {
        const rows = [];
        let i = 0;
        while (i < group.length) {
            if (group[i] === 'empty_row') {
                rows.push([]);
                i++;
            } else if (group[i] === customFloor.wideRoom) {
                rows.push([group[i]]);
                i++;
            } else {
                rows.push(group.slice(i, i + 2));
                i += 2;
            }
        }
        return rows;
    }

    // Render a half (top or bottom) with grouped sections & corridors
    function renderHalf(leftGroups, rightGroups) {
        let h = '';
        const maxGroups = Math.max(leftGroups.length, rightGroups.length);
        for (let g = 0; g < maxGroups; g++) {
            // Add corridor divider between groups (not before the first)
            if (g > 0) {
                h += `
                <div class="nat-corridor-divider">
                    <div class="nat-corridor-line">— Corridor —</div>
                </div>`;
            }

            const leftGroup = leftGroups[g] || [];
            const rightGroup = rightGroups[g] || [];
            const leftRows = buildRows(leftGroup);
            const rightRows = buildRows(rightGroup);
            const maxRows = Math.max(leftRows.length, rightRows.length);

            for (let r = 0; r < maxRows; r++) {
                const lRow = leftRows[r] || [];
                const rRow = rightRows[r] || [];
                h += `<div class="nat-row">`;
                h += `<div class="nat-wing">`;
                if (lRow.length === 0) {
                    h += `<div class="nat-cell nat-empty"></div><div class="nat-cell nat-empty"></div>`;
                } else {
                    lRow.forEach(id => { h += createNatRoomCell(id, rooms); });
                }
                h += `</div>`;
                h += `<div class="nat-corridor-gap"></div>`;
                h += `<div class="nat-wing">`;
                if (rRow.length === 1 && rRow[0] === customFloor.wideRoom) {
                    h += createNatRoomCell(rRow[0], rooms, true);
                } else if (rRow.length === 0) {
                    h += `<div class="nat-cell nat-empty"></div><div class="nat-cell nat-empty"></div>`;
                } else {
                    rRow.forEach(id => { h += createNatRoomCell(id, rooms); });
                }
                h += `</div>`;
                h += `</div>`;
            }
        }
        return h;
    }

    let html = `
        <div class="rooms-floor-header">
            <div class="rooms-floor-title">
                <span class="material-icons-round">meeting_room</span>
                ${FLOOR_NAMES[currentFloor]} — Floor Plan
            </div>
            <div class="rooms-floor-stats">
                <div class="rooms-floor-stat">
                    <div class="dot green"></div>
                    <span>${stats.available} Available</span>
                </div>
                <div class="rooms-floor-stat">
                    <div class="dot red"></div>
                    <span>${stats.booked} Booked</span>
                </div>
            </div>
        </div>

        <div class="floor-features">
            <div class="feature-badge">
                <span class="material-icons-round">meeting_room</span>
                <span>${totalRooms} Rooms</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">door_front</span>
                <span>Entry Gate</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">business</span>
                <span>Office</span>
            </div>
            <div class="feature-badge">
                <span class="material-icons-round">stairs</span>
                <span>Stairs ×2</span>
            </div>
        </div>

        <div class="room-legend">
            <div class="legend-item"><div class="legend-dot all-free"></div><span>All beds free</span></div>
            <div class="legend-item"><div class="legend-dot partial"></div><span>Partially booked</span></div>
            <div class="legend-item"><div class="legend-dot full"></div><span>Fully booked</span></div>
        </div>

        <div class="floor-plan-container">
            <div class="national-fp">
    `;

    // === TOP HALF (above main corridor) ===
    html += `<div class="nat-corridor-top-label">
        <div class="nat-corridor-line">— Corridor —</div>
    </div>`;
    html += `<div class="nat-section">`;
    html += renderHalf(customFloor.topLeftGroups, customFloor.topRightGroups);
    html += `</div>`;

    // === MAIN CORRIDOR (central gap) ===
    html += `
        <div class="nat-main-corridor">
            <div class="nat-corridor-divider">
                <div class="nat-row" style="margin: 8px 0; min-height: 60px;">
                    <div class="nat-wing">
                         <div class="nat-feature-cell" style="flex: 1;">
                            <span class="material-icons-round">stairs</span>
                            <span>Stairs for 1st Floor</span>
                        </div>
                    </div>
                    <div class="nat-corridor-gap"></div>
                    <div class="nat-wing">
                        <div class="nat-corridor-line nat-main-label" style="flex: 1;">
                            <span class="material-icons-round">straighten</span>
                            CORRIDOR
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // === BOTTOM HALF (below main corridor, toward entry) ===
    html += `<div class="nat-section">`;
    html += renderHalf(customFloor.bottomLeftGroups, customFloor.bottomRightGroups);
    html += `</div>`;

    // === BOTTOM FEATURES (stairs, office, entry) ===
    html += `
        <div class="nat-corridor-divider">
            <div class="nat-corridor-line">— Corridor —</div>
        </div>
        <div class="nat-row" style="margin-top: 4px;">
            <div class="nat-wing" style="flex-direction: column;">
                <div class="nat-feature-cell nat-empty-space" style="flex: 1;">
                    <span>Empty Space</span>
                </div>
                <div class="nat-feature-cell" style="flex: 1;">
                    <span class="material-icons-round">stairs</span>
                    <span>Stairs for 1st Floor</span>
                </div>
            </div>
            <div class="nat-corridor-gap" style="display: flex; flex-direction: column; justify-content: flex-end; padding-bottom: 8px;">
                <div class="nat-entry-gate">
                    <span class="material-icons-round">door_front</span>
                    <span>Entry Gate</span>
                </div>
            </div>
            <div class="nat-wing" style="flex-direction: column;">
                <div class="nat-feature-cell" style="flex: 1;">
                    <span class="material-icons-round">stairs</span>
                    <span>Stairs for 1st Floor</span>
                </div>
                <div class="nat-feature-cell nat-office" style="flex: 1;">
                    <span class="material-icons-round">business</span>
                    <span>Office</span>
                </div>
            </div>
        </div>
    `;

    html += `</div></div>`;

    roomsSection.innerHTML = html;

    // Add click listeners for room cards
    roomsSection.querySelectorAll('.nat-cell.room-card').forEach(card => {
        card.addEventListener('click', () => openRoomModal(card.dataset.roomId));
    });
}

function createNatRoomCell(roomId, rooms, wide) {
    const room = rooms[roomId];
    const rs = getRoomStats(room);
    let statusClass = 'all-available';
    if (rs.booked === rs.total) statusClass = 'all-booked';
    else if (rs.booked > 0) statusClass = 'partial';

    return `
        <div class="nat-cell ${statusClass} ${wide ? 'nat-wide' : ''} room-card" data-room-id="${roomId}">
            <div class="room-number">${roomId}</div>
            <div class="room-beds-indicator">
                ${room.beds.map(bed =>
        `<div class="bed-dot ${bed ? 'booked' : 'available'}"></div>`
    ).join('')}
            </div>
            <div class="nat-room-door">Door</div>
        </div>
    `;
}

// ===== ROOM MODAL =====

function openRoomModal(roomId) {
    const db = getDB();
    const room = db[currentBlock][currentFloor][roomId];
    const rs = getRoomStats(room);
    currentSelectedRoom = roomId;

    // Highlight selected room card
    document.querySelectorAll('.room-card').forEach(c => c.classList.remove('selected'));
    const selectedCard = document.querySelector(`.room-card[data-room-id="${roomId}"]`);
    if (selectedCard) selectedCard.classList.add('selected');

    modalTitle.innerHTML = `
        <span class="material-icons-round" style="color: var(--accent-1)">bed</span>
            Room ${roomId}
    <span style="font-size:12px; color: var(--text-muted); font-weight:400; margin-left:4px;">
        ${rs.available}/${rs.total} free
    </span>
    `;

    // ===== BALAJI HOSTEL: Officials-only room planner =====
    const isOfficial = hostelSession && (hostelSession.role === 'warden' || hostelSession.role === 'official');
    if (currentBlock === 'A' && !isOfficial) {
        // Students cannot view Balaji room planner
        modalBody.innerHTML = `
            <div class="restricted-access">
                <div class="restricted-icon">
                    <span class="material-icons-round">lock</span>
                </div>
                <h3>Officials Access Only</h3>
                <p>The detailed room planner for <strong>Balaji Hostel</strong> is restricted to hostel officials and wardens.</p>
                <div class="restricted-room-summary">
                    <div class="restricted-stat">
                        <span class="material-icons-round" style="color: var(--green); font-size:18px;">check_circle</span>
                        <span><strong>${rs.available}</strong> beds available</span>
                    </div>
                    <div class="restricted-stat">
                        <span class="material-icons-round" style="color: var(--red); font-size:18px;">cancel</span>
                        <span><strong>${rs.booked}</strong> beds booked</span>
                    </div>
                </div>
                <p style="font-size:12px; color: var(--text-muted); margin-top:16px;">Please contact the hostel warden for booking requests.</p>
            </div>
        `;
        modalOverlay.classList.add('active');
        return;
    }
    // ===== LORD HOSTEL UPPER FLOORS: 5-bed room planner =====
    const customFloor = CUSTOM_FLOORS[currentBlock] && CUSTOM_FLOORS[currentBlock][currentFloor];
    const isLordUpper = customFloor && customFloor.type === 'lords_upper';

    if (isLordUpper) {
        let layoutHTML = `
        <div class="room-planner-container lord-room">
            <h3 class="rp-title">HOSTEL ROOM PLANNER (Lord Layout — 5 Beds)</h3>
            <div class="rp-wrapper">
                <div class="rp-canvas lord-canvas">
                    <!-- Washrooms at top -->
                    <div class="lord-washrooms">
                        <div class="lord-washroom-box">Washroom 1</div>
                        <div class="lord-washroom-box">Washroom 2</div>
                    </div>

                    <!-- Sinks & Doors row -->
                    <div class="lord-sinks-row">
                        <div class="lord-door-label">Door</div>
                        <div class="lord-sinks">
                            <div class="lord-sink-box">Sink 1</div>
                            <div class="lord-sink-box">Sink 2</div>
                        </div>
                        <div class="lord-door-label">Door</div>
                    </div>

                    <!-- Main area: beds on left, almirahs on right -->
                    <div class="lord-main-area">
                        <div class="lord-beds-column">
        `;

        // Render 5 beds top-to-bottom (Bed 5 at top per blueprint)
        const bedOrder = [4, 3, 2, 1, 0]; // Bed5, Bed4, Bed3, Bed2, Bed1
        bedOrder.forEach(index => {
            const bed = room.beds[index];
            if (bed) {
                layoutHTML += `
                    <div class="lord-bed lord-booked">
                        <div class="lord-bed-inner">
                            <strong>Bed ${index + 1}</strong>
                            <div class="truncate">${bed.name}</div>
                            <div class="truncate" style="color:#166534">${bed.studentId}</div>
                        </div>
                        ${hostelSession && (hostelSession.role === 'warden' || hostelSession.role === 'official') ? `<span class="material-icons-round btn-cancel-booking-sm btn-cancel-booking" data-room="${roomId}" data-bed="${index}" title="Cancel Booking">close</span>` : ''}
                    </div>
                `;
            } else {
                layoutHTML += `
                    <div class="lord-bed lord-available" data-bed-index="${index}">
                        <div class="lord-bed-inner">
                            <strong>Bed ${index + 1}</strong>
                            <span>Available</span>
                        </div>
                    </div>
                `;
            }
        });

        const isStudent = hostelSession && hostelSession.role === 'student';
        layoutHTML += `
                        </div>
                        <div class="lord-almirahs-column">
                            <div class="lord-almirah">1</div>
                            <div class="lord-almirah">2</div>
                            <div class="lord-almirah">3</div>
                            <div class="lord-almirah">4</div>
                            <div class="lord-almirah">5</div>
                            <div class="lord-almirah-label">Almirahs</div>
                        </div>
                    </div>

                    <!-- Bottom door -->
                    <div class="lord-bottom-door">
                        <div class="lord-door-label">Door</div>
                    </div>
                </div>
            </div>
            <div class="rp-note" style="position:relative; text-align:center; padding:8px; font-size:11px; color:#475569;">
                ${isStudent ? 'View Only Mode' : 'Click an available bed to book.'}
            </div>
        </div>
        `;

        modalBody.innerHTML = layoutHTML;
        modalOverlay.classList.add('active');

        if (!hostelSession || hostelSession.role === 'warden' || hostelSession.role === 'official') {
            modalBody.querySelectorAll('.lord-bed.lord-available').forEach(card => {
                card.addEventListener('click', () => {
                    const bedIndex = card.dataset.bedIndex;
                    openBookingModal(roomId, parseInt(bedIndex));
                });
            });
        } else {
            modalBody.querySelectorAll('.lord-bed.lord-available').forEach(card => {
                card.style.cursor = 'default';
                card.style.opacity = '0.7';
            });
        }

        modalBody.querySelectorAll('.btn-cancel-booking').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const rId = btn.dataset.room;
                const bIdx = parseInt(btn.dataset.bed);
                cancelBooking(rId, bIdx);
            });
        });
        return;
    }

    // ===== DEFAULT ROOM PLANNER (Balaji / Generic) =====
    let layoutHTML = `
        <div class="room-planner-container ${currentBlock === 'A' ? 'balaji-room' : ''}">
            <h3 class="rp-title">HOSTEL ROOM PLANNER ${currentBlock === 'A' ? '(Balaji Layout)' : ''}</h3>
            <div class="rp-wrapper">
                <div class="rp-dim-top"><span>24 FT</span></div>
                <div class="rp-dim-left"><span>16 FT</span></div>
                <div class="rp-canvas">
                    <!-- Windows -->
                    <div class="rp-window" style="left: 15%;"></div>
                    <div class="rp-window-label" style="left: 15%;">Window 1</div>
                    <div class="rp-window" style="left: 45%;"></div>
                    <div class="rp-window-label" style="left: 45%;">Window 2</div>

                    <!-- Study Table -->
                    <div class="rp-study-area">
                        <div class="rp-table"><span>Study Table</span></div>
                        <div class="rp-chair-wrapper">
                            <div class="rp-chair-base"></div>
                            <div class="rp-chair-arm left"></div>
                            <div class="rp-chair-arm right"></div>
                        </div>
                    </div>

                    <!-- Almirahs -->
                    <div class="rp-almirahs">
                        <div class="rp-almirah-group">
                            <div class="rp-almirah"><div class="line"></div></div>
                            <span>Almirah 1</span>
                        </div>
                        <div class="rp-almirah-group">
                            <div class="rp-almirah"><div class="line"></div></div>
                            <span>Almirah 2</span>
                        </div>
                        <div class="rp-almirah-group">
                            <div class="rp-almirah"><div class="line"></div></div>
                            <span>Almirah 3</span>
                        </div>
                        <div class="rp-almirah-group">
                            <div class="rp-almirah"><div class="line"></div></div>
                            <span>Almirah 4</span>
                        </div>
                    </div>

                    <!-- Washrooms -->
                    <div class="rp-washrooms">
                        <div class="rp-washroom-box">
                            Washroom
                            <br>1
                            <div class="rp-w-door rp-w-door-1">
                                <div class="arc"></div>
                            </div>
                        </div>
                        <div class="rp-washroom-box">
                            Washroom
                            <br>2
                            <div class="rp-w-door rp-w-door-2">
                                <div class="arc"></div>
                            </div>
                            <div class="rp-w-door-lbl lbl-2">
                                <span class="material-icons-round" style="font-size:10px;">vpn_key</span>
                            </div>
                        </div>
                    </div>

                    <!-- Sinks -->
                    <div class="rp-sinks">
                        <div class="rp-sink-counter">
                            <div class="rp-sink"><div class="faucet"></div></div>
                            <div class="rp-sink"><div class="faucet"></div></div>
                        </div>
                        <span>Sinks 1 &amp; 2<br>(Outside)</span>
                    </div>

                    <!-- Main Door -->
                    <div class="rp-main-door-arc"></div>
                    <div class="rp-main-door-lbl">Door</div>

                    <!-- Beds -->
                    <div class="rp-beds-container">
    `;

    room.beds.forEach((bed, index) => {
        if (bed) {
            layoutHTML += `
                <div class="rp-bed rp-booked">
                    <div class="rp-bed-pillow"></div>
                    <div class="rp-bed-blanket"></div>
                    <div class="rp-bed-info">
                        <strong>Bed ${index + 1}</strong>
                        <div class="truncate">${bed.name}</div>
                        <div class="truncate" style="color:#166534">${bed.studentId}</div>
                        ${hostelSession && (hostelSession.role === 'warden' || hostelSession.role === 'official') ? `<span class="material-icons-round btn-cancel-booking-sm btn-cancel-booking" data-room="${roomId}" data-bed="${index}" title="Cancel Booking">close</span>` : ''}
                    </div>
                </div>
            `;
        } else {
            layoutHTML += `
                <div class="rp-bed rp-available" data-bed-index="${index}">
                    <div class="rp-bed-pillow"></div>
                    <div class="rp-bed-blanket"></div>
                    <div class="rp-bed-info">
                        <strong>Bed ${index + 1}</strong>
                        <span>Available</span>
                    </div>
                </div>
            `;
        }
    });

    const isStudent = hostelSession && hostelSession.role === 'student';
    layoutHTML += `
                    </div>
                    <div class="rp-note">
                        ${isStudent ? 'View Only<br>Mode' : 'Note:<br>Click to book<br>an available bed.'}
                    </div>
                </div>
            </div>
        </div>
        `;

    modalBody.innerHTML = layoutHTML;

    // Show modal
    modalOverlay.classList.add('active');

    // Event: clicking available bed opens booking modal (officials only)
    if (!hostelSession || hostelSession.role === 'warden' || hostelSession.role === 'official') {
        modalBody.querySelectorAll('.rp-bed.rp-available').forEach(card => {
            card.addEventListener('click', () => {
                const bedIndex = card.dataset.bedIndex;
                openBookingModal(roomId, parseInt(bedIndex));
            });
        });
    } else {
        // Students: show not-allowed cursor on available beds
        modalBody.querySelectorAll('.rp-bed.rp-available').forEach(card => {
            card.style.cursor = 'default';
            card.style.opacity = '0.7';
            card.classList.add('rp-disabled');
        });
    }

    // Event: cancel booking buttons
    modalBody.querySelectorAll('.btn-cancel-booking').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const rId = btn.dataset.room;
            const bIdx = parseInt(btn.dataset.bed);
            cancelBooking(rId, bIdx);
        });
    });
}

function openBookingModal(roomId, bedIndex) {
    const db = getDB();
    const room = db[currentBlock][currentFloor][roomId];

    let html = `
        <div class="booking-form" id="booking-form" style="margin:0; border:none; border-radius:0;">
            <div class="form-group">
                <label>Select Bed</label>
                <select id="bed-select">
                    <option value="">-- Choose a bed --</option>
                    ${room.beds.map((bed, i) =>
        !bed ? `<option value="${i}" ${i === bedIndex ? 'selected' : ''}>Bed ${i + 1}</option>` : ''
    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Student Name</label>
                <input type="text" id="student-name" placeholder="Enter full name" />
            </div>
            <div class="form-group">
                <label>Student ID (VTU Number)</label>
                <input type="text" id="student-id" placeholder="Enter student ID" 
                    ${hostelSession && hostelSession.role === 'student' ? 'value="' + hostelSession.id + '" readonly' : ''} />
            </div>
            <div class="form-group">
                <label>Student Phone Number</label>
                <input type="tel" id="student-phone" placeholder="Enter student phone number" />
            </div>
            <div class="form-group">
                <label>Parent/Guardian Phone Number</label>
                <input type="tel" id="parent-phone" placeholder="Enter parent/guardian phone number" />
            </div>
            <div class="form-group">
                <label>Blood Group</label>
                <select id="blood-group">
                    <option value="">-- Select blood group --</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                </select>
            </div>
            <button class="btn-book" id="btn-book">
                <span class="material-icons-round">check_circle</span>
                Confirm Booking
            </button>
        </div>
        `;

    bookingModalBody.innerHTML = html;
    bookingModalOverlay.classList.add('active');

    document.getElementById('btn-book').addEventListener('click', () => {
        const selectedBed = document.getElementById('bed-select').value;
        const name = document.getElementById('student-name').value.trim();
        const studentId = document.getElementById('student-id').value.trim();
        const phone = document.getElementById('student-phone').value.trim();
        const parentPhone = document.getElementById('parent-phone').value.trim();
        const bloodGroup = document.getElementById('blood-group').value;

        if (!selectedBed && selectedBed !== '0' && selectedBed !== 0) {
            showToast('Please select a bed', 'error');
            return;
        }
        if (!name) { showToast('Please enter student name', 'error'); return; }
        if (!studentId) { showToast('Please enter student ID', 'error'); return; }
        if (!phone) { showToast('Please enter student phone number', 'error'); return; }
        if (!parentPhone) { showToast('Please enter parent/guardian phone number', 'error'); return; }
        if (!bloodGroup) { showToast('Please select blood group', 'error'); return; }

        bookBed(roomId, parseInt(selectedBed), { name, studentId, phone, parentPhone, bloodGroup });
        closeBookingModal();
    });
}

function closeBookingModal() {
    bookingModalOverlay.classList.remove('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
    currentSelectedRoom = null;
    document.querySelectorAll('.room-card').forEach(c => c.classList.remove('selected'));
}

// ===== CHECK STUDENT ALREADY BOOKED =====

function checkStudentAlreadyBooked(studentId) {
    const db = getDB();
    for (const block of BLOCKS) {
        for (let floor = 1; floor <= FLOORS_PER_BLOCK; floor++) {
            const rooms = db[block][floor];
            if (!rooms) continue;
            for (const [rId, roomInfo] of Object.entries(rooms)) {
                for (let i = 0; i < roomInfo.beds.length; i++) {
                    const bed = roomInfo.beds[i];
                    if (bed && bed.studentId === studentId) {
                        return { block, floor, roomId: rId, bedIndex: i };
                    }
                }
            }
        }
    }
    return null;
}

// ===== BOOK BED =====

function bookBed(roomId, bedIndex, studentInfo) {
    // Only officials can book beds
    if (hostelSession && hostelSession.role === 'student') {
        showToast('Only officials can book beds.', 'error');
        return;
    }
    // Check if the student has already booked a bed anywhere
    const existingBooking = checkStudentAlreadyBooked(studentInfo.studentId);
    if (existingBooking) {
        showToast(`You already booked Bed ${existingBooking.bedIndex + 1} in Room ${existingBooking.roomId}. Cancel it first.`, 'error');
        return;
    }

    const db = getDB();
    const room = db[currentBlock][currentFloor][roomId];
    if (room.beds[bedIndex]) {
        showToast('This bed is already booked!', 'error');
        return;
    }
    room.beds[bedIndex] = {
        name: studentInfo.name,
        studentId: studentInfo.studentId,
        phone: studentInfo.phone,
        date: new Date().toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric'
        })
    };
    saveDB(db);
    showToast(`Bed ${bedIndex + 1} in Room ${roomId} booked successfully!`, 'success');
    openRoomModal(roomId); // Refresh modal
    renderRooms(); // Update room grid
    renderFloorTabs(); // Update tab counts
}

// ===== CANCEL BOOKING =====

function cancelBooking(roomId, bedIndex) {
    // Only officials can cancel bookings
    if (hostelSession && hostelSession.role === 'student') {
        showToast('Only officials can cancel bookings.', 'error');
        return;
    }
    if (!confirm(`Are you sure you want to cancel the booking for Bed ${bedIndex + 1} in Room ${roomId}?`)) return;
    const db = getDB();
    db[currentBlock][currentFloor][roomId].beds[bedIndex] = null;
    saveDB(db);
    showToast(`Booking for Bed ${bedIndex + 1} in Room ${roomId} cancelled.`, 'info');
    openRoomModal(roomId);
    renderRooms();
    renderFloorTabs();
}

// ===== BREADCRUMB =====

function updateBreadcrumb(items) {
    breadcrumb.innerHTML = '';
    items.forEach((item, index) => {
        const span = document.createElement('span');
        span.className = `breadcrumb-item ${index === items.length - 1 ? 'active' : ''}`;
        span.innerHTML = `<span class="material-icons-round" style="font-size:16px">${item.icon}</span> ${item.label}`;
        if (item.action) {
            span.addEventListener('click', item.action);
        }
        breadcrumb.appendChild(span);
        if (index < items.length - 1) {
            const sep = document.createElement('span');
            sep.className = 'breadcrumb-sep';
            sep.textContent = '›';
            breadcrumb.appendChild(sep);
        }
    });
}

// ===== HEADER STATS =====

function updateHeaderStats(block) {
    if (!block) {
        let totalBeds = 0, totalBooked = 0;
        BLOCKS.forEach(b => {
            const s = getBlockStats(b);
            totalBeds += s.total;
            totalBooked += s.booked;
        });
        headerStats.innerHTML = `
    <div class="stat-badge available">
        <span class="material-icons-round" style="font-size:16px">check_circle</span>
                ${totalBeds - totalBooked} Available
            </div>
    <div class="stat-badge booked">
        <span class="material-icons-round" style="font-size:16px">cancel</span>
        ${totalBooked} Booked
    </div>
`;
    } else {
        const s = getBlockStats(block);
        headerStats.innerHTML = `
    <div class="stat-badge available">
        <span class="material-icons-round" style="font-size:16px">check_circle</span>
                ${s.available} Available
            </div>
    <div class="stat-badge booked">
        <span class="material-icons-round" style="font-size:16px">cancel</span>
        ${s.booked} Booked
    </div>
`;
    }
}

// ===== TOAST =====

function showToast(message, type = 'info') {
    const icons = { success: 'check_circle', error: 'error', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type} `;
    toast.innerHTML = `
    < span class="material-icons-round" > ${icons[type]}</span >
        ${message}
`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== EVENT LISTENERS =====

if (searchInput && searchResults) {
    searchInput.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase().trim();
        if (!q) {
            searchResults.classList.remove('active');
            return;
        }

        const db = getDB();
        const results = [];

        BLOCKS.forEach(block => {
            for (let floor = 1; floor <= FLOORS_PER_BLOCK; floor++) {
                const rooms = db[block][floor];
                for (const [roomId, roomInfo] of Object.entries(rooms)) {
                    let match = false;
                    let matchDesc = '';

                    if (roomId.toLowerCase().includes(q)) {
                        match = true;
                        matchDesc = `Room in ${BLOCK_INFO[block].name}, ${FLOOR_NAMES[floor]} `;
                    } else if (roomInfo.beds) {
                        roomInfo.beds.forEach((bed, idx) => {
                            if (bed && (bed.name.toLowerCase().includes(q) || bed.studentId.toLowerCase().includes(q))) {
                                match = true;
                                matchDesc = `Student ${bed.name} (${bed.studentId}) in Bed ${idx + 1} `;
                            }
                        });
                    }

                    if (match) {
                        results.push({ roomId, block, floor, desc: matchDesc });
                    }
                }
            }
        });

        if (results.length > 0) {
            searchResults.innerHTML = results.slice(0, 10).map(r => `
    < div class="search-result-item" data - room="${r.roomId}" data - block="${r.block}" data - floor="${r.floor}" >
                    <div class="search-result-title">
                        <span>Room ${r.roomId}</span>
                        <span class="material-icons-round" style="font-size:16px; color:var(--accent-1)">arrow_forward</span>
                    </div>
                    <div class="search-result-subtitle">${r.desc}</div>
                </div >
    `).join('');
            searchResults.classList.add('active');

            document.querySelectorAll('.search-result-item').forEach(item => {
                item.addEventListener('click', () => {
                    const b = item.dataset.block;
                    const f = parseInt(item.dataset.floor);
                    const r = item.dataset.room;

                    searchInput.value = '';
                    searchResults.classList.remove('active');

                    currentBlock = b;
                    currentFloor = f;
                    enterBlock(b);

                    setTimeout(() => openRoomModal(r), 100);
                });
            });
        } else {
            searchResults.innerHTML = `< div class="search-result-item" > <div class="search-result-subtitle">No results found</div></div > `;
            searchResults.classList.add('active');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            searchResults.classList.remove('active');
        }
    });
}

btnBackBlocks.addEventListener('click', () => { closeModal(); renderBlocks(); });
modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

bookingModalClose.addEventListener('click', closeBookingModal);
bookingModalOverlay.addEventListener('click', (e) => {
    if (e.target === bookingModalOverlay) closeBookingModal();
});

logoHome.addEventListener('click', () => { closeModal(); renderBlocks(); });

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (bookingModalOverlay.classList.contains('active')) {
            closeBookingModal();
        } else {
            closeModal();
        }
    }
});

// ===== AUTH: Display user info & logout =====

if (hostelSession) {
    const badgeName = document.getElementById('user-badge-name');
    const badgeRole = document.getElementById('user-badge-role');
    const badgeIcon = document.getElementById('user-badge-icon');
    const btnLogout = document.getElementById('btn-logout');

    badgeName.textContent = hostelSession.name || hostelSession.id;
    badgeRole.textContent = hostelSession.role === 'warden' ? 'Warden' : 'Student';
    badgeIcon.textContent = hostelSession.role === 'warden' ? 'admin_panel_settings' : 'school';

    document.getElementById('user-badge').classList.add(hostelSession.role);

    btnLogout.addEventListener('click', () => {
        sessionStorage.removeItem('hostel_session');
        window.location.href = 'login.html';
    });
}

// ===== FEEDBACK SYSTEM =====

const FEEDBACK_KEY = 'hostelFeedback';
const FEEDBACK_CATEGORIES = [
    { id: 'plumbing', label: 'Plumbing', icon: 'plumbing' },
    { id: 'water', label: 'Water Blockage', icon: 'water_damage' },
    { id: 'electrical', label: 'Electrical / Light', icon: 'electrical_services' },
    { id: 'bed', label: 'Bed Issues', icon: 'bed' },
    { id: 'cleaning', label: 'Cleaning', icon: 'cleaning_services' },
    { id: 'other', label: 'Other', icon: 'more_horiz' }
];

function getFeedback() {
    return JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]');
}

function saveFeedback(data) {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(data));
}

function getCategoryInfo(id) {
    return FEEDBACK_CATEGORIES.find(c => c.id === id) || { label: id, icon: 'help' };
}

// Navigation between Home and Feedback
const navTabHome = document.getElementById('nav-tab-home');
const navTabFeedback = document.getElementById('nav-tab-feedback');
const viewFeedback = document.getElementById('view-feedback');
const feedbackContent = document.getElementById('feedback-content');
const feedbackCount = document.getElementById('feedback-count');

function showHomeView() {
    navTabHome.classList.add('active');
    navTabFeedback.classList.remove('active');
    viewFeedback.classList.remove('active');
    // Restore the previous hostel view
    if (currentView === 'blocks') {
        viewBlocks.classList.add('active');
    } else if (currentView === 'floors') {
        viewFloors.classList.add('active');
    }
}

function showFeedbackView() {
    navTabFeedback.classList.add('active');
    navTabHome.classList.remove('active');
    viewBlocks.classList.remove('active');
    viewFloors.classList.remove('active');
    closeModal();
    viewFeedback.classList.add('active');
    renderFeedback();
}

navTabHome.addEventListener('click', showHomeView);
navTabFeedback.addEventListener('click', showFeedbackView);

function updateFeedbackCount() {
    let feedback = getFeedback();

    // Filter feedback count if warden is assigned to a specific hostel
    if (hostelSession && hostelSession.role === 'warden' && hostelSession.assignedHostel) {
        feedback = feedback.filter(f => f.hostel === hostelSession.assignedHostel);
    }

    const pending = feedback.filter(f => f.status === 'pending').length;
    if (pending > 0) {
        feedbackCount.textContent = pending;
        feedbackCount.style.display = 'inline-flex';
    } else {
        feedbackCount.style.display = 'none';
    }
}

function renderFeedback() {
    if (hostelSession && hostelSession.role === 'student') {
        renderStudentFeedback();
    } else {
        renderWardenFeedback();
    }
    updateFeedbackCount();
}

// ===== STUDENT FEEDBACK VIEW =====

function renderStudentFeedback() {
    const feedback = getFeedback();
    const myFeedback = feedback.filter(f => f.studentId === hostelSession.id);

    feedbackContent.innerHTML = `
        <div class="feedback-form-card">
            <h3 class="feedback-form-title">
                <span class="material-icons-round">report_problem</span>
                Report a Problem
            </h3>
            <div class="feedback-form">
                <div class="form-group">
                    <label>Category</label>
                    <select id="fb-category">
                        <option value="">-- Select category --</option>
                        ${FEEDBACK_CATEGORIES.map(c =>
        `<option value="${c.id}">${c.label}</option>`
    ).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Hostel Name</label>
                    <select id="fb-hostel">
                        <option value="">-- Select hostel --</option>
                        <option value="Balaji">Balaji Hostel</option>
                        <option value="National">National Hostel</option>
                        <option value="International">International Hostel</option>
                        <option value="Lord">Lord Hostel</option>
                        <option value="Winners">Winners Hostel</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Room Number</label>
                    <input type="text" id="fb-room" placeholder="e.g. BH101, B203" />
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="fb-description" rows="3" placeholder="Describe the problem in detail..."></textarea>
                </div>
                <button class="btn-submit-feedback" id="btn-submit-feedback">
                    <span class="material-icons-round">send</span>
                    Submit Feedback
                </button>
            </div>
        </div>
        <!-- My Complaints -->
    <div class="feedback-list-section">
        <h3 class="feedback-section-title">
            <span class="material-icons-round">history</span>
            My Submitted Complaints
            <span class="feedback-badge">${myFeedback.length}</span>
        </h3>
        <div class="feedback-list" id="feedback-list">
            ${myFeedback.length === 0 ? `
                    <div class="feedback-empty">
                        <span class="material-icons-round">inbox</span>
                        <p>No complaints submitted yet.</p>
                    </div>
                ` : myFeedback.sort((a, b) => new Date(b.date) - new Date(a.date)).map(f => {
        const cat = getCategoryInfo(f.category);
        return `
                        <div class="feedback-card ${f.status}">
                            <div class="feedback-status-dot ${f.status}" title="${f.status === 'pending' ? 'Pending - Not Resolved' : 'Resolved'}"></div>
                            <div class="feedback-card-body">
                                <div class="feedback-card-header">
                                    <span class="feedback-category-badge">
                                        <span class="material-icons-round">${cat.icon}</span>
                                        ${cat.label}
                                    </span>
                                    ${f.hostel ? `<span class="feedback-hostel-badge"><span class="material-icons-round">apartment</span>${f.hostel}</span>` : ''}
                                    <span class="feedback-room">Room ${f.room}</span>
                                </div>
                                <p class="feedback-desc">${f.description}</p>
                                <div class="feedback-meta">
                                    <span>${f.date}</span>
                                    <span class="feedback-status-label ${f.status}">
                                        ${f.status === 'pending' ? '● Unsolved' : '● Resolved'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    `;
    }).join('')}
        </div>
    </div>
`;

    document.getElementById('btn-submit-feedback').addEventListener('click', submitFeedback);
}

function submitFeedback() {
    const category = document.getElementById('fb-category').value;
    const hostel = document.getElementById('fb-hostel').value;
    const room = document.getElementById('fb-room').value.trim().toUpperCase();
    const description = document.getElementById('fb-description').value.trim();

    if (!category) { showToast('Please select a category.', 'error'); return; }
    if (!hostel) { showToast('Please select your hostel.', 'error'); return; }
    if (!room) { showToast('Please enter your room number.', 'error'); return; }

    if (!description) { showToast('Please describe the problem.', 'error'); return; }

    const feedback = getFeedback();
    feedback.push({
        id: Date.now().toString(),
        studentId: hostelSession.id,
        category,
        hostel,
        room,
        description,
        status: 'pending',
        date: new Date().toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        })
    });
    saveFeedback(feedback);
    showToast('Feedback submitted successfully!', 'success');
    renderStudentFeedback();
    updateFeedbackCount();
}

// ===== WARDEN FEEDBACK VIEW =====

let currentWardenHostelFilter = 'All';

function renderWardenFeedback() {
    let allFeedback = getFeedback();
    let isSpecificWarden = hostelSession && hostelSession.role === 'warden' && hostelSession.assignedHostel;

    let allowedFeedback = allFeedback;
    if (isSpecificWarden) {
        allowedFeedback = allFeedback.filter(f => f.hostel === hostelSession.assignedHostel);
    }

    let feedback = currentWardenHostelFilter === 'All'
        ? allowedFeedback
        : allowedFeedback.filter(f => f.hostel === currentWardenHostelFilter);

    const pending = feedback.filter(f => f.status === 'pending');
    const resolved = feedback.filter(f => f.status === 'resolved');

    const hostels = ['All', 'Balaji', 'National', 'International', 'Lord', 'Winners'];

    feedbackContent.innerHTML = `
    <!-- Filter Tabs -->
        ${isSpecificWarden ? '' : `
        <div class="feedback-filter-tabs">
            ${hostels.map(h => `
                <button class="feedback-filter-tab ${currentWardenHostelFilter === h ? 'active' : ''}" data-hostel="${h}">
                    ${h === 'All' ? 'All Hostels' : h}
                </button>
            `).join('')}
        </div>
        `}

        <!-- Stats Summary -->
        <div class="feedback-stats-row">
            <div class="feedback-stat-card pending">
                <span class="material-icons-round">error_outline</span>
                <div>
                    <span class="stat-num">${pending.length}</span>
                    <span class="stat-lbl">Pending Issues</span>
                </div>
            </div>
            <div class="feedback-stat-card resolved">
                <span class="material-icons-round">check_circle_outline</span>
                <div>
                    <span class="stat-num">${resolved.length}</span>
                    <span class="stat-lbl">Resolved</span>
                </div>
            </div>
            <div class="feedback-stat-card total">
                <span class="material-icons-round">summarize</span>
                <div>
                    <span class="stat-num">${feedback.length}</span>
                    <span class="stat-lbl">Total Complaints</span>
                </div>
            </div>
        </div>

        <!-- All Complaints -->
    <div class="feedback-list-section">
        <h3 class="feedback-section-title">
            <span class="material-icons-round">list_alt</span>
            All Student Complaints
        </h3>
        <div class="feedback-list" id="feedback-list">
            ${feedback.length === 0 ? `
                    <div class="feedback-empty">
                        <span class="material-icons-round">inbox</span>
                        <p>No complaints have been submitted.</p>
                    </div>
                ` : feedback.sort((a, b) => {
        // Pending first, then by date desc
        if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
        return new Date(b.date) - new Date(a.date);
    }).map(f => {
        const cat = getCategoryInfo(f.category);
        return `
                        <div class="feedback-card ${f.status}">
                            <div class="feedback-status-dot ${f.status}" title="${f.status === 'pending' ? 'Pending' : 'Resolved'}"></div>
                            <div class="feedback-card-body">
                                <div class="feedback-card-header">
                                    <span class="feedback-category-badge">
                                        <span class="material-icons-round">${cat.icon}</span>
                                        ${cat.label}
                                    </span>
                                    ${f.hostel ? `<span class="feedback-hostel-badge"><span class="material-icons-round">apartment</span>${f.hostel}</span>` : ''}
                                    <span class="feedback-room">Room ${f.room}</span>
                                </div>
                                <p class="feedback-desc">${f.description}</p>
                                <div class="feedback-meta">
                                    <span>By: ${f.studentId}</span>
                                    <span>${f.date}</span>
                                </div>
                                <div class="feedback-actions">
                                    <label class="toggle-switch" title="Toggle resolved status">
                                        <input type="checkbox" class="toggle-resolve" data-id="${f.id}" ${f.status === 'resolved' ? 'checked' : ''}>
                                        <span class="toggle-slider-track"></span>
                                        <span class="toggle-label">${f.status === 'resolved' ? 'Resolved' : 'Pending'}</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    `;
    }).join('')}
        </div>
    </div>
`;

    // Bind toggle switches
    document.querySelectorAll('.toggle-resolve').forEach(toggle => {
        toggle.addEventListener('change', () => {
            const id = toggle.dataset.id;
            const fullFeedback = getFeedback();
            const item = fullFeedback.find(f => f.id === id);
            if (item) {
                item.status = toggle.checked ? 'resolved' : 'pending';
                saveFeedback(fullFeedback);
                showToast(toggle.checked ? 'Issue marked as resolved!' : 'Issue reopened.', toggle.checked ? 'success' : 'info');
                renderWardenFeedback();
                updateFeedbackCount();
            }
        });
    });

    // Bind filter tabs
    document.querySelectorAll('.feedback-filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            currentWardenHostelFilter = tab.dataset.hostel;
            renderWardenFeedback();
        });
    });
}

// ===== INIT =====

initDB();
renderBlocks();
updateFeedbackCount();
