
/* ==========================================
   PAWCARE - VETERINARY APPOINTMENT SYSTEM
   ========================================== */

// API CONFIGURATION

const API_URL = "http://localhost:8080/api/veterinary-appointments";

let appointments = [];
let alertTimer;


// DOM SHORTCUT

const $ = id => document.getElementById(id);


// LOAD DATA WHEN PAGE OPENS

document.addEventListener("DOMContentLoaded", loadAppointments);


// ==========================================
// API STATUS
// ==========================================

function setConnection(online) {

    $("statusDot").className =
        online ? "status-dot online" : "status-dot offline";

    $("statusText").textContent =
        online ? "API connected" : "API unavailable";
}


// ==========================================
// ALERT MESSAGE
// ==========================================

function showAlert(message, type = "success") {

    $("alertBox").textContent = message;

    $("alertBox").className = `alert ${type}`;

    clearTimeout(alertTimer);

    alertTimer = setTimeout(() => {
        $("alertBox").classList.add("hidden");
    }, 4500);
}


// ==========================================
// READ RESPONSE
// ==========================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}


function getErrorMessage(data, response) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {

        return data.message ||
            data.error ||
            data.detail ||
            `Request failed (${response.status})`;
    }

    return `Request failed (${response.status})`;
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}


// ==========================================
// FORMAT CURRENCY
// ==========================================

function rupees(value) {

    const amount = Number(value);

    return Number.isFinite(amount)
        ? new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount)
        : "₹0";
}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(value) {

    if (!value) return "—";

    const parts = String(value).split("-");

    if (
        parts.length === 3 &&
        parts[0].length === 4
    ) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    return String(value);
}


// ==========================================
// FORMAT TIME
// ==========================================

function formatTime(value) {

    if (!value) return "—";

    const parts = String(value).split(":");

    if (parts.length >= 2) {

        let hour = Number(parts[0]);

        const minute = parts[1];

        const suffix = hour >= 12 ? "PM" : "AM";

        hour = hour % 12 || 12;

        return `${String(hour).padStart(2, "0")}:${minute} ${suffix}`;
    }

    return String(value);
}


// ==========================================
// GET - ALL APPOINTMENTS
// ==========================================

async function loadAppointments() {

    $("appointmentTableBody").innerHTML = `
        <tr>
            <td colspan="8" class="empty">
                Loading appointments...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            }
        });

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!Array.isArray(data)) {
            throw new Error("GET API must return a JSON array.");
        }

        appointments = data;

        setConnection(true);

        renderAll();

    } catch (error) {

        appointments = [];

        setConnection(false);

        updateStats();

        updateFilters();

        $("appointmentTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    Unable to load appointments.
                    <br><br>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check whether your Spring Boot application is running.
                </td>
            </tr>
        `;

        $("recordCount").textContent = "Showing 0 appointments";

        showAlert(error.message, "error");
    }
}


// ==========================================
// RENDER ALL SECTIONS
// ==========================================

function renderAll() {

    updateStats();

    updateFilters();

    renderTable();
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateStats() {

    const total = appointments.length;

    const scheduled = appointments.filter(
        a => String(a.appointmentStatus || "").toLowerCase() === "scheduled"
    ).length;

    const completed = appointments.filter(
        a => String(a.appointmentStatus || "").toLowerCase() === "completed"
    ).length;

    const fees = appointments.reduce(
        (sum, a) => sum + (Number(a.consultationFee) || 0),
        0
    );

    $("totalAppointments").textContent = total;

    $("scheduledCount").textContent = scheduled;

    $("completedCount").textContent = completed;

    $("totalFees").textContent = rupees(fees);
}


// ==========================================
// FILTER OPTIONS
// ==========================================

function updateFilters() {

    const petSelect = $("petFilter");

    const statusSelect = $("statusFilter");

    const oldPet = petSelect.value;

    const oldStatus = statusSelect.value;


    const pets = [
        ...new Set(
            appointments
                .map(a => String(a.petType || "").trim())
                .filter(Boolean)
        )
    ].sort();


    const statuses = [
        ...new Set(
            appointments
                .map(a => String(a.appointmentStatus || "").trim())
                .filter(Boolean)
        )
    ].sort();


    petSelect.innerHTML =
        '<option value="">All pet types</option>' +
        pets.map(p =>
            `<option value="${escapeHTML(p)}">${escapeHTML(p)}</option>`
        ).join("");


    statusSelect.innerHTML =
        '<option value="">All statuses</option>' +
        statuses.map(s =>
            `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`
        ).join("");


    if (pets.includes(oldPet)) {
        petSelect.value = oldPet;
    }

    if (statuses.includes(oldStatus)) {
        statusSelect.value = oldStatus;
    }
}


// ==========================================
// STATUS CSS CLASS
// ==========================================

function statusClass(status) {

    const value = String(status || "").toLowerCase();

    if (value === "scheduled") return "status-scheduled";

    if (value === "confirmed") return "status-confirmed";

    if (value === "completed") return "status-completed";

    if (value === "cancelled") return "status-cancelled";

    return "status-scheduled";
}


// ==========================================
// GET - DISPLAY APPOINTMENTS
// ==========================================

function renderTable() {

    const query = $("searchInput").value.trim().toLowerCase();

    const petFilter = $("petFilter").value;

    const statusFilter = $("statusFilter").value;

    const sort = $("sortFilter").value;


    const rows = appointments.filter(a => {

        const searchable = [
            a.petName,
            a.ownerName,
            a.petType,
            a.veterinarianName,
            a.appointmentStatus
        ].join(" ").toLowerCase();

        return searchable.includes(query)
            && (!petFilter || a.petType === petFilter)
            && (!statusFilter || a.appointmentStatus === statusFilter);
    });


    // SORT

    rows.sort((a, b) => {

        const dateA = `${a.appointmentDate || ""}T${a.appointmentTime || "00:00"}`;

        const dateB = `${b.appointmentDate || ""}T${b.appointmentTime || "00:00"}`;

        if (sort === "date-desc") {
            return dateB.localeCompare(dateA);
        }

        if (sort === "fee-desc") {
            return Number(b.consultationFee) - Number(a.consultationFee);
        }

        if (sort === "fee-asc") {
            return Number(a.consultationFee) - Number(b.consultationFee);
        }

        if (sort === "pet-asc") {
            return String(a.petName || "")
                .localeCompare(String(b.petName || ""));
        }

        return dateA.localeCompare(dateB);
    });


    if (!rows.length) {

        $("appointmentTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    No appointments found.
                    <br><br>
                    Try changing your search or filters.
                </td>
            </tr>
        `;

    } else {

        $("appointmentTableBody").innerHTML = rows.map(a => {

            return `
                <tr>

                    <td>
                        <div class="pet-name">
                            🐾 ${escapeHTML(a.petName)}
                        </div>

                        <div class="pet-id">
                            ID: ${escapeHTML(a.appointmentId)}
                        </div>
                    </td>

                    <td>${escapeHTML(a.ownerName)}</td>

                    <td>
                        <span class="pet-pill">
                            ${escapeHTML(a.petType)}
                        </span>
                    </td>

                    <td>${escapeHTML(a.veterinarianName)}</td>

                    <td>
                        <strong>${escapeHTML(formatDate(a.appointmentDate))}</strong>
                        <br>
                        ${escapeHTML(formatTime(a.appointmentTime))}
                    </td>

                    <td class="fee">
                        ${rupees(a.consultationFee)}
                    </td>

                    <td>
                        <span class="status-pill ${statusClass(a.appointmentStatus)}">
                            ${escapeHTML(a.appointmentStatus)}
                        </span>
                    </td>

                    <td>
                        <div class="action-group">

                            <button
                                class="action-btn view-btn"
                                data-action="view"
                                data-id="${escapeHTML(a.appointmentId)}">
                                View
                            </button>

                            <button
                                class="action-btn edit-btn"
                                data-action="edit"
                                data-id="${escapeHTML(a.appointmentId)}">
                                Edit
                            </button>

                            <button
                                class="action-btn delete-btn"
                                data-action="delete"
                                data-id="${escapeHTML(a.appointmentId)}">
                                Delete
                            </button>

                        </div>
                    </td>

                </tr>
            `;

        }).join("");
    }

    $("recordCount").textContent =
        `Showing ${rows.length} of ${appointments.length} appointments`;
}


// ==========================================
// OPEN ADD FORM
// ==========================================

function openAddForm() {

    $("appointmentForm").reset();

    $("appointmentId").value = "";

    $("modalTitle").textContent = "Book an appointment";

    $("saveBtn").textContent = "Book appointment";

    $("modalOverlay").classList.remove("hidden");

    $("petName").focus();
}


// ==========================================
// OPEN EDIT FORM
// ==========================================

function openEditForm(id) {

    const a = appointments.find(
        item => String(item.appointmentId) === String(id)
    );

    if (!a) {

        showAlert("Appointment not found. Refresh and try again.", "error");

        return;
    }

    $("appointmentId").value = a.appointmentId;

    $("petName").value = a.petName ?? "";

    $("ownerName").value = a.ownerName ?? "";

    $("petType").value = a.petType ?? "";

    $("veterinarianName").value = a.veterinarianName ?? "";

    $("appointmentDate").value = a.appointmentDate ?? "";

    $("appointmentTime").value =
        String(a.appointmentTime ?? "").substring(0, 5);

    $("consultationFee").value = a.consultationFee ?? "";

    $("appointmentStatus").value = a.appointmentStatus ?? "";

    $("modalTitle").textContent = "Update appointment";

    $("saveBtn").textContent = "Update appointment";

    $("modalOverlay").classList.remove("hidden");

    $("petName").focus();
}


// ==========================================
// CLOSE FORM
// ==========================================

function closeForm() {

    $("modalOverlay").classList.add("hidden");

    $("appointmentForm").reset();

    $("appointmentId").value = "";
}


// ==========================================
// FORM DATA
// ==========================================

function getFormData() {

    return {

        petName: $("petName").value.trim(),

        ownerName: $("ownerName").value.trim(),

        petType: $("petType").value,

        veterinarianName: $("veterinarianName").value.trim(),

        appointmentDate: $("appointmentDate").value,

        appointmentTime: $("appointmentTime").value,

        consultationFee: Number($("consultationFee").value),

        appointmentStatus: $("appointmentStatus").value

    };
}


// ==========================================
// VALIDATION
// ==========================================

function validateForm(data) {

    if (
        !data.petName ||
        !data.ownerName ||
        !data.petType ||
        !data.veterinarianName ||
        !data.appointmentDate ||
        !data.appointmentTime ||
        !data.appointmentStatus
    ) {
        return "Please complete all required fields.";
    }

    if (
        !Number.isFinite(data.consultationFee) ||
        data.consultationFee < 0
    ) {
        return "Consultation fee cannot be negative.";
    }

    return "";
}


// ==========================================
// POST AND PUT
// ==========================================

$("appointmentForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("appointmentId").value;

    const editing = Boolean(id);

    const data = getFormData();

    const error = validateForm(data);

    if (error) {

        showAlert(error, "error");

        return;
    }

    $("saveBtn").disabled = true;

    $("saveBtn").textContent =
        editing ? "Updating..." : "Booking...";


    try {

        const response = await fetch(
            editing
                ? `${API_URL}/${encodeURIComponent(id)}`
                : API_URL,
            {
                method: editing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(data)
            }
        );

        const result = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(result, response));
        }

        closeForm();

        await loadAppointments();

        showAlert(
            editing
                ? "Appointment updated successfully! 🐾"
                : "New appointment booked successfully! 🐾",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "error");

    } finally {

        $("saveBtn").disabled = false;

        $("saveBtn").textContent =
            editing ? "Update appointment" : "Book appointment";
    }

});


// ==========================================
// GET - APPOINTMENT BY ID
// ==========================================

async function viewAppointment(id) {

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );

        const a = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(a, response));
        }

        if (!a || typeof a !== "object") {
            throw new Error("Appointment details could not be read.");
        }

        const details = [

            ["Appointment ID", a.appointmentId],

            ["Pet name", "🐾 " + (a.petName ?? "")],

            ["Owner name", a.ownerName],

            ["Pet type", a.petType],

            ["Veterinarian", a.veterinarianName],

            ["Appointment date", formatDate(a.appointmentDate)],

            ["Appointment time", formatTime(a.appointmentTime)],

            ["Consultation fee", rupees(a.consultationFee)],

            ["Appointment status", a.appointmentStatus]

        ];

        $("viewDetails").innerHTML = details.map(([label, value]) => {

            return `
                <div class="detail-card">
                    <div class="detail-label">${escapeHTML(label)}</div>
                    <div class="detail-value">${escapeHTML(value ?? "—")}</div>
                </div>
            `;

        }).join("");

        $("viewOverlay").classList.remove("hidden");

    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// CLOSE VIEW MODAL
// ==========================================

function closeView() {

    $("viewOverlay").classList.add("hidden");
}


// ==========================================
// DELETE APPOINTMENT
// ==========================================

async function deleteAppointment(id) {

    const a = appointments.find(
        item => String(item.appointmentId) === String(id)
    );

    if (!a) {

        showAlert("Appointment not found. Refresh and try again.", "error");

        return;
    }

    const confirmed = window.confirm(
        `Are you sure you want to delete the appointment for ${a.petName}?`
    );

    if (!confirmed) return;


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: {
                    Accept: "application/json"
                }
            }
        );

        const result = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(result, response));
        }

        await loadAppointments();

        showAlert(
            "Appointment deleted successfully.",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// TABLE ACTIONS
// ==========================================

$("appointmentTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "view") {
        viewAppointment(id);
    }

    if (button.dataset.action === "edit") {
        openEditForm(id);
    }

    if (button.dataset.action === "delete") {
        deleteAppointment(id);
    }

});


// ==========================================
// BUTTON EVENTS
// ==========================================

$("addBtn").addEventListener("click", openAddForm);

$("refreshBtn").addEventListener("click", loadAppointments);

$("closeBtn").addEventListener("click", closeForm);

$("cancelBtn").addEventListener("click", closeForm);

$("closeViewBtn").addEventListener("click", closeView);

$("closeViewAction").addEventListener("click", closeView);


// SEARCH

$("searchInput").addEventListener("input", renderTable);


// FILTERS

$("petFilter").addEventListener("change", renderTable);

$("statusFilter").addEventListener("change", renderTable);

$("sortFilter").addEventListener("change", renderTable);


// CLICK OUTSIDE MODAL TO CLOSE

$("modalOverlay").addEventListener("click", event => {

    if (event.target === $("modalOverlay")) {
        closeForm();
    }

});

$("viewOverlay").addEventListener("click", event => {

    if (event.target === $("viewOverlay")) {
        closeView();
    }

});


// ESCAPE KEY

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeForm();

        closeView();
    }

});
