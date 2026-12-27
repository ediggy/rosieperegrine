const loadScript = (src) => new Promise(
    (resolve, reject) => {
        let s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.append(s)
    }
);

(async () => {
    await loadScript('config.js');
    await loadScript('works.js');
    const author = window.AUTHOR,
        works = window.WORKS;

    document.querySelectorAll('[data-pen-name]').forEach(e => e.textContent = author.penName);
    document.querySelectorAll('#year').forEach(e => e.textContent = new Date().getFullYear());

    const bio = document.querySelector('#bio');
    if (bio) bio.textContent = author.bio;
    author.email = `${author.emailUser}@${author.emailDomain}`
    const contact = document.querySelector('#contact-link');
    if (contact) {
        contact.textContent = author.email;
        contact.href = 'mailto:' + author.email
    }
    const theme = document.querySelector('#theme');
    theme?.addEventListener('click', () => document.body.classList.toggle('dark'));

    const cards = document.querySelector('#cards');
    if (cards) {
        const render = (filter) => {
            cards.replaceChildren();
            works.filter(w => filter === 'all' || w.type === filter)
                .forEach(w => {
                    const c = document.createElement('article');
                    c.className = 'card';
                    const tag = document.createElement('span');
                    tag.className = 'tag';
                    tag.textContent = (
                        w.type === 'original' ? 'Original fiction' : 'Fanfiction' + (w.fandom ? ' · ' + w.fandom : ''))
                        + ' · ' + w.status;

                    const title = document.createElement('h3');
                    title.textContent = w.title;

                    const desc = document.createElement('p');
                    desc.textContent = w.description;
                    const a = document.createElement('a');

                    a.href = 'work.html?story=' + encodeURIComponent(w.slug);
                    a.textContent = w.chapters.length ? 'Read the story →' : 'View details →';
                    c.append(tag, title, desc, a);
                    cards.append(c);
                })
        };

        render('all');
        document.querySelectorAll('[data-filter]')
            .forEach(b => b.addEventListener(
                'click', () => {
                    document.querySelectorAll('[data-filter]').forEach(x => x.classList.remove('active'));
                    b.classList.add('active');
                    render(b.dataset.filter)
                }
            )
            )
    }
    const host = document.querySelector('#work-content');
    if (host) {
        const params = new URLSearchParams(location.search),
            w = works.find(x => x.slug === params.get('story'));

        if (!w) {
            host.textContent = 'Story not found. Return to the library.';
            return
        }

        document.title = w.title + ' | ' + author.penName;

        const heading = document.createElement('h1');

        heading.textContent = w.title;

        const desc = document.createElement('p');

        desc.className = 'subtitle';

        desc.textContent = w.description;

        host.append(heading, desc);

        if (!w.chapters.length) {
            const p = document.createElement('p');
            p.textContent = 'Coming soon.';
            host.append(p); return
        }

        const chapterIndex = Math.max(0, Math.min(w.chapters.length - 1, Number.parseInt(params.get('chapter') || '1', 10) - 1 || 0));
        const chapter = w.chapters[chapterIndex];

        // COMMENT LINK
        const commentLink = document.querySelector('#comment-link');

        if (commentLink) {
            const commentParams = new URLSearchParams({
                story: w.slug,
                chapter: chapterIndex + 1
            });

            commentLink.href = 'comment.html?' + commentParams.toString();
        }
        
        // CHAPTER SIDEBAR
        const sidebar = document.createElement('nav');
        sidebar.className = 'chapter-sidebar';
        sidebar.id = 'chapter-sidebar';
        sidebar.setAttribute('aria-label', 'Chapter navigation');
        
        const sidebarHeader = document.createElement('div');
        sidebarHeader.className = 'sidebar-header';

        const sidebarTitle = document.createElement('h2');
        sidebarTitle.textContent = 'Chapters';

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'sidebar-close';
        closeButton.textContent = '×';
        closeButton.setAttribute('aria-label', 'Close chapter menu');

        sidebarHeader.append(sidebarTitle, closeButton);
        sidebar.append(sidebarHeader);

        const chapterList = document.createElement('div');
        chapterList.className = 'sidebar-chapters';

        w.chapters.forEach((chapter, index) => {
            const link = document.createElement('a');

            link.href = 'work.html?story=' +
                encodeURIComponent(w.slug) +
                '&chapter=' + (index + 1);

            link.textContent = `Chapter ${index + 1}: ${chapter.title}`;

            if (index === chapterIndex) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }

            chapterList.append(link);
        });

        sidebar.append(chapterList);

        // Dark overlay behind the sidebar
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';

        // Button to open the menu
        const menuButton = document.createElement('button');
        menuButton.type = 'button';
        menuButton.className = 'chapter-menu-button';
        menuButton.textContent = '☰ Chapters';
        menuButton.setAttribute('aria-controls', 'chapter-sidebar');
        menuButton.setAttribute('aria-expanded', 'false');

        // Open and close functions
        function openSidebar() {
            sidebar.classList.add('open');
            overlay.classList.add('visible');
            menuButton.setAttribute('aria-expanded', 'true');
            sidebar.inert = false;
            closeButton.focus();
        }

        function closeSidebar() {
            sidebar.classList.remove('open');
            overlay.classList.remove('visible');
            menuButton.setAttribute('aria-expanded', 'false');
            sidebar.inert = true;
            menuButton.focus();
        }

        sidebar.inert = true;

        menuButton.addEventListener('click', openSidebar);
        closeButton.addEventListener('click', closeSidebar);
        overlay.addEventListener('click', closeSidebar);

        // Close with Escape
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && sidebar.classList.contains('open')) {
                closeSidebar();
            }
        });

        // Add elements to the page
        document.body.append(sidebar, overlay);
        host.append(menuButton);

        const h = document.createElement('h2');
        h.textContent = 'Chapter ' + (chapterIndex + 1) + ': ' + chapter.title;

        host.append(h);
        const controls = document.createElement('div');
        controls.className = 'read-controls';
        let font = 19;

        for (const [label, delta] of [['A−', -1], ['A+', 1]]) {
            const b = document.createElement('button');
            b.textContent = label;
            b.addEventListener('click', () => {
                font = Math.min(26, Math.max(15, font + delta));
                host.style.setProperty('--font-size', font + 'px')
            });
            controls.append(b)
        }

        host.append(controls);

        const article = document.createElement('article');
        article.className = 'chapter';
        host.append(article);
        try {
            const response = await fetch(chapter.file);
            if (!response.ok) throw Error('Chapter not available');

            const text = await response.text();

            text.split(/\n\s*\n/).forEach(block => {
                const p = document.createElement('p');
                if (block.trim() === '---') {
                    p.className = 'break'; 
                    p.textContent = '✦ ✿ ✦';
                } else p.innerHTML = block.trim();

                article.append(p)
            })
        } catch (e) { article.textContent = 'Chapter could not be loaded. View this site through GitHub Pages or a local web server.' }

        const links = document.createElement('div');
        links.className = 'chapter-links';

        // Previous chapter
        if (chapterIndex > 0) {
            const a = document.createElement('a');
            a.href = 'work.html?story=' + encodeURIComponent(w.slug) + '&chapter=' + chapterIndex;
            a.textContent = '← Previous';
            links.append(a);
        }

        // Chapter numbers
        for (let j = 0; j < w.chapters.length; j++) {
            const a = document.createElement('a');

            a.href = 'work.html?story=' + encodeURIComponent(w.slug) + '&chapter=' + (j + 1);
            a.textContent = j + 1;

            // Highlight current chapter
            if (j === chapterIndex) {
                a.classList.add('active');
                a.setAttribute('aria-current', 'page');
            }

            links.append(a);
        }

        // Next chapter
        if (chapterIndex < w.chapters.length - 1) {
            const a = document.createElement('a');
            a.href = 'work.html?story=' + encodeURIComponent(w.slug) + '&chapter=' + (chapterIndex + 2);
            a.textContent = 'Next →';
            links.append(a);
        }

        host.append(links);

    }

    // =========================
    // COMMENT PAGE
    // =========================

    const commentForm = document.querySelector('#comment-form');

    if (commentForm) {

        // Get story and chapter from URL
        const params = new URLSearchParams(location.search);

        const storySlug = params.get('story');
        const chapterNumber = Number(params.get('chapter'));

        const work = works.find(w => w.slug === storySlug);

        if (
            work &&
            Number.isInteger(chapterNumber) &&
            chapterNumber >= 1 &&
            chapterNumber <= work.chapters.length
        ) {

            const chapter = work.chapters[chapterNumber - 1];

            const storyTitle = work.title;
            const chapterTitle =
                `Chapter ${chapterNumber}: ${chapter.title}`;

            // Populate hidden fields
            document.querySelector('#comment-story').value = storyTitle;
            document.querySelector('#comment-chapter').value = chapterTitle;

            // Display story context
            document.querySelector('#comment-context').textContent =
                `${storyTitle} · ${chapterTitle}`;

            // Return to chapter URL
            const returnURL =
                'work.html?story=' +
                encodeURIComponent(work.slug) +
                '&chapter=' +
                chapterNumber;

            const backLink = document.querySelector('#back-to-chapter');

            if (backLink) {
                backLink.href = returnURL;
            }

            document.querySelector('#cancel-comment').href = returnURL;

            // Sections
            const writeSection = document.querySelector('#comment-write');
            const previewSection = document.querySelector('#comment-preview');

            // Form fields
            const nameInput = document.querySelector('#name');
            const messageInput = document.querySelector('#message');

            // Preview elements
            const previewTo = document.querySelector('#preview-to');
            const previewSubject = document.querySelector('#preview-subject');
            const previewBody = document.querySelector('#preview-body');

            // Buttons
            const editButton = document.querySelector('#edit-comment');
            const sendButton = document.querySelector('#send-comment');

            let mailtoLink = '';

            // =========================
            // STEP 1: PREVIEW
            // =========================

            commentForm.addEventListener('submit', (event) => {
                event.preventDefault();

                const name = nameInput.value.trim() ? nameInput.value.trim(): "left blank";
                const message = messageInput.value.trim();

                if (!name || !message) return;

                const subject =
                    `Comment on ${storyTitle} - ${chapterTitle}`;

                const body =
                    `Story: ${storyTitle}\n` +
                    `Chapter: ${chapterTitle}\n` +
                    `Reader: ${name}\n\n` +
                    `Comment:\n${message}`;

                // Build mailto link
                mailtoLink =
                    `mailto:${author.email}` +
                    `?subject=${encodeURIComponent(subject)}` +
                    `&body=${encodeURIComponent(body)}`;

                // Display preview
                previewTo.textContent = author.email;
                previewSubject.textContent = subject;
                previewBody.textContent = body;

                // Switch sections
                writeSection.hidden = true;
                previewSection.hidden = false;

                // Scroll to preview
                previewSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            });

            // =========================
            // STEP 2: EDIT
            // =========================

            editButton.addEventListener('click', () => {
                previewSection.hidden = true;
                writeSection.hidden = false;

                nameInput.focus();
            });

            // =========================
            // STEP 3: SEND
            // =========================

            sendButton.addEventListener('click', () => {
                if (mailtoLink) {
                    window.location.href = mailtoLink;
                }
            });

        } else {
            // Invalid story/chapter
            document.querySelector('#comment-write').hidden = true;

            document.querySelector('#comment-context').textContent =
                'Sorry, this chapter could not be found.';
        }
    }

})().catch(console.error);
