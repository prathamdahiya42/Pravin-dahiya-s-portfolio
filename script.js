document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================
       Sticky Navigation & Active Links
       ========================================== */
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section, header');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        // Sticky Navbar
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Link Highlighting
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href && href.startsWith('#') && href.slice(1) === current) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================
       Mobile Menu Toggle
       ========================================== */
    const menuIcon = document.getElementById('menu-icon');
    const navList = document.querySelector('.nav-links');

    if (menuIcon && navList) {
        menuIcon.addEventListener('click', () => {
            navList.classList.toggle('active');
            menuIcon.classList.toggle('active');
            const icon = menuIcon.querySelector('i');
            if (icon) {
                if (navList.classList.contains('active')) {
                    icon.classList.remove('bx-menu');
                    icon.classList.add('bx-x');
                } else {
                    icon.classList.remove('bx-x');
                    icon.classList.add('bx-menu');
                }
            }
        });
    }

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navList) navList.classList.remove('active');
            if (menuIcon) menuIcon.classList.remove('active');
        });
    });

    /* ==========================================
       Scroll Reveal Animations
       ========================================== */
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    /**
     * Attaches the scroll-reveal animation to an element.
     * Called for hardcoded elements on load AND for each blog card after
     * they are dynamically injected into the DOM.
     */
    function observeReveal(el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        revealOnScroll.observe(el);
    }

    // Observe all static reveal targets (about, timeline, edu, skills sections)
    document.querySelectorAll(
        '.about-grid, .timeline-item, .edu-card, .skill-group'
    ).forEach(observeReveal);

    /* ==========================================
       Dynamic Blog Section
       ========================================== */

    /**
     * Builds the HTML string for a single blog card.
     * Mirrors the exact markup that was previously hardcoded in index.html,
     * preserving every CSS class so the design is pixel-identical.
     *
     * @param {Object} post - A post object from content/posts.json
     * @returns {string} - The article element as an HTML string
     */
    function buildBlogCard(post) {
        // Sanitise values to avoid XSS from CMS input
        const title    = escapeHtml(post.title    || '');
        const category = escapeHtml(post.category || '');
        const excerpt  = escapeHtml(post.excerpt  || '');
        const image    = escapeHtml(post.image    || '');
        const slug     = escapeHtml(post.slug     || '#');

        // If the post has a full body we could one day link to a detail page;
        // for now "Read Article" is a no-op anchor (same as the original site).
        const href = post.body ? `#post-${slug}` : '#';

        const imgTag = image
            ? `<img src="${image}" alt="${title}" loading="lazy">`
            : `<div style="height:200px;background:var(--bg-secondary);display:flex;align-items:center;justify-content:center;color:var(--text-secondary);font-size:0.9rem;">No image</div>`;

        return `
            <article class="blog-card">
                <div class="blog-img-wrapper">
                    ${imgTag}
                </div>
                <div class="blog-content">
                    <span class="blog-category">${category}</span>
                    <h3 class="blog-title">${title}</h3>
                    <p class="blog-excerpt">${excerpt}</p>
                    <a href="${href}" class="read-more">Read Article <i class='bx bx-right-arrow-alt'></i></a>
                </div>
            </article>`;
    }

    /**
     * Renders posts into #blog-grid.
     * Only published posts are shown. Posts are sorted newest-first by date.
     *
     * @param {Array} posts - Array of post objects
     */
    function renderPosts(posts) {
        const grid = document.getElementById('blog-grid');
        if (!grid) return;

        const published = posts
            .filter(p => p.published !== false)           // hide drafted posts
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // newest first

        if (published.length === 0) {
            grid.innerHTML = '<p style="text-align:center;color:var(--text-secondary);">No posts yet.</p>';
            return;
        }

        grid.innerHTML = published.map(buildBlogCard).join('');

        // Wire up scroll-reveal for the freshly injected cards
        grid.querySelectorAll('.blog-card').forEach(observeReveal);
    }

    /**
     * Fallback data — matches the posts originally hardcoded in index.html.
     * Used when content/posts.json cannot be fetched (e.g. local file:// open
     * without a server, or the file is missing after a fresh clone).
     */
    const FALLBACK_POSTS = [
        {
            title:     "The Importance of Daily Yoga for Student Focus",
            slug:      "daily-yoga-student-focus",
            category:  "Yoga & Mindfulness",
            date:      "2026-01-15",
            image:     "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=800&auto=format&fit=crop",
            excerpt:   "Discover how a short morning yoga routine can significantly enhance concentration and reduce anxiety among students.",
            published: true
        },
        {
            title:     "Volleyball Strategies: Building Team Cohesion",
            slug:      "volleyball-team-cohesion",
            category:  "Sports Strategy",
            date:      "2026-02-10",
            image:     "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?q=80&w=800&auto=format&fit=crop",
            excerpt:   "Explore effective drills and psychological approaches to foster strong teamwork and communication on the volleyball court.",
            published: true
        },
        {
            title:     "Integrating Physical Education into Everyday Elementary Learning",
            slug:      "physical-education-elementary",
            category:  "Education",
            date:      "2026-03-05",
            image:     "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?q=80&w=800&auto=format&fit=crop",
            excerpt:   "Actionable tips for elementary teachers to incorporate movement breaks and active learning into standard curriculum.",
            published: true
        }
    ];

    // Fetch posts.json; fall back gracefully if unavailable
    fetch('/content/posts.json')
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(data => {
            // The JSON structure matches config.yml: { "posts": [...] }
            const posts = Array.isArray(data.posts) ? data.posts : [];
            renderPosts(posts.length > 0 ? posts : FALLBACK_POSTS);
        })
        .catch(() => {
            // Network error or missing file — silently use fallback so the
            // site still looks correct when opened locally without a server.
            renderPosts(FALLBACK_POSTS);
        });

    /* ==========================================
       Utility: HTML escaping
       ========================================== */
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});
