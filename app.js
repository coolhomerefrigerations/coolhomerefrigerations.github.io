var ADMIN_PIN = "7192";
var currentReceiptRecord = null;

function getVisitSettings() {
    var saved = localStorage.getItem('coolHomeVisit');
    return saved ? JSON.parse(saved) : {
        amt: "₹200",
        note: "✅ రిపేర్ చేయిస్తే విజిటింగ్ ఛార్జ్ ఉండదు (Free with repair)."
    };
}

function makePhoneCall(num) {
    var clean = num.replace(/\D/g, '').slice(-10);
    window.top.location.href = "tel:+91" + clean;
}

function openWhatsAppChat(num, messageText) {
    var clean = num.replace(/\D/g, '').slice(-10);
    var url = "https://" + "wa.me/91" + clean + "?text=" + encodeURIComponent(messageText);
    window.open(url, "_blank");
}

function toggleRateModal(show) {
    var m = document.getElementById('rateModal');
    if (show) {
        var v = getVisitSettings();
        document.getElementById('dispVisitAmt').innerText = v.amt;
        document.getElementById('dispVisitNote').innerText = v.note;
        m.classList.remove('hidden');
    } else {
        m.classList.add('hidden');
    }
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
        document.getElementById('pinInput').value = "";
    }
}

function checkPin() {
    if (document.getElementById('pinInput').value === ADMIN_PIN) {
        document.getElementById('pinSection').classList.add('hidden');
        document.getElementById('adminSection').classList.remove('hidden');
        refreshAdminDashboard();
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

    var reqs = JSON.parse(localStorage.getItem('coolHomeReqs') || '[]');
    var newReq = {
        id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
        date: new Date().toLocaleDateString('en-IN'),
        name: name,
        phone: phone,
        address: address,
        appliance: appliance,
        problem: problem,
        status: 'Pending'
    };
    reqs.unshift(newReq);
    localStorage.setItem('coolHomeReqs', JSON.stringify(reqs));

    var msg = "❄️ *NEW SERVICE BOOKING - COOL HOME REFRIGERATIONS*\n" +
              "━━━━━━━━━━━━━━━━━━\n" +
              "👤 *Name:* " + name + "\n" +
              "📱 *Phone:* " + phone + "\n" +
              "📍 *Address:* " + address + "\n" +
              "🛠️ *Appliance:* " + appliance + "\n" +
              "⚠️ *Problem:* " + problem + "\n" +
              "━━━━━━━━━━━━━━━━━━\n" +
              "దయచేసి త్వరగా సంప్రదించండి.";

    document.getElementById('bookingForm').reset();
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
    var list = getReviews();
    var html = "";
    var total = 0;
    list.forEach(function(r) {
        total += Number(r.rating);
        var stars = "⭐".repeat(Number(r.rating));
        html += '<div class="review-card"><b>' + r.name + '</b> ' + stars + '<p>"' + r.text + '"</p></div>';
    });
    document.getElementById('reviewsContainer').innerHTML = html;
    document.getElementById('avgRating').innerText = (total / list.length).toFixed(1);
}

function submitReview() {
    var name = document.getElementById('revName').value.trim();
    var rating = document.getElementById('revRating').value;
    var text = document.getElementById('revText').value.trim();
    if (!name || !text) {
        alert("దయచేసి మీ పేరు మరియు అభిప్రాయం రాయండి!");
        return;
    }
    var list = getReviews();
    list.unshift({ name: name, rating: rating, text: text });
    localStorage.setItem('coolHomeReviews', JSON.stringify(list));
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
    var hasAnyRate = false;
    document.querySelectorAll('#wWorkCheckboxes .part-row').forEach(function(row) {
        var chk = row.querySelector('input[type="checkbox"]');
        var val = Number(row.querySelector('.part-rate-input').value) || 0;
        if (chk.checked && val > 0) {
            sum += val;
            hasAnyRate = true;
        }
    });
    if (hasAnyRate) {
        document.getElementById('wCharge').value = sum;
        calcBalancePreview();
    }
}

function getSelectedWorkSummary() {
    var list = [];
    document.querySelectorAll('#wWorkCheckboxes .part-row').forEach(function(row) {
        var chk = row.querySelector('input[type="checkbox"]');
        var val = Number(row.querySelector('.part-rate-input').value) || 0;
        if (chk.checked) {
            list.push(val > 0 ? (chk.value + " ₹" + val) : chk.value);
        }
    });
    return list.join(", ");
}

function calcBalancePreview() {
    var total = Number(document.getElementById('wCharge').value) || 0;
    var adv = Number(document.getElementById('wAdvance').value) || 0;
    var bal = Math.max(0, total - adv);
    var box = document.getElementById('balPreviewBox');
    if (adv > 0 && bal > 0) {
        box.innerText = "Total: ₹" + total + " | Advance: ₹" + adv + " | Balance Due: ₹" + bal;
    } else {
        box.innerText = "Total Paid: ₹" + total + " | Balance Due: ₹0";
    }
}

function saveWarrantyRecord() {
    var name = document.getElementById('wName').value.trim();
    var phone = document.getElementById('wPhone').value.trim();
    var address = document.getElementById('wAddress').value.trim();
    var appliance = document.getElementById('wAppliance').value;
    var workType = getSelectedWorkSummary();
    var extra = document.getElementById('wExtraNote').value.trim();
    var totalCharge = Number(document.getElementById('wCharge').value) || 0;
    var advanceInput = document.getElementById('wAdvance').value.trim();
    var advance = advanceInput === "" ? totalCharge : Number(advanceInput);
    var balance = Math.max(0, totalCharge - advance);
    var months = Number(document.getElementById('wMonths').value);
    var wSelect = document.getElementById('wMonths');
    var warrantyLabel = wSelect.options[wSelect.selectedIndex].text;

    if (!workType) {
        alert("దయచేసి కనీసం ఒక రిపేర్ / పార్ట్ ఎంచుకోండి!");
        return;
    }

    if (!name || phone.length !== 10 || !address || totalCharge <= 0) {
        alert("దయచేసి కస్టమర్ పేరు, 10 అంకెల నంబర్, అడ్రస్ మరియు బిల్ అమౌంట్ సరిగ్గా ఎంటర్ చేయండి!");
        return;
    }

    var today = new Date();
    var expiryDate = new Date();
    expiryDate.setMonth(today.getMonth() + months);

    var rec = {
        jobId: 'CHR-' + Math.floor(1000 + Math.random() * 9000),
        date: today.toLocaleDateString('en-GB').replace(/\//g, '-'),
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

    var wars = JSON.parse(localStorage.getItem('coolHomeWars') || '[]');
    wars.unshift(rec);
    localStorage.setItem('coolHomeWars', JSON.stringify(wars));

    document.getElementById('wName').value = "";
    document.getElementById('wPhone').value = "";
    document.getElementById('wAddress').value = "";
    document.getElementById('wExtraNote').value = "";
    document.getElementById('wCharge').value = "";
    document.getElementById('wAdvance').value = "";
    document.querySelectorAll('#wWorkCheckboxes input[type="checkbox"]').forEach(function(c) { c.checked = false; });
    document.querySelectorAll('#wWorkCheckboxes .part-rate-input').forEach(function(i) { i.value = ''; i.style.display = 'none'; });
    calcBalancePreview();

    refreshAdminDashboard();
    openReceiptModal(rec);
}
function openReceiptModal(rec) {
    currentReceiptRecord = rec;
    document.getElementById('receiptModal').classList.remove('hidden');
    drawPremiumReceipt(rec);
}

function closeReceiptModal() {
    document.getElementById('receiptModal').classList.add('hidden');
}

function drawPremiumReceipt(rec) {
    var canvas = document.getElementById('receiptCanvas');
    var ctx = canvas.getContext('2d');
    canvas.height = 1160;
    var W = canvas.width, H = canvas.height;

    ctx.fillStyle = "#fbf9f3";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    var grad = ctx.createLinearGradient(0, 0, W, 240);
    grad.addColorStop(0, "#09152b");
    grad.addColorStop(1, "#17386e");
    ctx.fillStyle = grad;
    ctx.fillRect(21, 21, W - 42, 225);

    ctx.fillStyle = "#d4af37";
    ctx.fillRect(21, 246, W - 42, 6);

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(50, 52, 145, 145, 22);
    ctx.fill();
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 4;
    ctx.stroke();

    var logoEl = document.getElementById('appLogoImg');
    if (logoEl && logoEl.complete && logoEl.naturalWidth > 0) {
        ctx.drawImage(logoEl, 60, 62, 125, 125);
    } else {
        ctx.fillStyle = "#0c1e3e";
        ctx.font = "bold 64px sans-serif";
        ctx.fillText("❄️", 85, 145);
    }

    ctx.fillStyle = "#e5c158";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("COOL HOME", 220, 110);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 33px sans-serif";
    ctx.fillText("REFRIGERATIONS", 220, 152);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "17px sans-serif";
    ctx.fillText("EXPERT AC, FRIDGE & HOME APPLIANCE REPAIR", 220, 188);

    ctx.fillStyle = "#09152b";
    ctx.beginPath();
    ctx.roundRect(W/2 - 175, 226, 350, 42, 21);
    ctx.fill();
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#f3e5ab";
    ctx.font = "bold 19px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OFFICIAL SERVICE RECEIPT", W/2, 254);

    ctx.fillStyle = "#0c1e3e";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("SERVICE RECEIPT & WARRANTY INVOICE", W/2, 315);
    ctx.textAlign = "left";

    ctx.fillStyle = "#fdfbf7";
    ctx.beginPath();
    ctx.roundRect(45, 345, W - 90, 150, 18);
    ctx.fill();
    ctx.strokeStyle = "#d8c27a";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#0c1e3e";
    ctx.font = "bold 21px sans-serif";
    ctx.fillText("Receipt Details", 68, 385);

    var isLive = Number(rec.months) > 0 && Number(rec.expiryTime) > Date.now();
    var hasWarranty = Number(rec.months) > 0;
    if (hasWarranty) {
        ctx.fillStyle = isLive ? "#16a34a" : "#dc2626";
        ctx.beginPath();
        ctx.roundRect(W - 245, 358, 175, 34, 17);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isLive ? "● LIVE WARRANTY" : "● EXPIRED", W - 157, 380);
        ctx.textAlign = "left";
    }

    ctx.strokeStyle = "#e5d8b0";
    ctx.beginPath(); ctx.moveTo(68, 400); ctx.lineTo(W - 68, 400); ctx.stroke();

    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#334155";
    ctx.fillText("Job ID:", 68, 435);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(rec.jobId, 240, 435);

    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#334155";
    ctx.fillText("Date:", 68, 472);
    ctx.fillStyle = "#0f172a";
    ctx.fillText(rec.date, 240, 472);

    ctx.fillStyle = "#fdfbf7";
    ctx.beginPath();
    ctx.roundRect(45, 528, W - 90, 295, 18);
    ctx.fill();
    ctx.strokeStyle = "#d8c27a";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#0c1e3e";
    ctx.font = "bold 21px sans-serif";
    ctx.fillText("Customer & Appliance Details", 68, 568);
    ctx.strokeStyle = "#e5d8b0";
    ctx.beginPath(); ctx.moveTo(68, 583); ctx.lineTo(W - 68, 583); ctx.stroke();

    var wLabel = Number(rec.months) === 12 ? "1 Yr Compressor" : (rec.months + " Months");
    var wFull = hasWarranty ? (wLabel + " (Till " + rec.expiry + ")") : "No Warranty";

    var workStr = rec.workType || "";
    var line1 = workStr;
    var line2 = "";
    if (workStr.length > 34) {
        var splitIdx = workStr.lastIndexOf(",", 34);
        if (splitIdx === -1) splitIdx = 34;
        line1 = workStr.slice(0, splitIdx + 1).trim();
        line2 = workStr.slice(splitIdx + 1).trim();
        if (line2.length > 36) line2 = line2.slice(0, 35) + "...";
    }

    var yPos = 620;
    ctx.font = "20px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText("Customer Name:", 68, yPos);
    ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText(rec.name, 245, yPos);
    yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText("Phone:", 68, yPos);
    ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText(rec.phone, 245, yPos);
    yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText("Appliance:", 68, yPos);
    ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText(rec.appliance, 245, yPos);
    yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText("Service / Part:", 68, yPos);
    ctx.font = "bold 18px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText(line1, 245, yPos);
    if (line2) {
        yPos += 26;
        ctx.fillText(line2, 245, yPos);
    }
    yPos += 38;

    ctx.font = "20px sans-serif"; ctx.fillStyle = "#334155"; ctx.fillText("Warranty:", 68, yPos);
    if (hasWarranty) {
        ctx.fillStyle = isLive ? "#15803d" : "#b91c1c";
        ctx.font = "bold 19px sans-serif";
    } else {
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 20px sans-serif";
    }
    ctx.fillText(wFull, 245, yPos);

    ctx.fillStyle = "#0c1e3e";
    ctx.fillRect(21, 858, W - 42, 170);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(21, 858, W - 42, 5);
    ctx.fillRect(21, 1028, W - 42, 5);

    var isPartial = Number(rec.balance) > 0;
    if (isPartial) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "20px sans-serif";
        ctx.fillText("Total: ₹" + rec.charge + "/-  |  Advance: ₹" + rec.advance + "/-", 55, 906);
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 36px sans-serif";
        ctx.fillText("BALANCE DUE: ₹" + rec.balance + "/-", 55, 960);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "18px sans-serif";
        ctx.fillText("Payment Status: Advance Settled", 55, 1000);
    } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText("TOTAL PAID:", 55, 930);
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 46px sans-serif";
        ctx.fillText("₹" + rec.charge + "/-", 215, 933);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "19px sans-serif";
        ctx.fillText("Payment Method: Cash / Digital Verified", 55, 988);
    }

    ctx.save();
    ctx.translate(W - 135, 943);
    ctx.rotate(-0.18);
    ctx.fillStyle = isPartial ? "#b45309" : "#15803d";
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f3e5ab";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isPartial ? "ADVANCE" : "PAID &", 0, -6);
    ctx.fillText(isPartial ? "PAID" : "VERIFIED", 0, 14);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = "#0c1e3e";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("Thank you for choosing Cool Home Refrigerations!", W/2, 1072);
    ctx.fillStyle = "#334155";
    ctx.font = "18px sans-serif";
    ctx.fillText("Shanti Nagar, Chityala, Jayashankar Bhupalpally", W/2, 1104);
    ctx.fillStyle = "#64748b";
    ctx.font = "16px sans-serif";
    ctx.fillText("Expert Service • Quality Guaranteed • Digital Receipt", W/2, 1132);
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
    var r = currentReceiptRecord;
    var fileName = r.jobId + '_CoolHome.png';

    canvas.toBlob(function(blob) {
        var file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({
                files: [file],
                title: 'Cool Home Refrigerations Receipt',
                text: 'Official Service Receipt (' + r.jobId + ') - Cool Home Refrigerations'
            }).catch(function(err) {
                console.log('Share cancelled', err);
            });
        } else {
            downloadReceiptImage();
            alert("📸 బిల్ ఇమేజ్ మీ ఫోన్ గ్యాలరీలో డౌన్‌లోడ్ అయింది! ఇప్పుడు WhatsApp లో కస్టమర్ చాట్ ఓపెన్ చేసి ఆ ఫోటోను పంపండి.");
        }
    }, 'image/png');
}

function renderRequestsList() {
    var area = document.getElementById('requestsListArea');
    area.innerHTML = "";
    var reqs = JSON.parse(localStorage.getItem('coolHomeReqs') || '[]');
    var q = (document.getElementById('reqSearch').value || "").toLowerCase();
    var count = 0;

    reqs.forEach(function(r, idx) {
        if (r.name.toLowerCase().indexOf(q) !== -1 || r.phone.indexOf(q) !== -1) {
            count++;
            var isDone = r.status === 'Completed';
            var card = document.createElement('div');
            card.className = 'record-card' + (isDone ? ' completed' : '');

            var hdr = document.createElement('div');
            hdr.className = 'rec-header';
            var titleB = document.createElement('b');
            titleB.innerText = r.name + ' (' + r.id + ')';
            hdr.appendChild(titleB);

            var badge = document.createElement('span');
            badge.className = 'badge-pill ' + (isDone ? 'bg-done' : 'bg-pending');
            badge.innerText = r.status;
            hdr.appendChild(badge);
            card.appendChild(hdr);

            var body = document.createElement('div');
            body.className = 'rec-body';
            var p1 = document.createElement('p'); p1.innerText = '📱 ' + r.phone + ' | 📅 ' + r.date;
            var p2 = document.createElement('p'); p2.innerText = '🛠️ ' + r.appliance + ': ' + r.problem;
            var p3 = document.createElement('p'); p3.innerText = '📍 ' + r.address;
            body.appendChild(p1); body.appendChild(p2); body.appendChild(p3);
            card.appendChild(body);

            var acts = document.createElement('div');
            acts.className = 'rec-actions';
            var bCall = document.createElement('button');
            bCall.className = 'sm-btn'; bCall.style.background = '#166534'; bCall.innerText = '📞 Call';
            bCall.onclick = function() { makePhoneCall(r.phone); };

            var bDone = document.createElement('button');
            bDone.className = 'sm-btn'; bDone.style.background = '#0c1e3e';
            bDone.innerText = isDone ? '🔄 Reopen' : '✅ Mark Done';
            bDone.onclick = function() { toggleReqStatus(idx); };

            acts.appendChild(bCall); acts.appendChild(bDone);
            card.appendChild(acts);
            area.appendChild(card);
        }
    });
    if (count === 0) area.innerText = "బుకింగ్స్ ఏవీ లేవు.";
}

function toggleReqStatus(idx) {
    var reqs = JSON.parse(localStorage.getItem('coolHomeReqs') || '[]');
    reqs[idx].status = reqs[idx].status === 'Completed' ? 'Pending' : 'Completed';
    localStorage.setItem('coolHomeReqs', JSON.stringify(reqs));
    refreshAdminDashboard();
}

function renderWarrantyList() {
    var area = document.getElementById('warrantyListArea');
    area.innerHTML = "";
    var wars = JSON.parse(localStorage.getItem('coolHomeWars') || '[]');
    var q = (document.getElementById('warSearchPhone').value || "").toLowerCase();
    var count = 0;

    wars.forEach(function(w, idx) {
        if (w.name.toLowerCase().indexOf(q) !== -1 || w.phone.indexOf(q) !== -1 || w.jobId.toLowerCase().indexOf(q) !== -1) {
            count++;
            var hasWar = Number(w.months) > 0;
            var isLive = hasWar && Number(w.expiryTime) > Date.now();
            var card = document.createElement('div');
            card.className = 'record-card warranty-card';

            var hdr = document.createElement('div');
            hdr.className = 'rec-header';
            var titleB = document.createElement('b');
            titleB.innerText = w.name + ' (' + w.jobId + ')';
            hdr.appendChild(titleB);

            var badge = document.createElement('span');
            if (!hasWar) {
                badge.className = 'badge-pill bg-pending';
                badge.innerText = 'No Warranty';
            } else {
                badge.className = 'badge-pill ' + (isLive ? 'bg-active' : 'bg-expired');
                badge.innerText = isLive ? '● Live Warranty' : 'Expired';
            }
            hdr.appendChild(badge);
            card.appendChild(hdr);

            var body = document.createElement('div');
            body.className = 'rec-body';
            var p1 = document.createElement('p'); p1.innerText = '📱 ' + w.phone + ' | 📅 ' + w.date;
            var p2 = document.createElement('p'); p2.innerText = '🛠️ ' + w.appliance + ' - ' + w.workType;
            var p3 = document.createElement('p');
            p3.innerHTML = '💰 Total: <b>₹' + w.charge + '</b> | Paid: <b>₹' + (w.advance !== undefined ? w.advance : w.charge) + '</b> | Due: <b>₹' + (w.balance || 0) + '</b>';
            var p4 = document.createElement('p'); p4.innerText = '🛡️ ' + w.warrantyText;
            body.appendChild(p1); body.appendChild(p2); body.appendChild(p3); body.appendChild(p4);
            card.appendChild(body);

            var acts = document.createElement('div');
            acts.className = 'rec-actions';
            var bBill = document.createElement('button');
            bBill.className = 'sm-btn'; bBill.style.background = '#0c1e3e'; bBill.innerText = '🧾 View Receipt';
            bBill.onclick = function() { openReceiptModal(w); };

            var bDel = document.createElement('button');
            bDel.className = 'sm-btn'; bDel.style.background = '#b91c1c'; bDel.innerText = '🗑️ Delete';
            bDel.onclick = function() { deleteWarranty(idx); };

            acts.appendChild(bBill); acts.appendChild(bDel);
            card.appendChild(acts);
            area.appendChild(card);
        }
    });
    if (count === 0) area.innerText = "వారంటీ రికార్డులు ఏవీ లేవు.";
}

function deleteWarranty(idx) {
    if (!confirm("ఈ వారంటీ రికార్డ్ డిలీట్ చేయాలా?")) return;
    var wars = JSON.parse(localStorage.getItem('coolHomeWars') || '[]');
    wars.splice(idx, 1);
    localStorage.setItem('coolHomeWars', JSON.stringify(wars));
    refreshAdminDashboard();
}

function refreshAdminDashboard() {
    var reqs = JSON.parse(localStorage.getItem('coolHomeReqs') || '[]');
    var wars = JSON.parse(localStorage.getItem('coolHomeWars') || '[]');
    var income = 0;
    wars.forEach(function(w) { income += Number(w.advance !== undefined ? w.advance : w.charge) || 0; });
    document.getElementById('statReq').innerText = reqs.length;
    document.getElementById('statWar').innerText = wars.length;
    document.getElementById('statIncome').innerText = "₹" + income;
    renderRequestsList();
    renderWarrantyList();
}

function toggleVisitEditForm() {
    var box = document.getElementById('visitEditBox');
    var v = getVisitSettings();
    document.getElementById('editVisitAmt').value = v.amt;
    document.getElementById('editVisitNote').value = v.note;
    box.classList.toggle('hidden');
}

function saveVisitSettings() {
    var amt = document.getElementById('editVisitAmt').value.trim();
    var note = document.getElementById('editVisitNote').value.trim();
    localStorage.setItem('coolHomeVisit', JSON.stringify({ amt: amt, note: note }));
    document.getElementById('visitEditBox').classList.add('hidden');
    alert("✅ Visiting Charge వివరాలు సేవ్ అయ్యాయి!");
}

function exportBackup() {
    var data = {
        reqs: JSON.parse(localStorage.getItem('coolHomeReqs') || '[]'),
        wars: JSON.parse(localStorage.getItem('coolHomeWars') || '[]'),
        reviews: getReviews()
    };
    var blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = "CoolHome_Backup_" + new Date().toISOString().slice(0,10) + ".json";
    a.click();
}

function importBackup(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
        var data = JSON.parse(ev.target.result);
        if (data.reqs) localStorage.setItem('coolHomeReqs', JSON.stringify(data.reqs));
        if (data.wars) localStorage.setItem('coolHomeWars', JSON.stringify(data.wars));
        if (data.reviews) localStorage.setItem('coolHomeReviews', JSON.stringify(data.reviews));
        refreshAdminDashboard();
        renderReviews();
        alert("✅ Backup విజయవంతంగా Restore అయింది!");
    };
    reader.readAsText(file);
}

renderReviews();
