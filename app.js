// GET SAVED REQUESTS
function getRequests() {
    try {
        return JSON.parse(localStorage.getItem("ecocycle_requests")) || [];
    } catch (error) {
        return [];
    }
}

// SAVE REQUESTS
function saveRequests(requests) {
    localStorage.setItem("ecocycle_requests", JSON.stringify(requests));
}

// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// GENERATE REQUEST ID
function generateRequestID() {
    return "EC" + Date.now().toString().slice(-8);
}

// DISPLAY ALL REQUESTS AND DASHBOARDS
function displayRequests() {

    const requests = getRequests();

    // DASHBOARD STATISTICS
    const totalItems = requests.reduce(
        (sum, item) => sum + Number(item.quantity), 0
    );

    const totalWeight = requests.reduce(
        (sum, item) => sum + Number(item.weight), 0
    );

    const pendingRequests = requests.filter(
        item => item.status === "Pending"
    ).length;

    document.getElementById("itemCount").textContent = totalItems;
    document.getElementById("requestCount").textContent = requests.length;
    document.getElementById("weightTotal").textContent =
        totalWeight.toFixed(1) + " kg";
    document.getElementById("pendingCount").textContent = pendingRequests;


    // USER REQUEST TABLE
    const requestRows = document.getElementById("requestRows");

    if (requests.length === 0) {

        requestRows.innerHTML = `
            <tr>
                <td colspan="9" class="empty">
                    No requests submitted yet.
                </td>
            </tr>
        `;

    } else {

        requestRows.innerHTML = requests.map(item => `

            <tr>
                <td>${escapeHTML(item.id)}</td>
                <td>${escapeHTML(item.person)}</td>
                <td>${escapeHTML(item.category)}</td>
                <td>${escapeHTML(item.quantity)}</td>
                <td>${escapeHTML(item.weight)} kg</td>
                <td>${escapeHTML(item.method)}</td>
                <td>${escapeHTML(item.date)}</td>
                <td>
                    <span class="status">
                        ${escapeHTML(item.status)}
                    </span>
                </td>
                <td>
                    <button class="delete-btn" data-id="${escapeHTML(item.id)}">
                        Delete
                    </button>
                </td>
            </tr>

        `).join("");

    }


    // COLLECTION AGENT DASHBOARD
    const agentRows = document.getElementById("agentRows");

    if (requests.length === 0) {

        agentRows.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    No collection requests available.
                </td>
            </tr>
        `;

    } else {

        agentRows.innerHTML = requests.map(item => {

            let actionButton = "";

            if (item.status === "Pending") {

                actionButton = `
                    <button class="action-btn"
                        data-id="${escapeHTML(item.id)}"
                        data-status="Accepted">
                        Accept
                    </button>
                `;

            } else if (item.status === "Accepted") {

                actionButton = `
                    <button class="action-btn"
                        data-id="${escapeHTML(item.id)}"
                        data-status="Collected">
                        Mark Collected
                    </button>
                `;

            } else if (item.status === "Collected") {

                actionButton = `
                    <button class="action-btn"
                        data-id="${escapeHTML(item.id)}"
                        data-status="Recycled">
                        Mark Recycled
                    </button>
                `;

            } else {

                actionButton = `
                    <span class="completed-label">✓ Completed</span>
                `;

            }

            return `
                <tr>
                    <td>${escapeHTML(item.id)}</td>
                    <td>${escapeHTML(item.person)}</td>
                    <td>${escapeHTML(item.phone)}</td>
                    <td>${escapeHTML(item.address)}</td>
                    <td>${escapeHTML(item.category)}</td>
                    <td>
                        <span class="status">
                            ${escapeHTML(item.status)}
                        </span>
                    </td>
                    <td>${actionButton}</td>
                </tr>
            `;

        }).join("");

    }

}


// REGISTER E-WASTE FORM
const form = document.getElementById("ewasteForm");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const person = document.getElementById("person").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const category = document.getElementById("category").value;
    const quantity = Number(document.getElementById("quantity").value);
    const weight = Number(document.getElementById("weight").value);
    const method = document.getElementById("method").value;
    const address = document.getElementById("address").value.trim();
    const notes = document.getElementById("notes").value.trim();

    if (!/^[6-9][0-9]{9}$/.test(phone)) {
        alert("Please enter a valid 10-digit Indian mobile number.");
        return;
    }

    if (quantity < 1 || weight <= 0) {
        alert("Please enter a valid quantity and weight.");
        return;
    }

    const newRequest = {

        id: generateRequestID(),
        person: person,
        phone: phone,
        category: category,
        quantity: quantity,
        weight: weight,
        method: method,
        address: address,
        notes: notes,
        date: new Date().toLocaleDateString(),
        status: "Pending"

    };

    const requests = getRequests();

    requests.push(newRequest);

    saveRequests(requests);

    displayRequests();

    document.getElementById("formMessage").textContent =
        "Your e-waste request has been submitted successfully!";

    form.reset();

});


// DELETE REQUEST
document.getElementById("requestRows").addEventListener(
    "click",
    function(event) {

        const button = event.target.closest("button.delete-btn");

        if (!button) return;

        const requestID = button.dataset.id;

        const confirmDelete = confirm(
            "Are you sure you want to delete this request?"
        );

        if (!confirmDelete) return;

        const requests = getRequests().filter(
            item => item.id !== requestID
        );

        saveRequests(requests);

        displayRequests();

    }
);


// COLLECTION AGENT ACTIONS
document.getElementById("agentRows").addEventListener(
    "click",
    function(event) {

        const button = event.target.closest("button[data-status]");

        if (!button) return;

        const requestID = button.dataset.id;
        const newStatus = button.dataset.status;

        const requests = getRequests();

        const request = requests.find(
            item => item.id === requestID
        );

        if (!request) return;

        request.status = newStatus;

        saveRequests(requests);

        displayRequests();

        alert(
            "Request " + requestID +
            " updated to " + newStatus
        );

    }
);


// DISPLAY DATA WHEN PAGE LOADS
displayRequests();