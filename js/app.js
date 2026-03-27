// app.js - Main Application Logic

let currentUserMode = 'both';

async function initializeApp() {
    renderNavBar();
    const external = await fetchExternalJobs();
    currentJobs = [...userPostedJobs.filter(job => job.status === 'published'), ...external];
    renderDiscoverPage();
    navigateTo('discover');
}

function renderNavBar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;

    nav.innerHTML = `
        <div class="nav-inner">
            <div>
                <p class="text-xs text-cyan-500 tracking-[0.3em] uppercase mb-0">GetHire</p>
                <div class="brand">GetHire Careers</div>
            </div>
            <div class="nav-links">
                <a href="#" class="nav-link" onclick="navigateTo('discover'); return false;">Discover</a>
                <a href="#" class="nav-link" onclick="navigateTo('post-job'); return false;">My jobs</a>
            </div>
            <button class="btn-primary" onclick="navigateTo('post-job')">
                <i class="fa-solid fa-plus"></i> Post a job
            </button>
        </div>
    `;
}

function renderDiscoverPage() {
    const totalJobs = currentJobs.length;
    const remoteCount = currentJobs.filter(job => /remote|world/i.test(job.location || '')).length;
    const freshJobs = currentJobs.filter(job => Date.now() - job.postedDate <= 1000 * 60 * 60 * 24 * 7).length;
    const totalSalary = currentJobs.reduce((acc, job) => acc + (job.salaryMax || job.salaryMin || 0), 0);
    const avgSalaryValue = totalJobs ? Math.round(totalSalary / totalJobs) : 0;
    const avgSalary = avgSalaryValue ? `${avgSalaryValue} LPA` : '—';

    const locationOptions = Array.from(new Set(currentJobs.map(job => job.location || 'Remote'))).sort();
    const locationOptionsMarkup = locationOptions.map(loc => `<option value="${loc}">${loc}</option>`).join('');
    const heroChips = ['Remote-first', 'Senior Engineering', 'AI / ML', 'Product-led', 'Flexible hours'];
    const heroChipsMarkup = heroChips.map(chip => `<span class="chip">${chip}</span>`).join('');

    const pagesContainer = document.getElementById('pages');
    if (!pagesContainer) return;

    pagesContainer.innerHTML = `
        <div id="page-discover" class="page">
            <section class="hero-panel">
                <div class="hero-glow"></div>
                <div class="hero-text">
                    <p class="text-sm text-cyan-500 uppercase tracking-[0.5em] mb-4">Curated marketplace</p>
                    <h1 class="hero-title">Premium software roles. Expertly curated.</h1>
                    <p class="hero-subtitle">
                        We surface the most exciting remote and hybrid opportunities across engineering, product, and design.
                        Search, compare, and apply directly from one elevated workspace.
                    </p>
                    <button class="btn-primary" onclick="navigateTo('post-job')">
                        <i class="fa-solid fa-rocket"></i> Feature your role
                    </button>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <strong>${totalJobs}</strong>
                            <span>Live roles</span>
                        </div>
                        <div class="stat-card">
                            <strong>${remoteCount}</strong>
                            <span>Remote-friendly</span>
                        </div>
                        <div class="stat-card">
                            <strong>${avgSalary}</strong>
                            <span>Average high pay</span>
                        </div>
                        <div class="stat-card">
                            <strong>${freshJobs}</strong>
                            <span>Added this week</span>
                        </div>
                    </div>
                </div>
                <div class="ml-auto hidden lg:block max-w-sm">
                    <div class="bg-gradient-to-br from-cyan-400/40 to-blue-600/30 rounded-3xl p-6 text-white shadow-2xl">
                        <p class="text-sm uppercase tracking-[0.3em]">Highlight</p>
                        <h3 class="text-2xl font-semibold mt-3">Next-gen product teams</h3>
                        <p class="text-sm mt-2 text-white/80">
                            120+ companies hiring staff and lead engineers for distributed-first squads.
                        </p>
                        <div class="chip mt-4 bg-white bg-opacity-15 text-white border-white/40 border">Top-rated matches</div>
                    </div>
                </div>
            </section>

            <form id="search-form">
                <div class="search-panel">
                    <input id="search-query" type="search" class="search-input" placeholder="Search by role, stack, or company" oninput="applyFilters()">
                    <select id="filter-role" class="search-select" onchange="applyFilters()">
                        <option value="">Role focus</option>
                        <option value="React">React Engineer</option>
                        <option value="Node">Node.js Engineer</option>
                        <option value="Full Stack">Full Stack Engineer</option>
                        <option value="Product">Product Designer</option>
                    </select>
                    <select id="filter-location" class="search-select" onchange="applyFilters()">
                        <option value="">Anywhere</option>
                        ${locationOptionsMarkup}
                    </select>
                    <select id="filter-type" class="search-select" onchange="applyFilters()">
                        <option value="">Job type</option>
                        <option value="Full-Time">Full-Time</option>
                        <option value="Remote">Remote</option>
                        <option value="Contract">Contract</option>
                    </select>
                    <select id="sort-select" class="search-select" onchange="applyFilters()">
                        <option value="">Sort by</option>
                        <option value="latest">Newest first</option>
                        <option value="salary-high">Highest salary</option>
                    </select>
                    <input id="salary-min" type="number" min="0" class="search-input" placeholder="Min salary (LPA)" oninput="applyFilters()">
                    <input id="salary-max" type="number" min="0" class="search-input" placeholder="Max salary (LPA)" oninput="applyFilters()">
                    <button type="submit" class="search-button">
                        <i class="fa-solid fa-magnifying-glass"></i> Search roles
                    </button>
                </div>
            </form>

            <div class="flex flex-wrap gap-3 mt-4">
                ${heroChipsMarkup}
            </div>

            <div class="job-grid-wrapper mt-10">
                <div id="jobs-grid" class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"></div>
            </div>
            <div id="load-more-container" class="flex justify-center mt-8 hidden">
                <button id="load-more-btn" class="btn-primary" onclick="loadMoreJobs()">
                    <i class="fa-solid fa-arrow-down"></i> Load more roles
                </button>
            </div>
        </div>

        <div id="page-post-job" class="page hidden">
            <section class="hero-panel">
                <h2 class="text-3xl font-semibold mb-2">Post a role with GetHire</h2>
                <p class="text-gray-500 mb-6">
                    Publish your opening and reach a curated audience of senior engineers. Share role details, perks,
                    and review submissions inside the dashboard.
                </p>
                <button class="btn-primary" onclick="showToast('Job posting is coming soon!')">
                    <i class="fa-solid fa-envelope"></i> Request access
                </button>
            </section>
        </div>
    `;

    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', e => {
            e.preventDefault();
            applyFilters();
        });
    }
    applyFilters();
}

function navigateTo(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    const target = document.getElementById(`page-${page}`);
    if (target) target.classList.remove('hidden');
}

// Start the application
window.onload = initializeApp;

// Expose necessary functions globally
window.navigateTo = navigateTo;
window.showJobDetail = showJobDetail;
window.hideJobModal = hideJobModal;
window.quickApply = quickApply;
window.quickApplyFromModal = quickApply;
window.toggleBookmark = toggleBookmark;
window.applyFilters = applyFilters;
window.loadMoreJobs = loadMoreJobs;
window.addSkill = addSkill;
window.handlePostJob = handlePostJob;
window.renderMyJobs = renderMyJobs;
window.approveJob = approveJob;
window.deleteJob = deleteJob;
window.showToast = showToast;
