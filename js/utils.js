// utils.js - Helper functions

function timeAgo(timestamp) {
    const diff = Date.now() - timestamp;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return Math.floor(diff / 86400000) + 'd ago';
}

function showToast(message, duration = 2800) {
    const toast = document.getElementById('toast');
    toast.innerHTML = `
        <i class="fa-solid fa-check-circle text-emerald-400"></i>
        <span class="font-medium">${message}</span>
    `;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), duration);
}

function formatSalary(min, max) {
    if (!min || !max) return 'Competitive pay';
    return `₹${min} - ₹${max} LPA`;
}
