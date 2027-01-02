var DB_BASE = "https://" + "coolhomeapp-default-rtdb" + ".firebaseio.com";
var ADMIN_PIN = "7192";
var currentReceiptRecord = null;
var liveReqsList = JSON.parse(localStorage.getItem('coolHomeReqs') || '[]');
var liveWarsList = JSON.parse(localStorage.getItem('coolHomeWars') || '[]');

function syncFromFirebase() {
    fetch(DB_BASE + "/bookings.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            var arr = [];
            if (data) {
                Object.keys(data).forEach(function(k) {
                    var item = data[k];
                    if (item) { item._fbKey = k; arr.push(item); }
                });
                arr.sort(function(a, b) { return (b.timestamp || 0) - (a.timestamp || 0); });
            }
            liveReqsList = arr;
            localStorage.setItem('coolHomeReqs', JSON.stringify(arr));
            var adm = document.getElementById('adminSection');
            if (adm && !adm.classList.contains('hidden')) refreshAdminDashboard();
        }).catch(function(e) {});

    fetch(DB_BASE + "/warranties.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            var arr = [];
            if (data) {
                Object.keys(data).forEach(function(k) {
                    var item = data[k];
                    if (item) { item._fbKey = k; arr.push(item); }
                });
                arr.sort(function(a, b) { return (b.timestamp || 0) - (a.timestamp || 0); });
            }
            liveWarsList = arr;
            localStorage.setItem('coolHomeWars', JSON.stringify(arr));
            var adm = document.getElementById('adminSection');
            if (adm && !adm.classList.contains('hidden')) refreshAdminDashboard();
        }).catch(function(e) {});
      fetch(DB_BASE + "/reviews.json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
            if (data) {
                var arr = [];
                Object.keys(data).forEach(function(k) {
                    if (data[k]) arr.push(data[k]);
                });
                arr.sort(function(a, b) { return (b.timestamp || 0) - (a.timestamp || 0); });
                if (arr.length > 0) {
                    localStorage.setItem('coolHomeReviews', JSON.stringify(arr));
                    renderReviews();
                }
            }
        }).catch(function(e) {});

}
setInterval(syncFromFirebase, 6000);

function getVisitSettings() {
    var saved = localStorage.getItem('coolHomeVisit');
    return saved ? JSON.parse(saved) : {
        amt: "₹200",
        note: "✅ రిపేర్ చేయిస్తే విజిటింగ్ ఛార్జ్ ఉండదు (Free with repair)."
    };
}
function makePhoneCall(num) {
    var clean = String(num).replace(/\D/g, '').slice(-10);
    window.top.location.href = "tel:+91" + clean;
}

function openWhatsAppChat(num, messageText) {
    var clean = String(num).replace(/\D/g, '').slice(-10);
    var url = "https://" + "wa.me/91" + clean + "?text=" + encodeURIComponent(messageText);
    window.open(url, "_blank");
}

function toggleRateModal(show) {
    var m = document.getElementById('rateModal');
    if (!m) return;
    if (show) {
        var v = getVisitSettings();
        var aEl = document.getElementById('dispVisitAmt');
        var nEl = document.getElementById('dispVisitNote');
        if (aEl) aEl.innerText = v.amt;
        if (nEl) nEl.innerText = v.note;
        m.classList.remove('hidden');
    } else {
        m.classList.add('hidden');
    }
}

function toggleGlassMenu(id) {
    var menu = document.getElementById(id);
    document.querySelectorAll('.glass-select-menu').forEach(function(m) {
        if (m.id !== id) m.classList.add('hidden');
    });
    if (menu) menu.classList.toggle('hidden');
}

function pickGlassOpt(selectId, val, label, el) {
    var sel = document.getElementById(selectId);
    if (sel) sel.value = val;
    var lbl = document.getElementById('lbl_' + selectId);
    if (lbl) lbl.innerText = label;
    var parent = el.parentElement;
    parent.querySelectorAll('.glass-opt').forEach(function(opt) {
        opt.classList.remove('selected');
        opt.lastElementChild.innerText = '';
    });
    el.classList.add('selected');
    el.lastElementChild.innerText = '✔';
    parent.classList.add('hidden');
}

function switchTab(mode) {
    document.getElementById('customerSection').classList.add('hidden');
    document.getElementById('pinSection').classList.add('hidden');
    document.getElementById('adminSection').classList.add('hidden');
    document.getElementById('tabCustomer').classList.remove('active');
    document.getElementById('tabAdmin').classList.remove('active');

    if (mode === 'customer') {
        document.getElementById('customerSection').classList.remove('hidden');
        document.getElementById('tabCustomer').classList.add('active');
    } else {
        document.getElementById('pinSection').classList.remove('hidden');
        document.getElementById('tabAdmin').classList.add('active');
        var pIn = document.getElementById('pinInput');
        if (pIn) pIn.value = "";
        syncFromFirebase();
    }
}

function checkPin() {
    if (document.getElementById('pinInput').value === ADMIN_PIN) {
        document.getElementById('pinSection').classList.add('hidden');
        document.getElementById('adminSection').classList.remove('hidden');
        refreshAdminDashboard();
        syncFromFirebase();
    } else {
        alert("❌ తప్పు PIN! మళ్ళీ ప్రయత్నించండి.");
    }
}

function switchAdminSub(sub) {
    document.getElementById('adminSubReq').classList.add('hidden');
    document.getElementById('adminSubWar').classList.add('hidden');
    document.getElementById('subBtnReq').classList.remove('active');
    document.getElementById('subBtnWar').classList.remove('active');

    if (sub === 'req') {
        document.getElementById('adminSubReq').classList.remove('hidden');
        document.getElementById('subBtnReq').classList.add('active');
        renderRequestsList();
    } else {
        document.getElementById('adminSubWar').classList.remove('hidden');
        document.getElementById('subBtnWar').classList.add('active');
        renderWarrantyList();
    }
}
function submitCustomerBooking(e) {
    e.preventDefault();
    var name = document.getElementById('custName').value.trim();
    var phone = document.getElementById('custPhone').value.trim();
    var address = document.getElementById('custAddress').value.trim();
    var appliance = document.getElementById('custAppliance').value;
    var problem = document.getElementById('custProblem').value.trim();

    if (phone.length !== 10) {
        alert("దయచేసి 10 అంకెల మొబైల్ నంబర్ ఎంటర్ చేయండి!");
        return;
    }

    var newReq = {
        id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
        date: new Date().toLocaleDateString('en-IN'),
        timestamp: Date.now(),
        name: name,
        phone: phone,
        address: address,
        appliance: appliance,
        problem: problem,
        status: 'Pending',
              photo: selectedCustPhotoBase64
    

    };

    liveReqsList.unshift(newReq);
    localStorage.setItem('coolHomeReqs', JSON.stringify(liveReqsList));

    fetch(DB_BASE + "/bookings.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReq)
    }).then(function() { syncFromFirebase(); });

    var msg = "❄️ *NEW SERVICE BOOKING - COOL HOME REFRIGERATIONS*\n" +
              "━━━━━━━━━━━━━━━━━━\n" +
              "🆔 *ID:* " + newReq.id + "\n" +
              "👤 *Name:* " + name + "\n" +
              "📱 *Phone:* " + phone + "\n" +
              "📍 *Address:* " + address + "\n" +
              "🛠️ *Appliance:* " + appliance + "\n" +
              "⚠️ *Problem:* " + problem + "\n" +
              "━━━━━━━━━━━━━━━━━━\n" +
              "దయచేసి త్వరగా సంప్రదించండి.";

    document.getElementById('bookingForm').reset();    selectedCustPhotoBase64 = "";
    var prevEl = document.getElementById('custPhotoPreview'); if (prevEl) prevEl.style.display = 'none';

    openWhatsAppChat('9100887192', msg);
}

function getReviews() {
    var saved = localStorage.getItem('coolHomeReviews');
    return saved ? JSON.parse(saved) : [
        { name: "రమేష్ కుమార్", rating: 5, text: "సమయానికి ఇంటికి వచ్చి మా ఫ్రిజ్ గ్యాస్ ఛార్జింగ్ మరియు కూలింగ్ సమస్యను తక్కువ ఖర్చుతో బాగుచేశారు. చాలా మంచి సర్వీస్." },
        { name: "అనిల్ రెడ్డి", rating: 5, text: "వాషింగ్ మెషిన్ రిపేర్ చాలా నీట్‌గా చేశారు. వారంటీ రసీదు కూడా WhatsApp లో పంపారు. నమ్మకమైన టెక్నీషియన్." }
    ];
}

function renderReviews() {
    var container = document.getElementById('reviewsContainer');
    if (!container) return;
    var list = getReviews();
    var html = "";
    var total = 0;
    list.forEach(function(r) {
        total += Number(r.rating);
        var stars = "⭐".repeat(Number(r.rating));
        html += '<div class="review-card"><b>' + r.name + '</b> ' + stars + '<p>"' + r.text + '"</p></div>';
    });
    container.innerHTML = html;
    var avgEl = document.getElementById('avgRating');
    if (avgEl) avgEl.innerText = (total / list.length).toFixed(1);
}

function submitReview() {
    var name = document.getElementById('revName').value.trim();
    var rating = document.getElementById('revRating').value;
    var text = document.getElementById('revText').value.trim();
    if (!name || !text) {
        alert("దయచేసి మీ పేరు మరియు అభిప్రాయం రాయండి!");
        return;
    }
    var newRev = { name: name, rating: rating, text: text, timestamp: Date.now() };
    var list = getReviews();
    list.unshift(newRev);
    localStorage.setItem('coolHomeReviews', JSON.stringify(list));

    fetch(DB_BASE + "/reviews.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRev)
    }).then(function() { syncFromFirebase(); });

    document.getElementById('revName').value = "";
    document.getElementById('revText').value = "";
    renderReviews();
    alert("✅ మీ రివ్యూ విజయవంతంగా పోస్ట్ అయింది!");
}


function togglePartRate(chk) {
    var rateBox = chk.closest('.part-row').querySelector('.part-rate-input');
    if (chk.checked) {
        rateBox.style.display = 'block';
        rateBox.focus();
    } else {
        rateBox.style.display = 'none';
        rateBox.value = '';
    }
    autoCalcPartsTotal();
}

function autoCalcPartsTotal() {
    var sum = 0;
    document.querySelectorAll('#wWorkCheckboxes .part-row').forEach(function(row) {
        var chk = row.querySelector('input[type="checkbox"]');
        var val = Number(row.querySelector('.part-rate-input').value) || 0;
        if (chk && chk.checked && val > 0) sum += val;
    });
    var totalEl = document.getElementById('wTotal');
    if (totalEl) {
        totalEl.value = sum > 0 ? sum : '';
        calcBalanceDue();
    }
}

function calcBalanceDue() {
    var totalEl = document.getElementById('wTotal');
    var advEl = document.getElementById('wAdvance');
    var dispEl = document.getElementById('balanceDisplay');
    if (!totalEl || !advEl || !dispEl) return;
    var total = Number(totalEl.value) || 0;
    var adv = Number(advEl.value) || 0;
    var bal = Math.max(0, total - adv);
    if (adv > 0 && bal > 0) {
        dispEl.innerText = "Total: ₹" + total + " | Advance: ₹" + adv + " | Balance Due: ₹" + bal;
    } else {
        dispEl.innerText = "Total Paid: ₹" + total + " | Balance Due: ₹0";
    }
}

function getSelectedWorkSummary() {
    var list = [];
    document.querySelectorAll('#wWorkCheckboxes .part-row').forEach(function(row) {
        var chk = row.querySelector('input[type="checkbox"]');
        var val = Number(row.querySelector('.part-rate-input').value) || 0;
        if (chk && chk.checked) {
            list.push(val > 0 ? (chk.value + " ₹" + val) : chk.value);
        }
    });
    return list.join(", ");
}

function saveWarrantyAndGenerateReceipt() {
    var name = document.getElementById('wName').value.trim();
    var phone = document.getElementById('wPhone').value.trim();
    var address = document.getElementById('wAddress').value.trim();
    var appliance = document.getElementById('wAppliance').value;
    var workType = getSelectedWorkSummary();
    var extraEl = document.getElementById('wExtraNote');
    var extra = extraEl ? extraEl.value.trim() : "";
    var totalEl = document.getElementById('wTotal');
    var totalCharge = Number(totalEl.value) || 0;
    var advanceInput = document.getElementById('wAdvance').value.trim();
    var advance = advanceInput === "" ? totalCharge : Number(advanceInput);
    var balance = Math.max(0, totalCharge - advance);
    var wSelect = document.getElementById('wDuration');
    var months = Number(wSelect.value);
    var warrantyLabel = wSelect.options[wSelect.selectedIndex].text;

    if (!workType) return alert("దయచేసి కనీసం ఒక రిపేర్ / పార్ట్ ఎంచుకోండి!");
    if (!name || phone.length !== 10 || !address || totalCharge <= 0) {
        return alert("దయచేసి కస్టమర్ పేరు, 10 అంకెల నంబర్, అడ్రస్ మరియు బిల్ అమౌంట్ సరిగ్గా ఎంటర్ చేయండి!");
    }

    var today = new Date();
    var expiryDate = new Date();
    expiryDate.setMonth(today.getMonth() + months);

    var rec = {
        jobId: 'CHR-' + Math.floor(1000 + Math.random() * 9000),
        date: today.toLocaleDateString('en-GB').replace(/\//g, '-'),
        timestamp: Date.now(),
        name: name,
        phone: phone,
        address: address,
        appliance: appliance,
        workType: workType + (extra ? " (" + extra + ")" : ""),
        charge: totalCharge,
        advance: advance,
        balance: balance,
        months: months,
        warrantyText: months > 0 ? warrantyLabel + " (Till " + expiryDate.toLocaleDateString('en-GB').replace(/\//g, '-') + ")" : "No Warranty",
        expiry: months > 0 ? expiryDate.toLocaleDateString('en-GB').replace(/\//g, '-') : "No Warranty",
        expiryTime: months > 0 ? expiryDate.getTime() : 0
    };

    liveWarsList.unshift(rec);
    localStorage.setItem('coolHomeWars', JSON.stringify(liveWarsList));

    fetch(DB_BASE + "/warranties.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rec)
    }).then(function() { syncFromFirebase(); });

    document.getElementById('wName').value = "";
    document.getElementById('wPhone').value = "";
    document.getElementById('wAddress').value = "";
    if (extraEl) extraEl.value = "";
    totalEl.value = "";
    document.getElementById('wAdvance').value = "";
    document.querySelectorAll('#wWorkCheckboxes input[type="checkbox"]').forEach(function(c) { c.checked = false; });
    document.querySelectorAll('#wWorkCheckboxes .part-rate-input').forEach(function(i) { i.value = ''; i.style.display = 'none'; });
    calcBalanceDue();

    refreshAdminDashboard();
    openReceiptModal(rec);
}

function refreshAdminDashboard() {
    var reqCount = document.getElementById('statBookings');
    var warCount = document.getElementById('statWarranties');
    var revCount = document.getElementById('statRevenue');
    var totalRev = liveWarsList.reduce(function(sum, w) { return sum + (Number(w.charge) || 0); }, 0);

    if (reqCount) reqCount.innerText = liveReqsList.length;
    if (warCount) warCount.innerText = liveWarsList.length;
    if (revCount) revCount.innerText = "₹" + totalRev;

    renderRequestsList();
    renderWarrantyList();
}

function renderRequestsList() {
    var area = document.getElementById('requestsListArea');
    if (!area) return;
    var searchEl = document.getElementById('reqSearch');
    var q = searchEl ? searchEl.value.toLowerCase().trim() : "";

    var filtered = liveReqsList.filter(function(r) {
        return !q || (r.name && r.name.toLowerCase().includes(q)) || (r.phone && r.phone.includes(q));
    });

    if (filtered.length === 0) {
        area.innerHTML = '<p style="text-align:center; opacity:0.8; margin-top:15px;">బుకింగ్స్ ఏవీ లేవు.</p>';
        return;
    }

    var html = "";
    filtered.forEach(function(r, idx) {
        var isDone = r.status === 'Completed';
        html += '<div class="record-card">' +
            '<div class="rec-header"><b>' + r.name + ' (' + r.id + ')</b>' +
            '<span class="badge-pill ' + (isDone ? 'bg-done' : 'bg-pending') + '">' + (isDone ? '✅ Completed' : '⏳ Pending') + '</span></div>' +
            '<div class="rec-body">' +
            '<p>📱 <b>Phone:</b> ' + r.phone + ' | 📅 ' + r.date + '</p>' +
            '<p>🛠️ <b>Appliance:</b> ' + r.appliance + '</p>' +
            '<p>📍 <b>Address:</b> ' + r.address + '</p>' +
            '<p>⚠️ <b>Problem:</b> ' + r.problem + '</p>' +
                      (r.photo ? '<img src="' + r.photo + '" style="width:100%; max-height:180px; object-fit:cover; border-radius:10px; margin-top:8px; border:1px solid #ffea00;">' : '') +

            '</div>' +
            '<div class="rec-actions">' +
            '<button class="sm-btn" style="background:#16a34a;" onclick="makePhoneCall(\'' + r.phone + '\')">📞 Call</button>' +
            '<button class="sm-btn" style="background:#25d366;" onclick="openWhatsAppChat(\'' + r.phone + '\', \'నమస్కారం ' + r.name + ' గారు, Cool Home Refrigerations నుండి మీ ' + r.appliance + ' రిపేర్ గురించి సంప్రదిస్తున్నాము.\')">💬 WhatsApp</button>' +
            '<button class="sm-btn" style="background:#d97706;" onclick="toggleBookingStatus(' + idx + ')">' + (isDone ? '↩️ Pending చేయి' : '✅ Complete చేయి') + '</button>' +
            '<button class="sm-btn" style="background:#dc2626;" onclick="deleteBooking(' + idx + ')">🗑️ Delete</button>' +
            '</div></div>';
    });
    area.innerHTML = html;
}
function toggleBookingStatus(idx) {
    var item = liveReqsList[idx];
    if (!item) return;
    var newStatus = item.status === 'Completed' ? 'Pending' : 'Completed';
    liveReqsList[idx].status = newStatus;
    localStorage.setItem('coolHomeReqs', JSON.stringify(liveReqsList));
    refreshAdminDashboard();
    if (item._fbKey) {
        fetch(DB_BASE + "/bookings/" + item._fbKey + "/status.json", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newStatus)
        });
    }
}

function deleteBooking(idx) {
    var item = liveReqsList[idx];
    if (!item || !confirm("ఈ బుకింగ్ డిలీట్ చేయాలా?")) return;
    liveReqsList.splice(idx, 1);
    localStorage.setItem('coolHomeReqs', JSON.stringify(liveReqsList));
    refreshAdminDashboard();
    if (item._fbKey) {
        fetch(DB_BASE + "/bookings/" + item._fbKey + ".json", { method: "DELETE" });
    }
}

function renderWarrantyList() {
    var area = document.getElementById('warrantyListArea');
    if (!area) return;
    var searchEl = document.getElementById('warSearch');
    var q = searchEl ? searchEl.value.toLowerCase().trim() : "";

    var filtered = liveWarsList.filter(function(w) {
        return !q || (w.name && w.name.toLowerCase().includes(q)) || (w.phone && w.phone.includes(q));
    });

    if (filtered.length === 0) {
        area.innerHTML = '<p style="text-align:center; opacity:0.8; margin-top:15px;">వారంటీ రికార్డులు ఏవీ లేవు.</p>';
        return;
    }

    var html = "";
    filtered.forEach(function(w, idx) {
        var isLive = Number(w.months) > 0 && Number(w.expiryTime) > Date.now();
        var hasDue = Number(w.balance) > 0;
        html += '<div class="record-card">' +
            '<div class="rec-header"><b>' + w.name + ' (' + w.jobId + ')</b>' +
            '<span class="badge-pill ' + (isLive ? 'bg-active' : 'bg-expired') + '">' + (Number(w.months) > 0 ? (isLive ? '🛡️ Active' : '❌ Expired') : 'No Warranty') + '</span></div>' +
            '<div class="rec-body">' +
            '<p>📱 ' + w.phone + ' | 🛠️ ' + w.appliance + '</p>' +
            '<p>🔧 <b>Work:</b> ' + w.workType + '</p>' +
            '<p>💰 <b>Bill:</b> ₹' + w.charge + ' | <b>Due:</b> ₹' + (w.balance || 0) + '</p>' +
            '</div>' +
            '<div class="rec-actions">' +
            '<button class="sm-btn" style="background:#2563eb;" onclick=\'openReceiptModal(' + JSON.stringify(w).replace(/'/g, "&apos;") + ')\'>🧾 Receipt</button>' +
            (hasDue ? '<button class="sm-btn" style="background:#16a34a;" onclick="clearWarrantyDue(' + idx + ')">✅ Clear Due</button>' : '') +
            '<button class="sm-btn" style="background:#dc2626;' + (hasDue ? ' grid-column:span 2;' : '') + '" onclick="deleteWarranty(' + idx + ')">🗑️ Delete</button>' +
            '</div></div>';
    });
    area.innerHTML = html;
}

function clearWarrantyDue(idx) {
    var item = liveWarsList[idx];
    if (!item || !confirm("బ్యాలెన్స్ ₹" + item.balance + " క్లియర్ చేసి Full Paid గా మార్చాలా?")) return;
    liveWarsList[idx].advance = item.charge;
    liveWarsList[idx].balance = 0;
    localStorage.setItem('coolHomeWars', JSON.stringify(liveWarsList));
    refreshAdminDashboard();
    if (item._fbKey) {
        fetch(DB_BASE + "/warranties/" + item._fbKey + ".json", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ advance: item.charge, balance: 0 })
        });
    }
    openReceiptModal(liveWarsList[idx]);
}


function deleteWarranty(idx) {
    var item = liveWarsList[idx];
    if (!item || !confirm("ఈ వారంటీ రికార్డ్ డిలీట్ చేయాలా?")) return;
    liveWarsList.splice(idx, 1);
    localStorage.setItem('coolHomeWars', JSON.stringify(liveWarsList));
    refreshAdminDashboard();
    if (item._fbKey) {
        fetch(DB_BASE + "/warranties/" + item._fbKey + ".json", { method: "DELETE" });
    }
}

function openReceiptModal(rec) {
    currentReceiptRecord = rec;
    document.getElementById('receiptModal').classList.remove('hidden');
    drawPremiumReceipt(rec);
}

function closeReceiptModal() {
    document.getElementById('receiptModal').classList.add('hidden');
}

function drawGlassBox(ctx, x, y, w, h, r) {
    var g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "rgba(255, 255, 255, 0.20)");
    g.addColorStop(0.5, "rgba(12, 26, 56, 0.58)");
    g.addColorStop(1, "rgba(255, 255, 255, 0.12)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
}

function drawPremiumReceipt(rec) {
    var canvas = document.getElementById('receiptCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    canvas.height = 1160;
    var W = canvas.width, H = canvas.height;

    var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#050f24");
    bgGrad.addColorStop(0.5, "#0c2147");
    bgGrad.addColorStop(1, "#050f24");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    var glow = ctx.createRadialGradient(W/2, 200, 10, W/2, 200, 380);
    glow.addColorStop(0, "rgba(255, 234, 0, 0.32)");
    glow.addColorStop(0.5, "rgba(29, 78, 216, 0.25)");
    glow.addColorStop(1, "rgba(5, 15, 36, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 600);

    ctx.strokeStyle = "#ffea00";
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    drawGlassBox(ctx, 36, 36, W - 72, 205, 22);

    ctx.fillStyle = "#08142e";
    ctx.beginPath();
    ctx.roundRect(56, 62, 145, 145, 24);
    ctx.fill();
    ctx.strokeStyle = "#ffea00";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    var logoEl = document.getElementById('appLogoImg');
    if (logoEl && logoEl.complete && logoEl.naturalWidth > 0) {
        ctx.drawImage(logoEl, 64, 70, 129, 129);
    } else {
        ctx.fillStyle = "#ffea00"; ctx.font = "bold 64px sans-serif"; ctx.fillText("❄️", 90, 152);
    }

    ctx.fillStyle = "#ffea00"; ctx.font = "bold 36px sans-serif"; ctx.fillText("COOL HOME", 224, 114);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 32px sans-serif"; ctx.fillText("REFRIGERATIONS", 224, 154);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "16.5px sans-serif"; ctx.fillText("EXPERT AC, FRIDGE & HOME APPLIANCE REPAIR", 224, 188);

    ctx.fillStyle = "#ffea00";
    ctx.beginPath(); ctx.roundRect(W/2 - 185, 222, 370, 42, 21); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#02040a"; ctx.font = "bold 19px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("OFFICIAL SERVICE RECEIPT", W/2, 250);

    ctx.fillStyle = "#ffea00"; ctx.font = "bold 21px sans-serif";
    ctx.fillText("SERVICE RECEIPT & WARRANTY INVOICE", W/2, 308);
    ctx.textAlign = "left";

    drawGlassBox(ctx, 40, 336, W - 80, 155, 20);
    ctx.fillStyle = "#ffea00"; ctx.font = "bold 21px sans-serif"; ctx.fillText("Receipt Details", 65, 378);

    var isLive = Number(rec.months) > 0 && Number(rec.expiryTime) > Date.now();
    var hasWarranty = Number(rec.months) > 0;
    if (hasWarranty) {
        ctx.fillStyle = isLive ? "#16a34a" : "#dc2626";
        ctx.beginPath(); ctx.roundRect(W - 245, 350, 180, 34, 17); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(isLive ? "● LIVE WARRANTY" : "● EXPIRED", W - 155, 372);
        ctx.textAlign = "left";
    }

    ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(65, 394); ctx.lineTo(W - 65, 394); ctx.stroke();

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Job ID:", 65, 430);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 20px sans-serif"; ctx.fillText(rec.jobId, 240, 430);

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Date:", 65, 468);
    ctx.fillStyle = "#ffffff"; ctx.fillText(rec.date, 240, 468);

    drawGlassBox(ctx, 40, 515, W - 80, 315, 20);
    ctx.fillStyle = "#ffea00"; ctx.font = "bold 21px sans-serif"; ctx.fillText("Customer & Appliance Details", 65, 556);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.moveTo(65, 572); ctx.lineTo(W - 65, 572); ctx.stroke();

    var wLabel = Number(rec.months) === 12 ? "1 Yr Compressor" : (rec.months + " Months");
    var wFull = hasWarranty ? (wLabel + " (Till " + rec.expiry + ")") : "No Warranty";
    var workStr = rec.workType || "";
    var line1 = workStr, line2 = "";
    if (workStr.length > 34) {
        var splitIdx = workStr.lastIndexOf(",", 34);
        if (splitIdx === -1) splitIdx = 34;
        line1 = workStr.slice(0, splitIdx + 1).trim();
        line2 = workStr.slice(splitIdx + 1).trim();
        if (line2.length > 36) line2 = line2.slice(0, 35) + "...";
    }

    var yPos = 610;
    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Customer Name:", 65, yPos);
    ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#ffffff"; ctx.fillText(rec.name, 245, yPos); yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Phone:", 65, yPos);
    ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#ffffff"; ctx.fillText(rec.phone, 245, yPos); yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Appliance:", 65, yPos);
    ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#ffffff"; ctx.fillText(rec.appliance, 245, yPos); yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Service / Part:", 65, yPos);
    ctx.font = "bold 18px sans-serif"; ctx.fillStyle = "#ffffff"; ctx.fillText(line1, 245, yPos);
    if (line2) { yPos += 26; ctx.fillText(line2, 245, yPos); }
    yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#cbd5e1"; ctx.fillText("Warranty:", 65, yPos);
    ctx.fillStyle = hasWarranty ? (isLive ? "#4ade80" : "#f87171") : "#ffffff";
    ctx.font = "bold 19px sans-serif"; ctx.fillText(wFull, 245, yPos);

    drawGlassBox(ctx, 40, 852, W - 80, 175, 20);
    ctx.strokeStyle = "#ffea00"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(40, 852, W - 80, 175, 20); ctx.stroke();

    var isPartial = Number(rec.balance) > 0;
    if (isPartial) {
        ctx.fillStyle = "#e2e8f0"; ctx.font = "20px sans-serif";
        ctx.fillText("Total: ₹" + rec.charge + "/-  |  Advance: ₹" + rec.advance + "/-", 65, 902);
        ctx.fillStyle = "#ffea00"; ctx.font = "bold 35px sans-serif";
        ctx.fillText("BALANCE DUE: ₹" + rec.balance + "/-", 65, 956);
        ctx.fillStyle = "#bbf7d0"; ctx.font = "18px sans-serif";
        ctx.fillText("Payment Status: Advance Settled", 65, 996);
    } else {
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 22px sans-serif"; ctx.fillText("TOTAL PAID:", 65, 926);
        ctx.fillStyle = "#ffea00"; ctx.font = "bold 46px sans-serif"; ctx.fillText("₹" + rec.charge + "/-", 225, 930);
        ctx.fillStyle = "#bbf7d0"; ctx.font = "18.5px sans-serif";
        ctx.fillText("Payment Method: Cash / Digital Verified", 65, 984);
    }

    ctx.save();
    ctx.translate(W - 135, 940);
    ctx.rotate(-0.18);
    ctx.fillStyle = isPartial ? "#d97706" : "#16a34a";
    ctx.beginPath(); ctx.arc(0, 0, 64, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffea00"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(isPartial ? "ADVANCE" : "PAID &", 0, -6);
    ctx.fillText(isPartial ? "PAID" : "VERIFIED", 0, 14);
    ctx.restore();

    ctx.textAlign = "center"; ctx.fillStyle = "#ffea00"; ctx.font = "bold 20px sans-serif";
    ctx.fillText("Thank you for choosing Cool Home Refrigerations!", W/2, 1068);
    ctx.fillStyle = "#ffffff"; ctx.font = "18px sans-serif";
    ctx.fillText("Shanti Nagar, Chityala, Jayashankar Bhupalpally", W/2, 1098);
    ctx.fillStyle = "#cbd5e1"; ctx.font = "16px sans-serif";
    ctx.fillText("Expert Service • Quality Guaranteed • Digital Receipt", W/2, 1126);
    ctx.textAlign = "left";
}

function downloadReceiptImage() {
    var canvas = document.getElementById('receiptCanvas');
    var link = document.createElement('a');
    link.download = (currentReceiptRecord ? currentReceiptRecord.jobId : 'Receipt') + '_CoolHome.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function shareReceiptWhatsApp() {
    if (!currentReceiptRecord) return;
    var canvas = document.getElementById('receiptCanvas');
    canvas.toBlob(function(blob) {
        var file = new File([blob], currentReceiptRecord.jobId + '_CoolHome.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: 'Cool Home Refrigerations Receipt' });
        } else {
            downloadReceiptImage();
            alert("📸 బిల్ ఇమేజ్ గ్యాలరీలో సేవ్ అయింది! WhatsApp లో షేర్ చేయండి.");
        }
    }, 'image/png');
}

function exportBackup() {
    var data = { reqs: liveReqsList, wars: liveWarsList };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = "CoolHome_Backup_" + new Date().toLocaleDateString('en-GB').replace(/\//g, '-') + ".json";
    a.click();
}

function importBackup(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
        try {
            var parsed = JSON.parse(ev.target.result);
            if (parsed.reqs) { liveReqsList = parsed.reqs; localStorage.setItem('coolHomeReqs', JSON.stringify(liveReqsList)); }
            if (parsed.wars) { liveWarsList = parsed.wars; localStorage.setItem('coolHomeWars', JSON.stringify(liveWarsList)); }
            refreshAdminDashboard();
            alert("✅ బ్యాకప్ డేటా విజయవంతంగా రీస్టోర్ అయింది!");
        } catch (err) { alert("❌ తప్పు బ్యాకప్ ఫైల్!"); }
    };
    reader.readAsText(file);
}
var selectedCustPhotoBase64 = "";
function previewCustPhoto(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
        var img = new Image();
        img.onload = function() {
            var c = document.createElement('canvas');
            var scale = Math.min(1, 500 / img.width);
            c.width = img.width * scale;
            c.height = img.height * scale;
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            selectedCustPhotoBase64 = c.toDataURL('image/jpeg', 0.7);
            var prev = document.getElementById('custPhotoPreview');
            if (prev) { prev.src = selectedCustPhotoBase64; prev.style.display = 'block'; }
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
}

window.addEventListener('DOMContentLoaded', function() {
    renderReviews();
    refreshAdminDashboard();
    syncFromFirebase();
});
