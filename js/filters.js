// filters.js - Search and filtering logic

let filteredJobs = [];
let jobsDisplayCount = 20;
const JOBS_INCREMENT = 20;

function applyFilters() {
    let filtered = [...currentJobs];

    const query = (document.getElementById('search-query')?.value || '').trim().toLowerCase();
    const role = document.getElementById('filter-role')?.value;
    const type = document.getElementById('filter-type')?.value;
    const location = document.getElementById('filter-location')?.value;
    const minSal = parseFloat(document.getElementById('salary-min')?.value) || 0;
    const maxSalValue = document.getElementById('salary-max')?.value;
    const maxSal = maxSalValue ? parseFloat(maxSalValue) : Infinity;
    const sort = document.getElementById('sort-select')?.value;

    if (query) {
        filtered = filtered.filter(job => {
            const searchable = `${job.title} ${job.company} ${(job.skills || []).join(' ')} ${job.location || ''}`.toLowerCase();
            return searchable.includes(query);
        });
    }

    if (role) {
        filtered = filtered.filter(job => job.title.toLowerCase().includes(role.toLowerCase()));
    }

    if (type) {
        filtered = filtered.filter(job => (job.type || '').toLowerCase() === type.toLowerCase());
    }

    if (location) {
        filtered = filtered.filter(job => (job.location || '').toLowerCase() === location.toLowerCase());
    }

    if (minSal) {
        filtered = filtered.filter(job => (job.salaryMin || 0) >= minSal);
    }

    if (maxSal !== Infinity) {
        filtered = filtered.filter(job => (job.salaryMax || 0) <= maxSal);
    }

    if (sort === 'salary-high') {
        filtered.sort((a, b) => (b.salaryMax || 0) - (a.salaryMax || 0));
    } else {
        filtered.sort((a, b) => b.postedDate - a.postedDate);
    }

    filteredJobs = filtered;
    jobsDisplayCount = Math.min(JOBS_INCREMENT, filteredJobs.length || JOBS_INCREMENT);
    renderJobs(filteredJobs.slice(0, jobsDisplayCount), filteredJobs.length > jobsDisplayCount);
    return filteredJobs;
}

function loadMoreJobs() {
    if (!filteredJobs.length) return;
    jobsDisplayCount = Math.min(filteredJobs.length, jobsDisplayCount + JOBS_INCREMENT);
    renderJobs(filteredJobs.slice(0, jobsDisplayCount), filteredJobs.length > jobsDisplayCount);
}
