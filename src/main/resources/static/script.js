document.addEventListener("DOMContentLoaded", () => {
    const userStr = localStorage.getItem("bankUser");
    let user = null;
    try {
        if (userStr && userStr !== "undefined") {
            user = JSON.parse(userStr);
        }
    } catch(e) {
        localStorage.removeItem("bankUser");
    }
    const path = window.location.pathname;

    if (!user && !path.includes("login.html") && !path.includes("register.html")) {
        window.location.href = "login.html";
        return;
    }

    if (user) {
        document.querySelectorAll(".user-name").forEach(el => el.textContent = user.name);
        document.querySelectorAll(".user-role").forEach(el => el.textContent = user.upiId);
    }

    const logoutBtn = document.querySelector('a[href="login.html"]');
    if (logoutBtn && !path.includes("login.html") && !path.includes("register.html")) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("bankUser");
        });
    }

    if (path.includes("login.html")) {
        const form = document.querySelector("form");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const accNo = document.querySelector('input[type="text"]').value;
            const pin = document.querySelector('input[type="password"]').value;

            try {
                const res = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier: accNo, pin: pin })
                });
                const data = await res.json();
                if (res.ok) {
                    localStorage.setItem("bankUser", JSON.stringify(data.user));
                    window.location.href = "index.html";
                } else {
                    alert(data.error || "Login failed - Invalid Phone/UPI or PIN");
                }
            } catch (err) {
                console.error(err);
                alert("Cannot connect to server. Is the Java backend running?");
            }
        });
    }

    if (path.includes("register.html")) {
        const form = document.querySelector("form");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("regName").value;
            const phone = document.getElementById("regPhone").value;
            const email = document.getElementById("regEmail").value;
            const pin = document.getElementById("regPin").value;

            try {
                const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: name, phone: phone, email: email, pin: pin })
                });
                const data = await res.json();
                if (res.ok) {
                    alert("Profile Created!\nYour UPI ID is: " + data.upiId);
                    localStorage.setItem("bankUser", JSON.stringify(data));
                    window.location.href = "link-bank.html"; // Redirect to link bank immediately
                } else {
                    alert(data.error || "Registration failed");
                }
            } catch (err) {
                console.error(err);
                alert("Server error");
            }
        });
    }

    if (path.includes("link-bank.html")) {
        const form = document.querySelector("form");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const bankName = document.getElementById("bankName").value;
            const bankAccNo = document.getElementById("bankAccNo").value;

            try {
                const res = await fetch("/api/banks/link", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId: user.id, bankName: bankName, accountNumber: bankAccNo })
                });
                const data = await res.json();
                if (res.ok) {
                    alert("Bank Linked Successfully!");
                    window.location.href = "index.html";
                } else {
                    alert(data.error || "Failed to link bank");
                }
            } catch (err) {
                console.error(err);
                alert("Server error");
            }
        });
    }

    if (path.includes("index.html") || path === "/" || path === "") {
        const transactionList = document.getElementById("transactionList");
        if (transactionList && user) {
            fetch(`/api/user/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    if(!data.user) return;
                    const u = data.user;
                    const banks = data.banks;
                    const txs = data.transactions;
                    
                    let totalBal = banks.reduce((sum, b) => sum + b.simulatedBalance, 0);
                    const balEls = document.querySelectorAll(".balance-amount");
                    if (balEls.length > 0) balEls.forEach(el => el.textContent = "₹" + totalBal.toFixed(2));
                    localStorage.setItem("bankUser", JSON.stringify(u));

                    // Add UPI QR Code dynamically (using qrcode.js API or api.qrserver.com)
                    const qrContainer = document.getElementById("qrCodeContainer");
                    if(qrContainer) {
                        qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=${u.upiId}" alt="UPI QR Code" style="border-radius: 10px; border: 4px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">`;
                    }

                    // Render transactions
                    transactionList.innerHTML = "";
                    if(txs.length === 0) {
                        transactionList.innerHTML = "<p style='padding:20px; text-align:center;'>No transactions yet.</p>";
                        return;
                    }

                    txs.forEach(tx => {
                        const isPositive = tx.toUpiId === u.upiId;
                        const amountPrefix = isPositive ? "+" : "-";
                        const amountClass = isPositive ? "positive" : "negative";
                        let icon = "fa-money-bill";
                        if(isPositive) icon = "fa-arrow-down";
                        if(!isPositive) icon = "fa-arrow-up";
                        
                        const counterpart = isPositive ? tx.fromUpiId : tx.toUpiId;

                        const txHTML = `
                            <div class="transaction-item">
                                <div class="tx-left">
                                    <div class="tx-icon ${amountClass}">
                                        <i class="fa-solid ${icon}"></i>
                                    </div>
                                    <div class="tx-details">
                                        <h4>${isPositive ? "Received from" : "Paid to"} ${counterpart}</h4>
                                        <p>${tx.date} • ${tx.description}</p>
                                    </div>
                                </div>
                                <div class="tx-right">
                                    <div class="tx-amount ${amountClass}">${amountPrefix}₹${tx.amount.toFixed(2)}</div>
                                    <div class="tx-status">${tx.status}</div>
                                </div>
                            </div>
                        `;
                        transactionList.insertAdjacentHTML("beforeend", txHTML);
                    });
                });
        }
    }

    if (path.includes("transfer.html")) {
        // Fetch linked banks to populate dropdown
        fetch(`/api/user/${user.id}`)
            .then(res => res.json())
            .then(data => {
                const banks = data.banks;
                const selectBank = document.getElementById("selectBank");
                if (selectBank) {
                    selectBank.innerHTML = "";
                    if (banks.length === 0) {
                        selectBank.innerHTML = `<option value="">No Banks Linked. Please link a bank first.</option>`;
                    } else {
                        banks.forEach(b => {
                            selectBank.innerHTML += `<option value="${b.id}">${b.bankName} (xxxx${b.accountNumber.slice(-4)}) - Bal: ₹${b.simulatedBalance}</option>`;
                        });
                    }
                }
            });

        const form = document.querySelector("form");
        if (form && user) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const toUpi = document.getElementById("toUpiId").value;
                const amount = document.getElementById("amount").value;
                const note = document.getElementById("note").value;
                const bankId = document.getElementById("selectBank").value;

                if (!bankId) {
                    alert("Please link a bank account first!");
                    return;
                }

                try {
                    const res = await fetch("/api/transactions/pay", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            fromUpiId: user.upiId,
                            toUpiId: toUpi,
                            amount: parseFloat(amount),
                            note: note,
                            bankId: bankId
                        })
                    });
                    const data = await res.json();
                    if (res.ok) {
                        alert("Payment Successful! ₹" + amount + " sent to " + toUpi);
                        window.location.href = "index.html";
                    } else {
                        alert(data.error || "Payment failed");
                    }
                } catch (err) {
                    console.error(err);
                    alert("Server error");
                }
            });
        }
    }
});
