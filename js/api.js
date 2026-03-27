// api.js - Data handling (Remotive & ArbeitNow public APIs + localStorage)

const REMOTIVE_API = "https://remotive.com/api/remote-jobs?limit=50&category=software-dev";
const ARBEIT_NOW_API = "https://www.arbeitnow.com/api/job-board-api";

let currentJobs = [];
let userPostedJobs = JSON.parse(localStorage.getItem('gethire_posted_jobs') || '[]');
let userApplications = JSON.parse(localStorage.getItem('gethire_applications') || '[]');
let bookmarks = JSON.parse(localStorage.getItem('gethire_bookmarks') || '[]');

async function fetchExternalJobs() {
    try {
        const [remotiveJobs, arbeitJobs] = await Promise.all([
            fetchRemotiveJobs().catch(() => []),
            fetchArbeitNowJobs().catch(() => [])
        ]);
        const allJobs = [...remotiveJobs, ...arbeitJobs];
        const softwareJobs = allJobs.filter(isSoftwareJob);
        const englishJobs = softwareJobs.filter(isEnglishJob);
        const fallbackEnglish = englishJobs.length ? englishJobs : softwareJobs.filter(relaxedEnglishJob);
        if (!fallbackEnglish.length) {
            throw new Error('no english external jobs');
        }

        const seen = new Set();
        return fallbackEnglish.filter(job => {
            if (seen.has(job.id)) return false;
            seen.add(job.id);
            return true;
        });
    } catch (e) {
        console.warn("Using fallback jobs", e);
        return getFallbackJobs();
    }
}

async function fetchRemotiveJobs() {
    const res = await fetch(REMOTIVE_API);
    const data = await res.json();
    return (data.jobs || []).map(job => {
        const [salaryMin, salaryMax] = parseSalary(job.salary);
        return {
            id: 'rem-' + job.id,
            title: job.title,
            company: job.company_name || "Remote Company",
            location: job.candidate_required_location || "Worldwide Remote",
            salaryMin,
            salaryMax,
            type: job.job_type || "Full-Time",
            experience: job.experience_level || "Mid",
            skills: job.tags || [],
            description: job.description || "Exciting opportunity for developers.",
            deadline: job.job_deadline || null,
            postedDate: job.publication_date ? new Date(job.publication_date).getTime() : Date.now(),
            isExternal: true,
            url: job.url
        };
    });
}

async function fetchArbeitNowJobs() {
    const res = await fetch(ARBEIT_NOW_API);
    const data = await res.json();
    return (data.data || []).map((job, index) => {
        const [salaryMin, salaryMax] = parseSalary(job.salary);
        const workplace = job.remote ? 'Remote' : job.location || "Worldwide Remote";
        return {
            id: 'arb-' + (job.slug || index),
            title: job.title,
            company: job.company_name || job.company || "Remote Company",
            location: workplace,
            salaryMin,
            salaryMax,
            type: (job.job_types?.[0] || job.job_type || "Full-Time"),
            experience: job.experience_level || "Mid",
            skills: job.tags || [],
            description: job.description || "Exciting opportunity for developers.",
            deadline: null,
            postedDate: job.created_at ? new Date(job.created_at).getTime() : Date.now(),
            isExternal: true,
            url: job.url
        };
    });
}

function getFallbackJobs() {
    return [
        {
            id: "ext-1001",
            title: "Senior React Engineer",
            company: "Stripe",
            location: "Remote",
            salaryMin: 28,
            salaryMax: 55,
            type: "Full-Time",
            experience: "Senior",
            skills: ["React", "TypeScript", "GraphQL"],
            description: "Build the future of financial infrastructure.",
            postedDate: Date.now() - 86400000 * 2,
            isExternal: true,
            url: "https://stripe.com/"
        }
    ];
}

function parseSalary(raw) {
    if (!raw) return [null, null];
    const cleaned = raw.replace(/[^\d\-]/g, '');
    const parts = cleaned.split('-').filter(Boolean);
    if (!parts.length) return [null, null];
    const min = parseInt(parts[0], 10);
    const max = parts[1] ? parseInt(parts[1], 10) : min;
    return [
        Number.isFinite(min) ? min : null,
        Number.isFinite(max) ? max : null
    ];
}

function isEnglishJob(job) {
    if (!job) return false;
    const langCandidate = (job.language || job.language_code || job.locale || job.country || '').toString().toLowerCase();
    if (langCandidate.includes('en')) return true;

    const text = `${job.title || ''} ${job.description || ''}`.trim();
    if (!text) return false;
    const asciiRatio = englishAsciiRatio(text);
    const englishWordScore = countEnglishKeywords(text);

    return asciiRatio > 0.7 && englishWordScore >= 1;
}

const SOFTWARE_KEYWORDS = [
    'developer', 'engineer', 'software', 'programmer', 'development', 'backend', 'frontend',
    'full stack', 'full-stack', 'devops', 'site reliability', 'platform engineer', 'mobile', 'cloud',
    'data engineer', 'machine learning', 'solutions engineer', 'quality assurance', 'qa', 'api', 'technical'
];

function isSoftwareJob(job) {
    if (!job) return false;
    const title = (job.title || '').toLowerCase();
    const company = (job.company_name || job.company || '').toLowerCase();
    const tags = (job.tags || []).map(t => t.toLowerCase());
    if (job.category) {
        const category = job.category.toLowerCase();
        if (category.includes('software')) return true;
    }
    for (const keyword of SOFTWARE_KEYWORDS) {
        if (title.includes(keyword) || company.includes(keyword) || tags.some(tag => tag.includes(keyword))) {
            return true;
        }
    }
    return false;
}

function relaxedEnglishJob(job) {
    if (!job) return false;
    const text = `${job.title || ''} ${job.description || ''}`.trim();
    if (!text) return false;
    const asciiRatio = englishAsciiRatio(text);
    const englishWordScore = countEnglishKeywords(text);
    return asciiRatio > 0.55 && englishWordScore >= 1;
}

const ENGLISH_KEYWORDS = [
    'developer', 'engineer', 'software', 'remote', 'product', 'team', 'senior', 'lead', 'backend', 'frontend',
    'design', 'technology', 'manager', 'full stack', 'qa', 'javascript', 'python', 'remote-first'
];

function countEnglishKeywords(text) {
    const normalized = text.toLowerCase();
    let matches = 0;
    for (const keyword of ENGLISH_KEYWORDS) {
        if (normalized.includes(keyword)) {
            matches += 1;
            if (matches >= 3) break;
        }
    }
    return matches;
}

function englishAsciiRatio(text) {
    const stripped = text.replace(/<[^>]+>/g, '');
    if (!stripped.length) return 0;
    const asciiOnly = stripped.replace(/[^\x00-\x7F]/g, '');
    return asciiOnly.length / stripped.length;
}

function savePostedJobs() {
    localStorage.setItem('gethire_posted_jobs', JSON.stringify(userPostedJobs));
}

function saveApplications() {
    localStorage.setItem('gethire_applications', JSON.stringify(userApplications));
}

function saveBookmarks() {
    localStorage.setItem('gethire_bookmarks', JSON.stringify(bookmarks));
}
