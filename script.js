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
       Dynamic Data Layer & Rendering
       ========================================== */

    /**
     * Builds the HTML string for a single blog card.
     */
    function buildBlogCard(post) {
        const title    = escapeHtml(post.title    || '');
        const category = escapeHtml(post.category || '');
        const excerpt  = escapeHtml(post.excerpt  || '');
        const image    = escapeHtml(post.imageUrl || post.image || '');
        const slug     = escapeHtml(post.slug     || post.id || '#');
        const href     = post.body ? `#post-${slug}` : '#';

        const imgTag = image
            ? `<img src="${image}" alt="${title}" loading="lazy">`
            : `<div style="height:200px;background:var(--color-border);display:flex;align-items:center;justify-content:center;color:var(--color-text-muted);font-size:0.9rem;">No image</div>`;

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
     * Builds the HTML string for a single Instagram photo card.
     */
    function buildInstaCard(post) {
        const imageUrl = escapeHtml(post.imageUrl || '');
        const caption  = escapeHtml(post.caption  || '');
        const date     = escapeHtml(post.date     || '');

        const imgTag = imageUrl
            ? `<img src="${imageUrl}" alt="Instagram post" loading="lazy">`
            : `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:var(--color-text-muted);">No Photo</div>`;

        return `
            <article class="insta-card">
                <div class="insta-img-wrapper">
                    ${imgTag}
                    <span class="insta-badge"><i class='bx bxl-instagram'></i> Post</span>
                </div>
                <div class="insta-content">
                    <p class="insta-caption">${caption}</p>
                    ${date ? `<span class="insta-date"><i class='bx bx-calendar'></i> ${date}</span>` : ''}
                </div>
            </article>`;
    }

    /**
     * Renders Blog Posts into #blog-grid.
     */
    function renderBlogPosts(posts) {
        const grid = document.getElementById('blog-grid');
        if (!grid) return;

        const published = (posts || [])
            .filter(p => p.published !== false)
            .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

        if (published.length === 0) {
            grid.innerHTML = '<p style="text-align:center;color:var(--color-text-muted);grid-column: 1/-1;">No articles published yet.</p>';
            return;
        }

        grid.innerHTML = published.map(buildBlogCard).join('');
        grid.querySelectorAll('.blog-card').forEach(observeReveal);
    }

    /**
     * Renders Instagram Posts into #insta-grid.
     */
    function renderInstaPosts(posts) {
        const grid = document.getElementById('insta-grid');
        if (!grid) return;

        const sorted = (posts || [])
            .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

        if (sorted.length === 0) {
            grid.innerHTML = '<p style="text-align:center;color:var(--color-text-muted);grid-column: 1/-1;">No updates posted yet.</p>';
            return;
        }

        grid.innerHTML = sorted.map(buildInstaCard).join('');
        grid.querySelectorAll('.insta-card').forEach(observeReveal);
    }

    /**
     * Hydrates Site Content (Hero, About, Experience, Education, Skills, Contact).
     */
    function renderSiteContent(content) {
        if (!content) return;

        // Hero
        if (content.hero) {
            const h = content.hero;
            if (h.badge) setText('hero-badge', h.badge);
            if (h.headlinePrefix || h.headlineAccent || h.headlineSuffix) {
                const el = document.getElementById('hero-headline');
                if (el) {
                    el.innerHTML = `${escapeHtml(h.headlinePrefix || '')}<span class="headline-accent">${escapeHtml(h.headlineAccent || '')}</span>${escapeHtml(h.headlineSuffix || '')}`;
                }
            }
            if (h.subHeadline) setText('hero-subheadline', h.subHeadline);
            if (h.profileImage) {
                const img = document.getElementById('hero-img');
                if (img) img.src = h.profileImage;
            }
        }

        // About
        if (content.about) {
            const a = content.about;
            if (a.careerObjective) setText('about-career-obj', a.careerObjective);
            if (a.born) setText('about-born', a.born);
            if (a.basedIn) setText('about-based-in', a.basedIn);
            if (a.interests) setText('about-interests', a.interests);
        }

        // Experience
        if (Array.isArray(content.experience) && content.experience.length > 0) {
            const expContainer = document.getElementById('experience-timeline');
            if (expContainer) {
                expContainer.innerHTML = content.experience.map(item => `
                    <div class="timeline-item">
                        <div class="timeline-dot"></div>
                        <div class="timeline-content">
                            <div class="timeline-header">
                                <h3>${escapeHtml(item.role || '')}</h3>
                                <span class="duration">${escapeHtml(item.duration || '')}</span>
                            </div>
                            <p>${escapeHtml(item.description || '')}</p>
                        </div>
                    </div>
                `).join('');
                expContainer.querySelectorAll('.timeline-item').forEach(observeReveal);
            }
        }

        // Education
        if (Array.isArray(content.education) && content.education.length > 0) {
            const eduContainer = document.getElementById('education-grid');
            if (eduContainer) {
                eduContainer.innerHTML = content.education.map(item => `
                    <div class="edu-card">
                        <i class='${escapeHtml(item.icon || 'bx bxs-graduation')}'></i>
                        <h4>${escapeHtml(item.title || '')}</h4>
                        <p>${escapeHtml(item.details || '')}</p>
                        <span class="school">${escapeHtml(item.institutionOrYear || '')}</span>
                    </div>
                `).join('');
                eduContainer.querySelectorAll('.edu-card').forEach(observeReveal);
            }
        }

        // Skills
        if (Array.isArray(content.skills) && content.skills.length > 0) {
            const skillsContainer = document.getElementById('skills-container');
            if (skillsContainer) {
                skillsContainer.innerHTML = content.skills.map((group, idx) => `
                    <div class="skill-group ${idx > 0 ? 'mt-2' : ''}">
                        <h4>${escapeHtml(group.category || '')}</h4>
                        <div class="tags">
                            ${(group.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
                        </div>
                    </div>
                `).join('');
                skillsContainer.querySelectorAll('.skill-group').forEach(observeReveal);
            }
        }

        // Contact
        if (content.contact) {
            const c = content.contact;
            if (c.footerDesc) setText('contact-footer-desc', c.footerDesc);
            if (c.email) {
                const el = document.getElementById('contact-email');
                if (el) {
                    el.textContent = c.email;
                    el.href = `mailto:${c.email}`;
                }
            }
            if (c.phone) {
                const el = document.getElementById('contact-phone');
                if (el) {
                    el.textContent = c.phone;
                    el.href = `tel:${c.phoneRaw || c.phone}`;
                }
            }
            if (c.address) {
                const el = document.getElementById('contact-address');
                if (el) el.innerHTML = escapeHtml(c.address).replace(/\n/g, '<br>');
            }
            if (c.youtubeUrl) {
                const ytLinks = [
                    document.getElementById('nav-yt-link'),
                    document.getElementById('hero-yt-btn'),
                    document.getElementById('hero-yt-icon'),
                    document.getElementById('footer-yt-sub')
                ];
                ytLinks.forEach(link => {
                    if (link) link.href = c.youtubeUrl;
                });
                const ytHandle = document.getElementById('contact-yt-link');
                if (ytHandle) {
                    ytHandle.href = c.youtubeUrl;
                    if (c.youtubeHandle) ytHandle.textContent = c.youtubeHandle;
                }
            }
        }
    }

    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    /* ==========================================
       Fetch Data Files (Cache-Busted)
       ========================================== */
    const cacheBust = `?t=${Date.now()}`;

    fetch(`data/blog-posts.json${cacheBust}`)
        .then(res => res.ok ? res.json() : Promise.reject(res))
        .then(data => renderBlogPosts(Array.isArray(data) ? data : data.posts))
        .catch(() => {
            // Try content/posts.json fallback
            fetch(`content/posts.json${cacheBust}`)
                .then(res => res.json())
                .then(data => renderBlogPosts(data.posts || []))
                .catch(() => {});
        });

    fetch(`data/instagram-posts.json${cacheBust}`)
        .then(res => res.ok ? res.json() : Promise.reject(res))
        .then(data => renderInstaPosts(data))
        .catch(() => {});

    fetch(`data/site-content.json${cacheBust}`)
        .then(res => res.ok ? res.json() : Promise.reject(res))
        .then(data => renderSiteContent(data))
        .catch(() => {});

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

