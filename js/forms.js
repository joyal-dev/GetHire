// forms.js - Job posting form handling

function handlePostJob(e) {
    e.preventDefault();

    const newJob = {
        id: 'user-' + Date.now(),
        title: document.getElementById('job-title').value,
        company: document.getElementById('job-company').value || "Your Company",
        location: document.getElementById('job-location').value,
        salaryMin: parseInt(document.getElementById('salary-min-input').value) || 15,
        salaryMax: parseInt(document.getElementById('salary-max-input').value) || 40,
        type: document.getElementById('job-type').value,
        experience: document.getElementById('job-exp').value,
        skills: getCurrentSkills(),
        description: document.getElementById('job-desc').value,
        deadline: document.getElementById('job-deadline').value || "2026-04-30",
        postedDate: Date.now(),
        status: "pending",
        isExternal: false
    };

    userPostedJobs.unshift(newJob);
    savePostedJobs();

    showToast('Job posted successfully! Pending approval.');
    navigateTo('my-jobs');
    renderMyJobs();
    e.target.reset();
    document.getElementById('skills-container').innerHTML = '';
}

function getCurrentSkills() {
    const chips = document.querySelectorAll('#skills-container > div');
    return Array.from(chips).map(chip => chip.textContent.replace('×', '').trim());
}

function addSkill() {
    const input = document.getElementById('skill-input');
    if (!input.value.trim()) return;

    const container = document.getElementById('skills-container');
    const chip = document.createElement('div');
    chip.className = 'chip flex items-center gap-2 bg-cyan-50 text-cyan-700 px-4 py-1 rounded-3xl text-sm';
    chip.innerHTML = `${input.value} <span onclick="this.parentElement.remove()" class="cursor-pointer text-cyan-900">×</span>`;
    container.appendChild(chip);
    input.value = '';
}
