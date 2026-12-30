const base = "https://" + "www." + "gstatic.com" + "/firebasejs/10.8.0/";
const { initializeApp } = await import(base + "firebase-app.js");
const { getFirestore, collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc } = await import(base + "firebase-firestore.js");

const firebaseConfig = {
  apiKey: "AIzaSyDs9YMqTwf3F560hyXNRu8R6laLMMiGo_E",
    authDomain: "alendrva." + "firebaseapp.com",
  projectId: "alendrva",
  storageBucket: "alendrva.firebasestorage.app",
  messagingSenderId: "700237763860",
  appId: "1:700237763860:web:15e8f2559bbbc242c05e01"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const col = collection(db, "rezervacije");
const NTFY = "alendrva1107";
const PIN = "1107";

let list = [];
let open = false;
const el = i => document.getElementById(i);
const today = () => new Date().toISOString().slice(0, 10);

el('d').min = today(); el('d').value = today();
el('md').min = today(); el('md').value = today();

onSnapshot(col, s => {
  list = s.docs.map(d => ({ id: d.id, ...d.data() }));
  refresh();
  if (open) render();
});

window.show = s => {
  el('customer').classList.toggle('hidden', s !== 'customer');
  el('admin').classList.toggle('hidden', s !== 'admin');
};

const hours = q => Math.round((Number(q) || 0) / 10 * 2.5 * 2) / 2;
const rate = () => ({ cut: 600, split: 700, both: 1000 })[el('service').value] || 1000;
const sName = () => ({ cut: 'Samo sečenje', split: 'Samo cepanje', both: 'Sečenje i cepanje (akcija)' })[el('service').value] || 'Sečenje i cepanje';
const used = d => list.filter(x => x.date === d && x.status !== 'rejected').reduce((a, b) => a + Number(b.qty), 0);

window.refresh = () => {
  let q = +el('q').value || 0, d = el('d').value;
  el('calc').textContent = 'Okvirno trajanje: ' + hours(q) + ' sata · Cena: ' + (q * rate()).toLocaleString('sr-RS') + ' din (' + rate() + ' din/m³)';
  el('availability').textContent = d ? 'Za datum ' + d + ': zauzeto ' + used(d) + ' m³, slobodno za online zahteve ' + Math.max(0, 30 - used(d)) + ' m³.' : 'Izaberite datum.';
};

el('q').oninput = refresh;
el('d').onchange = refresh;
refresh();

const say = (i, s) => { el(i).innerHTML = '<div class="notice">' + s + '</div>'; };

async function notify(b) {
  try {
    const server = "https://" + "ntfy" + ".sh/" + NTFY;
    await fetch(server, {
      method: 'POST',
      headers: {
        'Title': 'Novi zahtev: ' + b.name + ' (' + b.qty + ' m3)',
        'Priority': 'high'
      },
      body: 'Datum: ' + b.date + ' u ' + b.time + '\nAdresa: ' + b.address + '\nTel: ' + b.phone + '\nUsluga: ' + b.service
    });
  } catch (e) {
    console.error(e);
  }
}

    const ntfyUrl = ["https:/", "ntfy.sh", NTFY].join("/");
    await fetch(ntfyUrl, {
      method: 'POST',
      headers: { 'Title': 'Novi zahtev: ' + b.name + ' (' + b.qty + ' m3)', 'Priority': 'high' },
      body: 'Datum: ' + b.date + ' u ' + b.time + '\nAdresa: ' + b.address + '\nTel: ' + b.phone + '\nUsluga: ' + b.service
    });
  } catch (e) {}
}

window.requestBooking = async () => {
  const btn = el('submitBtn');
  let b = {
    createdAt: Date.now(),
    name: el('n').value.trim(),
    phone: el('p').value.trim(),
    address: el('a').value.trim(),
    qty: +el('q').value,
    service: sName(),
    rate: rate(),
    date: el('d').value,
    time: el('t').value,
    note: el('note').value.trim(),
    status: 'pending'
  };
  if (!b.name || !b.phone || !b.address || !b.date || b.qty < 1) return say('customerMsg', 'Popunite obavezna polja označena zvezdicom (*).');
  if (used(b.date) + b.qty > 30) return say('customerMsg', 'Dnevni kapacitet je popunjen. Preostalo: ' + Math.max(0, 30 - used(b.date)) + ' m³.');
  btn.disabled = true; btn.textContent = 'Slanje...';
  try {
    await addDoc(col, b);
    await notify(b);
    say('customerMsg', '<b>Zahtev je primljen i trenutno je u obradi!</b><br>Dobićete poruku na telefon čim pregledamo raspored.');
    el('n').value = ''; el('p').value = ''; el('a').value = ''; el('note').value = '';
  } catch (e) {
    say('customerMsg', 'Greška pri slanju: ' + e.message);
  } finally {
    btn.disabled = false; btn.textContent = 'Pošalji zahtev';
  }
};

window.login = () => {
  if (el('pin').value === PIN) {
    open = true;
    el('loginCard').classList.add('hidden');
    el('private').classList.remove('hidden');
    render();
  } else say('loginMsg', 'Pogrešan PIN.');
};

window.manualAdd = async () => {
  if (!open) return;
  let b = {
    createdAt: Date.now(),
    name: el('mn').value.trim(),
    phone: el('mp').value.trim(),
    address: el('ma').value.trim(),
    qty: +el('mq').value,
    service: ({ cut: 'Samo sečenje', split: 'Samo cepanje', both: 'Sečenje i cepanje (akcija)' })[el('ms').value],
    rate: ({ cut: 600, split: 700, both: 1000 })[el('ms').value],
    date: el('md').value,
    time: el('mt').value,
    status: 'accepted',
    note: 'Ručno dodato'
  };
  if (!b.name || !b.date || b.qty < 1) return alert('Unesite ime, datum i količinu.');
  await addDoc(col, b);
  el('mn').value = ''; el('mp').value = ''; el('ma').value = '';
  alert('Dodato.');
};

const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

window.wa = (p, t) => {
  let ph = String(p || '').replace(/\D/g, '');
  if (ph.startsWith('0')) ph = '381' + ph.slice(1);
  const waUrl = ["https:/", "wa.me", ph].join("/") + '?text=' + encodeURIComponent(t);
  window.open(waUrl, '_blank');
};

window.sms = (p, t) => { window.open('sms:' + p + '?body=' + encodeURIComponent(t), '_self'); };

window.approve = async id => {
  let b = list.find(x => x.id === id);
  let m = 'Poštovani ' + b.name + ', vaš zahtev je ODOBREN! Termin: ' + b.date + ' u ' + b.time + 'h (' + b.service + ', ' + b.qty + ' m³). Hvala! ALEN – Sečenje i cepanje drva.';
  await updateDoc(doc(db, 'rezervacije', id), { status: 'accepted', lastMessage: m });
};

window.reject = async id => {
  let b = list.find(x => x.id === id);
  let m = 'Poštovani ' + b.name + ', nažalost vaš zahtev za ' + b.date + ' nije prihvaćen zbog popunjenosti. Javite se radi dogovora. ALEN – Sečenje i cepanje drva.';
  await updateDoc(doc(db, 'rezervacije', id), { status: 'rejected', lastMessage: m });
};

window.propose = async id => {
  let b = list.find(x => x.id === id), d = el('nd' + id).value, t = el('nt' + id).value;
  if (!d || !t) return alert('Izaberite datum i vreme.');
  let m = 'Poštovani ' + b.name + ', predlažemo drugi termin: ' + d + ' u ' + t + 'h. Javite da li vam odgovara. ALEN – Sečenje i cepanje drva.';
  await updateDoc(doc(db, 'rezervacije', id), { proposedDate: d, proposedTime: t, status: 'alternative', lastMessage: m });
};

window.confirmAlt = async id => {
  let b = list.find(x => x.id === id);
  let m = 'Poštovani ' + b.name + ', potvrđujemo dogovoreni termin: ' + b.proposedDate + ' u ' + b.proposedTime + 'h. ALEN – Sečenje i cepanje drva.';
  await updateDoc(doc(db, 'rezervacije', id), { date: b.proposedDate, time: b.proposedTime, status: 'accepted', lastMessage: m });
};

window.del = async id => { if (confirm('Obrisati rezervaciju?')) await deleteDoc(doc(db, 'rezervacije', id)); };

function render() {
  if (!open) return;
  el('all').innerHTML = list.length ? list.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(b => {
    const st = { pending: 'Čeka odobrenje', accepted: 'Odobreno', rejected: 'Odbijeno', alternative: 'Čeka dogovor' }[b.status] || b.status;
    const sm = esc(b.lastMessage || '').replace(/'/g, "\\'");
    let h = '<div class="booking"><b>' + esc(b.name) + ' · ' + b.qty + ' m³</b> <span class="badge">' + st + '</span>';
    h += '<p class="muted">📅 ' + b.date + ' u ' + b.time + ' · 📞 <a href="tel:' + esc(b.phone) + '">' + esc(b.phone) + '</a><br>📍 ' + esc(b.address) + '<br>🪚 ' + esc(b.service) + ' · 💰 ' + (b.qty * (b.rate || 1000)).toLocaleString('sr-RS') + ' din' + (b.note ? '<br>📝 ' + esc(b.note) : '') + '</p>';
    if (b.status === 'pending') {
      h += '<button onclick="approve(\'' + b.id + '\')">Odobri</button><button class="red" onclick="reject(\'' + b.id + '\')">Odbij</button>';
      h += '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed #ccc"><label>Drugi termin:</label><div class="grid"><input type="date" id="nd' + b.id + '" min="' + today() + '" value="' + b.date + '"><input type="time" id="nt' + b.id + '" value="' + b.time + '"></div><button class="alt" onclick="propose(\'' + b.id + '\')">Pošalji predlog</button></div>';
    }
    if (b.status === 'alternative') {
      h += '<div class="notice">Predloženo: ' + b.proposedDate + ' u ' + b.proposedTime + '</div><button onclick="confirmAlt(\'' + b.id + '\')">Potvrdi</button><button class="red" onclick="reject(\'' + b.id + '\')">Odbij</button>';
    }
    if (b.lastMessage) {
      h += '<div class="notice"><b>Poruka:</b><br>' + esc(b.lastMessage) + '<br><br><button class="wa" onclick="wa(\'' + esc(b.phone) + '\',\'' + sm + '\')">WhatsApp</button><button class="alt" onclick="sms(\'' + esc(b.phone) + '\',\'' + sm + '\')">SMS</button></div>';
    }
    h += '<div style="text-align:right;margin-top:8px"><button class="alt" style="font-size:12px;padding:6px 10px" onclick="del(\'' + b.id + '\')">Obriši</button></div></div>';
    return h;
  }).join('') : 'Još nema zahteva.';
}
