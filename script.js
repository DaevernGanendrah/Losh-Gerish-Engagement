(() => {
  const modal = document.getElementById('modal');
  const nameList = document.getElementById('nameList');
  const modalTitle = document.getElementById('modalTitle');
  const closeBtn = document.getElementById('closeModal');

  // ===================== PERSISTENCE (12 hours) =====================
  const STORAGE_KEY = 'seating_occ_v1';
  const TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const obj = JSON.parse(raw);
      if (!obj.savedAt || (Date.now() - obj.savedAt) > TTL_MS) {
        localStorage.removeItem(STORAGE_KEY);
        return {};
      }
      return obj.data || {};
    } catch {
      return {};
    }
  }

  function savePersisted(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        savedAt: Date.now(),
        data
      }));
    } catch {
      // ignore quota/disable errors silently
    }
  }

  // ===================== DATA =====================
  const TABLE_GUESTS = {
    "Darshini": [
      "Darshini", "Bobby", "Suseela", "Deepa", "Jayam", "Dinesh", "Mr.Samy", "Mrs.Selva Rani", "Asoka", "Rajan", "Ravi", "Saanta"
    ],
    "Raymond": [
      "Raymond", "Venus", "Daniel", "Joseph", "Martin", "Marty", "Simen", "Joyce", "Shirlie", "Sharon", "John", "Rayven"
    ],
    "Ganendrah": [
      "Ganendrah", "Rani", "Santiakka", "Sivaganam", "Saras", "Shivanandha", "Tan Sri Ampikapakan", "PuaN Sri Ampikapakan", "Indran", "Chitra", "Rajes", "Mano"
    ],
    "Relatives": [
      "Michelle", "Kavita", "Bani", "Yana", "Rajes", "Singam", "Pones", "Yoges", "Bhawani", "Prema", "Mary", "Chan"
    ],
    "Cousins": [
      "Hiren", "Lyna", "Priyaa", "Mahesh", "Shudesh", "Sashaa", "Akshay", "Dhesi", "Poonam", "Sai", "Maureece", "Tyreece"
    ],
    "L & G": [
      "Losh", "Gerish"
    ]
  };

  // Occupancy states (checkboxes → seat fill)
  const persisted = loadPersisted();
  const OCC = {};            // tableName -> [bool,...]
  const SEAT_REFS = {};      // tableName -> [HTMLElement,...]

  function normalizeArray(arr, len) {
    const out = Array.isArray(arr) ? arr.slice(0, len) : [];
    while (out.length < len) out.push(false);
    return out;
  }

  // ===================== BUILD SEATS =====================
  function buildSeatsFor(tableEl){
    const name = tableEl.dataset.name;
    const capacity = parseInt(tableEl.dataset.capacity, 10) || 12;
    const seatsWrap = tableEl.querySelector('.seats');

    // initialize OCC from persisted (respect capacity)
    OCC[name] = normalizeArray(persisted[name], capacity);
    SEAT_REFS[name] = [];

    // measure actual element size to compute a clean radius
    const rect = tableEl.getBoundingClientRect();
    const size = Math.min(rect.width, rect.height);    // e.g., 100 or 72
    const radius = (size / 2) + 8;                     // just outside table edge

    // create seats around the circle
    for (let i=0;i<capacity;i++){
      const deg = (i/capacity)*360 - 90; // start at top
      const seat = document.createElement('div');
      seat.className = 'seat';
      seat.style.left = '50%';
      seat.style.top  = '50%';
      seat.style.transform = `rotate(${deg}deg) translate(${radius}px) rotate(${-deg}deg) translate(-50%, -50%)`;
      if (OCC[name][i]) seat.classList.add('filled');
      seatsWrap.appendChild(seat);
      SEAT_REFS[name].push(seat);
    }

    // Reposition on resize to keep rings tidy
    function reposition() {
      const r = Math.min(tableEl.getBoundingClientRect().width, tableEl.getBoundingClientRect().height) / 2 + 8;
      SEAT_REFS[name].forEach((seat, i) => {
        const deg = (i/capacity)*360 - 90;
        seat.style.transform = `rotate(${deg}deg) translate(${r}px) rotate(${-deg}deg) translate(-50%, -50%)`;
      });
    }
    window.addEventListener('resize', reposition);
  }

  // Build for every table on page
  document.querySelectorAll('.table').forEach(buildSeatsFor);

  // After building all tables, persist current OCC so reload without interaction still keeps state fresh
  savePersisted(OCC);

  // ===================== MODAL (CHECKBOXES) =====================
  function openModal(tableName){
    modalTitle.textContent = tableName;

    const names = TABLE_GUESTS[tableName] || [];
    // Ensure OCC has correct length for this table
    OCC[tableName] = normalizeArray(OCC[tableName], names.length);

    nameList.innerHTML = names.map((n, idx) => {
      const isChecked = OCC[tableName][idx] ? "checked" : "";
      const display = n ? n : "&nbsp;";
      return `
        <li>
          <label class="name-row">
            <input type="checkbox" data-table="${tableName}" data-seat="${idx}" ${isChecked}/>
            <span>${display}</span>
          </label>
        </li>`;
    }).join('');

    // listeners for checkboxes
    nameList.querySelectorAll('input[type="checkbox"]').forEach(cb=>{
      cb.addEventListener('change', e=>{
        const t = e.target.dataset.table;
        const i = parseInt(e.target.dataset.seat,10);
        OCC[t][i] = e.target.checked;

        // Reflect to seat
        const seat = SEAT_REFS[t]?.[i];
        if (seat) seat.classList.toggle('filled', e.target.checked);

        // Persist the whole OCC map with fresh timestamp
        savePersisted(OCC);
      });
    });

    modal.classList.add('show');
    modal.setAttribute('aria-hidden','false');
  }

  function closeModal(){
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden','true');
  }

  // ===================== INTERACTION =====================
  // Click a table to open its list
  document.querySelectorAll('.table').forEach(el=>{
    el.addEventListener('click', ()=> openModal(el.dataset.name));
  });

  // Close modal
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e)=>{ if(e.target.classList.contains('modal-backdrop')) closeModal(); });
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && modal.classList.contains('show')) closeModal(); });
})();





// (() => {
//   const modal = document.getElementById('modal');
//   const nameList = document.getElementById('nameList');
//   const modalTitle = document.getElementById('modalTitle');
//   const closeBtn = document.getElementById('closeModal');

//   // -------------------- DATA --------------------
//   const TABLE_GUESTS = {
//     "Darshini": [
//       "Darshini", "Bobby", "Suseela", "Deepa", "Jayam", "Dinesh", "Mr.Samy", "Mrs.Selva Rani", "Asoka", "Rajan", "Ravi", "Saanta"
//     ],
//     "Raymond": [
//       "Raymond", "Venus", "Daniel", "Joseph", "Martin", "Marty", "Simen", "Joyce", "Shirlie", "Sharon", "John", "Rayven"
//     ],
//     "Ganendrah": [
//       "Ganendrah", "Rani", "Santiakka", "Sivaganam", "Saras", "Shivanandha", "Tan Sri Ampikapakan", "PuaN Sri Ampikapakan", "Indran", "Chitra", "Rajes", "Mano"
//     ],
//     "Relatives": [
//       "Michelle", "Kavita", "Bani", "Yana", "Rajes", "Singam", "Pones", "Yoges", "Bhawani", "Prema", "Mary", "Chan"
//     ],
//     "Cousins": [
//       "Hiren", "Lyna", "Priyaa", "Mahesh", "Shudesh", "Sashaa", "Akshay", "Dhesi", "Poonam", "Sai", "Maureece", "Tyreece"
//     ],
//     "L & G": [
//       "Losh", "Gerish"
//     ]
//   };

//   // Occupancy states (checkboxes → seat fill)
//   const OCC = {};
//   // Map table name → seat DOM elements
//   const SEAT_REFS = {};

//   // -------------------- BUILD SEATS --------------------
//   function buildSeatsFor(tableEl){
//     const name = tableEl.dataset.name;
//     const capacity = parseInt(tableEl.dataset.capacity, 10) || 12;
//     const seatsWrap = tableEl.querySelector('.seats');

//     // init state
//     OCC[name] = OCC[name] || new Array(capacity).fill(false);
//     SEAT_REFS[name] = [];

//     // measure actual element size to compute a clean radius
//     const rect = tableEl.getBoundingClientRect();
//     const size = Math.min(rect.width, rect.height);    // 100 or 72
//     const radius = (size / 2) + 8;                     // just outside table edge

//     // create seats around the circle
//     for (let i=0;i<capacity;i++){
//       const deg = (i/capacity)*360 - 90; // start at top
//       const seat = document.createElement('div');
//       seat.className = 'seat';
//       seat.style.left = '50%';
//       seat.style.top  = '50%';
//       seat.style.transform = `rotate(${deg}deg) translate(${radius}px) rotate(${-deg}deg) translate(-50%, -50%)`;

//       if (OCC[name][i]) seat.classList.add('filled');
//       seatsWrap.appendChild(seat);
//       SEAT_REFS[name].push(seat);
//     }

//     // Reposition on resize to keep rings tidy
//     function reposition() {
//       const r = Math.min(tableEl.getBoundingClientRect().width, tableEl.getBoundingClientRect().height) / 2 + 8;
//       SEAT_REFS[name].forEach((seat, i) => {
//         const deg = (i/capacity)*360 - 90;
//         seat.style.transform = `rotate(${deg}deg) translate(${r}px) rotate(${-deg}deg) translate(-50%, -50%)`;
//       });
//     }
//     window.addEventListener('resize', reposition);
//   }

//   // Build for every table
//   document.querySelectorAll('.table').forEach(buildSeatsFor);

//   // -------------------- MODAL LIST --------------------
//   function openModal(tableName){
//     modalTitle.textContent = tableName;

//     const names = TABLE_GUESTS[tableName] || [];
//     const checked = OCC[tableName] || new Array(names.length).fill(false);

//     nameList.innerHTML = names.map((n, idx) => {
//       const isChecked = checked[idx] ? "checked" : "";
//       const display = n ? n : "&nbsp;";
//       return `
//         <li>
//           <label class="name-row">
//             <input type="checkbox" data-table="${tableName}" data-seat="${idx}" ${isChecked}/>
//             <span>${display}</span>
//           </label>
//         </li>`;
//     }).join('');

//     // listeners for checkboxes
//     nameList.querySelectorAll('input[type="checkbox"]').forEach(cb=>{
//       cb.addEventListener('change', e=>{
//         const t = e.target.dataset.table;
//         const i = parseInt(e.target.dataset.seat,10);
//         OCC[t][i] = e.target.checked;
//         const seat = SEAT_REFS[t][i];
//         if (seat) seat.classList.toggle('filled', e.target.checked);
//       });
//     });

//     modal.classList.add('show');
//     modal.setAttribute('aria-hidden','false');
//   }

//   function closeModal(){ modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); }

//   // -------------------- INTERACTION --------------------
//   // Click a table to open its list
//   document.querySelectorAll('.table').forEach(el=>{
//     el.addEventListener('click', ()=> openModal(el.dataset.name));
//   });

//   // Close modal
//   closeBtn.addEventListener('click', closeModal);
//   modal.addEventListener('click', (e)=>{ if(e.target.classList.contains('modal-backdrop')) closeModal(); });
//   document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && modal.classList.contains('show')) closeModal(); });
// })();




// (() => {
//   const modal = document.getElementById('modal');
//   const nameList = document.getElementById('nameList');
//   const modalTitle = document.getElementById('modalTitle');
//   const closeBtn = document.getElementById('closeModal');

//   // --- Data ---------------------------------------------------------
//   // const TABLE_GUESTS = {
//   //   "Raymond":   ["Raymond", "", "", "", "", "", "", "", "", "", "", ""],
//   //   "Ganendrah": ["Ganendrah", "", "", "", "", "", "", "", "", "", "", ""],
//   //   "Darshini":  ["Darshini", "", "", "", "", "", "", "", "", "", "", ""],
//   //   "Relatives": ["", "", "", "", "", "", "", "", "", "", "", ""],
//   //   "Cousins":   ["", "", "", "", "", "", "", "", "", "", "", ""],
//   //   "L & G":     ["", ""]
//   // };


//     const TABLE_GUESTS = {
//     "Darshini": [
//       "Darshini", "Bobby", "Suseela", "Deepa", "Jayam", "Dinesh", "Mr.Samy", "Mrs.Selva Rani", "Asoka", "Rajan", "Ravi", "Saanta"
//     ],
//     "Raymond": [
//       "Raymond", "Venus", "Daniel", "Joseph", "Martin", "Marty", "Simen", "Joyce", "Shirlie", "Sharon", "John", "Rayven"
//     ],
//     "Ganendrah": [
//       "Ganendrah", "Rani", "Santiakka", "Sivaganam", "Saras", "Shivanandha", "Tan Sri Ampikapakan", "PuaN Sri Ampikapakan", "Indran", "Chitra", "Rajes", "Mano"
//     ],
//     "Relatives": [
//       "", "", "", "", "", "", "", "", "", "", "", ""
//     ],
//     "Cousins": [
//       "Hiren", "Lyna", "Priyaa", "Mahesh", "Shudesh", "Sashaa", "Akshay", "Dhesi", "Poonam", "Sai", "Maureece", "Tyreece"
//     ],
//     "L & G": [
//       "Losh", "Gerish"
//     ]
//   };

//   // Track check states per seat (occupancy) for each table
//   const TABLE_OCCUPANCY = {};
//   // seat dot DOM references per table (for quick updates)
//   const TABLE_SEAT_DOTS = {};

//   // --- Helpers ------------------------------------------------------
//   function createSeatRingForHotspot(hotspot) {
//     const name = hotspot.dataset.table;
//     const capacity = parseInt(hotspot.dataset.capacity, 10) || 12;

//     // init occupancy if first time
//     if (!TABLE_OCCUPANCY[name]) TABLE_OCCUPANCY[name] = new Array(capacity).fill(false);

//     // ring container positioned over the hotspot center
//     const ring = document.createElement('div');
//     ring.className = 'seat-ring';
//     hotspot.insertAdjacentElement('afterend', ring); // sibling exactly overlapping

//     // compute radius relative to hotspot size
//     const hotspotRect = hotspot.getBoundingClientRect();
//     const radius = Math.min(hotspotRect.width, hotspotRect.height) * 0.55;

//     // generate seats around circle
//     const dots = [];
//     for (let i = 0; i < capacity; i++) {
//       const dot = document.createElement('div');
//       dot.className = 'seat-dot';
//       const angle = (i / capacity) * Math.PI * 2 - Math.PI / 2; // start at top
//       const x = Math.cos(angle) * radius;
//       const y = Math.sin(angle) * radius;

//       // Position relative to hotspot center:
//       dot.style.left = `calc(${hotspot.style.left} + ${x}px)`;
//       dot.style.top  = `calc(${hotspot.style.top} + ${y}px)`;

//       // Use the occupancy state
//       if (TABLE_OCCUPANCY[name][i]) dot.classList.add('filled');

//       ring.appendChild(dot);
//       dots.push(dot);
//     }
//     TABLE_SEAT_DOTS[name] = dots;

//     // Reposition on resize for responsiveness
//     function reposition() {
//       const rect = hotspot.getBoundingClientRect();
//       const r = Math.min(rect.width, rect.height) * 0.55;
//       dots.forEach((dot, i) => {
//         const ang = (i / capacity) * Math.PI * 2 - Math.PI / 2;
//         const dx = Math.cos(ang) * r;
//         const dy = Math.sin(ang) * r;
//         dot.style.left = `calc(${hotspot.style.left} + ${dx}px)`;
//         dot.style.top  = `calc(${hotspot.style.top} + ${dy}px)`;
//         // filled state already handled by class
//       });
//     }
//     window.addEventListener('resize', reposition);
//   }

//   function openModal(title){
//     modalTitle.textContent = title;

//     const names = TABLE_GUESTS[title] || [];
//     const checked = TABLE_OCCUPANCY[title] || new Array(names.length).fill(false);

//     // build list items with checkboxes; each li maps to a seat index
//     nameList.innerHTML = names.map((n, idx) => {
//       const safe = n ? n : "&nbsp;";
//       const isChecked = checked[idx] ? "checked" : "";
//       return `
//         <li>
//           <label class="name-row">
//             <input type="checkbox" data-seat-index="${idx}" ${isChecked} />
//             <span>${safe}</span>
//           </label>
//         </li>`;
//     }).join('');

//     // attach listeners
//     nameList.querySelectorAll('input[type="checkbox"]').forEach(input => {
//       input.addEventListener('change', (e) => {
//         const i = parseInt(e.target.dataset.seatIndex, 10);
//         TABLE_OCCUPANCY[title][i] = e.target.checked;

//         // Update the seat dot color for this table/seat
//         const dot = TABLE_SEAT_DOTS[title]?.[i];
//         if (dot) {
//           dot.classList.toggle('filled', e.target.checked);
//         }
//       });
//     });

//     modal.classList.add('show');
//     modal.setAttribute('aria-hidden','false');
//   }

//   function closeModal(){
//     modal.classList.remove('show');
//     modal.setAttribute('aria-hidden','true');
//   }

//   // --- Wire up hotspots & draw seat rings --------------------------
//   document.querySelectorAll('.hotspot').forEach(btn => {
//     btn.addEventListener('click', () => openModal(btn.dataset.table));
//     createSeatRingForHotspot(btn);
//   });

//   // Modal close actions
//   closeBtn.addEventListener('click', closeModal);
//   modal.addEventListener('click', (e) => {
//     if(e.target.classList.contains('modal-backdrop')) closeModal();
//   });
//   document.addEventListener('keydown', (e) => {
//     if(e.key === 'Escape' && modal.classList.contains('show')) closeModal();
//   });
// })();





// // (() => {
// //   const modal = document.getElementById('modal');
// //   const nameList = document.getElementById('nameList');
// //   const modalTitle = document.getElementById('modalTitle');
// //   const closeBtn = document.getElementById('closeModal');

// //   // Fixed guest lists per your spec
// //   const TABLE_GUESTS = {
// //     "Darshini": [
// //       "Darshini", "Bobby", "Suseela", "Deepa", "Jayam", "Dinesh", "Mr.Samy", "Mrs.Selva Rani", "Asoka", "Rajan", "Ravi", "Saanta"
// //     ],
// //     "Raymond": [
// //       "Raymond", "Venus", "Daniel", "Joseph", "Martin", "Marty", "Simen", "Joyce", "Shirlie", "Sharon", "John", "Rayven"
// //     ],
// //     "Ganendrah": [
// //       "Ganendrah", "Rani", "Santiakka", "Sivaganam", "Saras", "Shivanandha", "Tan Sri Ampikapakan", "PuaN Sri Ampikapakan", "Indran", "Chitra", "Rajes", "Mano"
// //     ],
// //     "Relatives": [
// //       "", "", "", "", "", "", "", "", "", "", "", ""
// //     ],
// //     "Cousins": [
// //       "Hiren", "Lyna", "Priyaa", "Mahesh", "Shudesh", "Sashaa", "Akshay", "Dhesi", "Poonam", "Sai", "Maureece", "Tyreece"
// //     ],
// //     "L & G": [
// //       "Losh", "Gerish"
// //     ]
// //   };

// //   function openModal(title){
// //     modalTitle.textContent = title;

// //     const list = TABLE_GUESTS[title] || [];
// //     // build ordered list items with numbering preserved (even for blanks)
// //     nameList.innerHTML = list
// //       .map(n => `<li>${n ? n : "&nbsp;"}</li>`)
// //       .join('');

// //     modal.classList.add('show');
// //     modal.setAttribute('aria-hidden','false');
// //   }

// //   function closeModal(){
// //     modal.classList.remove('show');
// //     modal.setAttribute('aria-hidden','true');
// //   }

// //   // Wire hotspots
// //   document.querySelectorAll('.hotspot').forEach(btn => {
// //     btn.addEventListener('click', () => openModal(btn.dataset.table));
// //   });

// //   closeBtn.addEventListener('click', closeModal);
// //   modal.addEventListener('click', (e) => {
// //     if(e.target.classList.contains('modal-backdrop')) closeModal();
// //   });

// //   // Close on Escape
// //   document.addEventListener('keydown', (e) => {
// //     if(e.key === 'Escape' && modal.classList.contains('show')) closeModal();
// //   });
// // })();
