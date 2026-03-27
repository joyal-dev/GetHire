// ui.js - Rendering functions

function renderJobs(jobs, hasMore = false) {
    const container = document.getElementById('jobs-grid');
    if (!container) return;

    container.innerHTML = '';

    if (!jobs.length) {
        container.innerHTML = `<div class="no-results">
            No roles match the filters yet — refresh or broaden your search.
        </div>`;
        setLoadMoreVisibility(false);
        return;
    }

    jobs.forEach(job => {
        const card = document.createElement('article');
        card.className = 'job-card bg-white border border-transparent rounded-3xl p-6 cursor-pointer';

        const firstSkill = (job.skills || [])[0] || 'Focused hiring';

        card.innerHTML = `
            <div class="job-card-header">
                <span class="status-indicator">${job.isExternal ? 'External listing' : 'Your post'}</span>
                <span class="text-xs text-gray-400">${timeAgo(job.postedDate)}</span>
            </div>
            <h3 class="font-semibold text-xl mt-2">${job.title}</h3>
            <div class="job-meta">
                <span><i class="fa-solid fa-location-dot"></i> ${job.location}</span>
                <span><i class="fa-solid fa-wallet"></i> ${formatSalary(job.salaryMin, job.salaryMax)}</span>
            </div>
            <p class="text-sm text-gray-500 mt-3"><strong>Focus:</strong> ${firstSkill}</p>
            <div class="job-card-footer">
                <button onclick="event.stopPropagation(); showJobDetail('${job.id}')" class="btn-outline">
                    View details
                </button>
                <button onclick="event.stopPropagation(); quickApply('${job.id}')" class="btn-primary">
                    Apply now
                </button>
            </div>
        `;

        card.onclick = () => showJobDetail(job.id);
        container.appendChild(card);
    });

    setLoadMoreVisibility(hasMore);
}

function showJobDetail(id) {
    let job = [...currentJobs, ...userPostedJobs].find(j => j.id === id);
    if (!job) return;

    const modal = document.getElementById('job-modal');
    const modalContent = modal.querySelector('div');

    modalContent.innerHTML = `
        <div class="modal-content">
            <div class="modal-scroll">
                <div class="modal-header">
                    <div>
                        <p class="text-sm text-cyan-500 uppercase tracking-[0.3em] mb-2">In focus</p>
                        <h1 class="text-3xl font-semibold">${job.title}</h1>
                        <p class="text-cyan-600 text-xl mt-2">${job.company} • ${job.location}</p>
                    </div>
                    <span class="status-indicator">${job.type} • ${job.experience}</span>
                </div>

                <div class="job-meta mt-6 gap-6">
                    <span><strong>Salary:</strong> ${formatSalary(job.salaryMin, job.salaryMax)}</span>
                    <span><strong>Deadline:</strong> ${job.deadline || 'Rolling'}</span>
                </div>

                <div class="mt-8 prose text-gray-600">
                    <h4 class="font-medium mb-3">Job description</h4>
                    <p>${job.description}</p>
                </div>

                <div class="mt-8">
                    <h4 class="font-medium mb-3">Core competencies</h4>
                    <div class="flex flex-wrap gap-3">
                        ${(job.skills || []).map(skill => `<span class="px-5 py-2 bg-gray-100 rounded-3xl text-sm">${skill}</span>`).join('')}
                    </div>
                </div>
            </div>

            <div class="modal-footer modal-buttons">
                <button onclick="hideJobModal()" class="btn-secondary">Dismiss</button>
                <button onclick="quickApplyFromModal('${job.id}')" class="btn-primary">
                    <i class="fa-solid fa-paper-plane"></i> One-click apply
                </button>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function hideJobModal() {
    const modal = document.getElementById('job-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function toggleBookmark(id) {
    if (bookmarks.includes(id)) {
        bookmarks = bookmarks.filter(b => b !== id);
    } else {
        bookmarks.push(id);
    }
    saveBookmarks();
    showToast('Job bookmark updated');
}

function setLoadMoreVisibility(show) {
    const container = document.getElementById('load-more-container');
    if (!container) return;
    container.classList.toggle('hidden', !show);
}
