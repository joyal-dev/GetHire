// dashboard.js - My Jobs & Applications

function renderMyJobs() {
    const container = document.getElementById('my-jobs-list');
    if (!container) return;

    container.innerHTML = userPostedJobs.map(job => `
        <div class="bg-white border rounded-3xl p-6 flex justify-between items-center">
            <div>
                <h4 class="font-semibold">${job.title}</h4>
                <p class="text-sm text-gray-500">${job.company} • ${job.location}</p>
            </div>
            <div class="flex gap-4">
                <button onclick="deleteJob('${job.id}')" class="text-red-500">Delete</button>
                ${job.status === 'pending' ? 
                    `<button onclick="approveJob('${job.id}')" class="bg-emerald-500 text-white px-6 py-2 rounded-3xl text-sm">Approve</button>` : ''}
            </div>
        </div>
    `).join('');
}

function approveJob(id) {
    const job = userPostedJobs.find(j => j.id === id);
    if (job) job.status = 'published';
    savePostedJobs();
    renderMyJobs();
    showToast('Job approved and published!');
}

function deleteJob(id) {
    if (!confirm('Delete this job?')) return;
    userPostedJobs = userPostedJobs.filter(j => j.id !== id);
    savePostedJobs();
    renderMyJobs();
}

function renderApplications() {
    const container = document.getElementById('applications-list');
    if (!container) return;

    container.innerHTML = userApplications.map(app => `
        <div class="bg-white border rounded-3xl p-6 flex justify-between">
            <div>
                <h4 class="font-semibold">${app.jobTitle}</h4>
                <p class="text-gray-500">${app.company}</p>
            </div>
            <div class="text-right">
                <span class="font-medium ${app.status === 'Shortlisted' ? 'text-amber-600' : 'text-emerald-600'}">${app.status}</span>
                <p class="text-xs text-gray-400 mt-1">${new Date(app.appliedDate).toLocaleDateString()}</p>
            </div>
        </div>
    `).join('');
}

function quickApply(id) {
    const job = [...currentJobs, ...userPostedJobs].find(j => j.id === id);
    if (!job) return;

    const application = {
        id: 'app-' + Date.now(),
        jobId: id,
        jobTitle: job.title,
        company: job.company,
        status: 'Applied',
        appliedDate: new Date().toISOString()
    };

    userApplications.unshift(application);
    saveApplications();
    renderApplications();
    showToast('Application submitted successfully!');
}