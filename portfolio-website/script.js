document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    const navLinks = [...document.querySelectorAll('.nav-links a')];
    const navList = document.querySelector('.nav-links');
    const menuButton = document.querySelector('.hamburger');
    const menuIcon = menuButton?.querySelector('i');
    const mobileNavQuery = window.matchMedia('(max-width: 680px)');
    const sections = [...document.querySelectorAll('main section[id]')];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateNavbar = () => navbar.classList.toggle('scrolled', window.scrollY > 12);
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });

    const setMenuOpen = (open) => {
        const menuOpen = open && mobileNavQuery.matches;
        const wasOpen = menuButton?.getAttribute('aria-expanded') === 'true';
        navList?.classList.toggle('active', menuOpen);
        if (navList) {
            navList.toggleAttribute('inert', mobileNavQuery.matches && !menuOpen);
            navList.setAttribute('aria-hidden', String(mobileNavQuery.matches && !menuOpen));
        }
        document.body.classList.toggle('menu-open', menuOpen);
        menuButton?.setAttribute('aria-expanded', String(menuOpen));
        menuButton?.setAttribute('aria-label', menuOpen ? 'Close navigation menu' : 'Open navigation menu');
        menuIcon?.classList.toggle('fa-bars', !menuOpen);
        menuIcon?.classList.toggle('fa-xmark', menuOpen);
        if (!menuOpen && wasOpen && mobileNavQuery.matches) menuButton?.focus({ preventScroll: true });
    };
    setMenuOpen(false);
    menuButton?.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
    navLinks.forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenuOpen(false); });
    mobileNavQuery.addEventListener('change', () => setMenuOpen(false));

    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link => {
                const active = link.hash === `#${entry.target.id}`;
                link.classList.toggle('active', active);
                if (active) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', event => {
            const id = anchor.getAttribute('href');
            if (!id || id === '#') { event.preventDefault(); return; }
            const target = document.querySelector(id);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            history.replaceState(null, '', id);
        });
    });

    const skillBars = document.querySelectorAll('.skill-progress');
    if ('IntersectionObserver' in window) {
        const skillObserver = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const progress = Number(entry.target.dataset.progress);
            entry.target.style.transform = `scaleX(${Math.min(100, Math.max(0, progress)) / 100})`;
            skillObserver.unobserve(entry.target);
        }), { threshold: 0.4 });
        skillBars.forEach(bar => skillObserver.observe(bar));
    } else {
        skillBars.forEach(bar => { bar.style.transform = `scaleX(${Math.min(100, Math.max(0, Number(bar.dataset.progress))) / 100})`; });
    }

    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    contactForm?.addEventListener('submit', event => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;
        formStatus.textContent = 'Thanks for reaching out! Your message is ready, though this demo form does not send email yet.';
        contactForm.reset();
    });

    // Pointer-only tilt stays on the compositor: no stateful layout updates or 3D library.
    const spatialQuery = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)');
    const spatialCards = [...document.querySelectorAll('.stat-card, .project-card, .achievement-card')];
    const portraitStage = document.querySelector('.hero-image-container');
    let spatialFrame = 0;

    const bindTilt = (element, maxAngle = 5) => {
        let bounds;
        let pointerX = 0;
        let pointerY = 0;
        const paint = () => {
            spatialFrame = 0;
            const x = pointerX / bounds.width;
            const y = pointerY / bounds.height;
            element.style.setProperty('--tilt-y', `${(x - 0.5) * maxAngle * 2}deg`);
            element.style.setProperty('--tilt-x', `${(0.5 - y) * maxAngle * 2}deg`);
            element.style.setProperty('--sheen-x', `${x * 100}%`);
            element.style.setProperty('--sheen-y', `${y * 100}%`);
        };
        element.addEventListener('pointerenter', event => {
            if (event.pointerType !== 'mouse' || !spatialQuery.matches) return;
            bounds = element.getBoundingClientRect();
            element.classList.add('is-tilting');
        });
        element.addEventListener('pointermove', event => {
            if (!element.classList.contains('is-tilting')) return;
            pointerX = event.clientX - bounds.left;
            pointerY = event.clientY - bounds.top;
            if (!spatialFrame) spatialFrame = requestAnimationFrame(paint);
        });
        element.addEventListener('pointerleave', () => {
            element.classList.remove('is-tilting');
            element.style.setProperty('--tilt-x', '0deg');
            element.style.setProperty('--tilt-y', '0deg');
        });
    };

    const enableSpatialEffects = () => {
        spatialCards.forEach(card => {
            card.classList.add('tilt-card');
            bindTilt(card, card.classList.contains('stat-card') ? 4 : 6);
        });
        if (!portraitStage) return;
        const portrait = portraitStage.querySelector('.profile-frame');
        const portraitSheen = portraitStage.querySelector('.portrait-sheen');
        let bounds;
        let x = 0;
        let y = 0;
        portraitStage.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && spatialQuery.matches) {
                bounds = portraitStage.getBoundingClientRect();
                portraitSheen?.classList.add('is-active');
            }
        });
        portraitStage.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || !spatialQuery.matches || !bounds || !portrait) return;
            x = (event.clientX - bounds.left) / bounds.width - 0.5;
            y = (event.clientY - bounds.top) / bounds.height - 0.5;
            if (spatialFrame) return;
            spatialFrame = requestAnimationFrame(() => {
                spatialFrame = 0;
                portrait.style.setProperty('--portrait-x', `${x * 10}px`);
                portrait.style.setProperty('--portrait-y', `${y * 10}px`);
                portrait.style.setProperty('--sheen-x', `${(x + 0.5) * 100}%`);
                portrait.style.setProperty('--sheen-y', `${(y + 0.5) * 100}%`);
            });
        });
        portraitStage.addEventListener('pointerleave', () => {
            portraitSheen?.classList.remove('is-active');
            portrait?.style.setProperty('--portrait-x', '0px');
            portrait?.style.setProperty('--portrait-y', '0px');
        });
    };
    enableSpatialEffects();
});
