import { checkAuth } from "./auth.js";

document.addEventListener("DOMContentLoaded", async () => {
    const user = await checkAuth();
    if (!user) return;

    document.getElementById("username-placeholder").textContent = user.username;
    const response = await fetch(`/api/users/${user.username}/stats`, {
        credentials: "include",
    });
    const { phase_distribution: phases } = await response.json();

    new Chart(document.getElementById("phaseChart"), {
        type: "bar",
        data: {
            labels: Object.keys(phases).map(phase => `Phase ${phase}`),
            datasets: [{
                label: "Vokabeln",
                data: Object.values(phases),
                backgroundColor: "#36765a",
                borderRadius: 5,
                maxBarThickness: 64,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            color: "#52665d",
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true, ticks: { precision: 0 } },
            },
        },
    });
});
