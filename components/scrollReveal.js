const revealTargets = document.querySelectorAll(
    "#home .home-left, #home .home-right, " +
    "#about .about-text, .info-blocks, " +
    "#timeline > h2, .timeline-item, " +
    "#projects-showcase > h2, .project, " +
    "#technical-skills > h2, .tech-block, " +
    "#certifications > h2, .cert-card, " +
    "#contact-information > h2, .contact-card"
);

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-revealed");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    revealTargets.forEach((target, index) => {
        target.classList.add("reveal-on-scroll");
        target.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
        revealObserver.observe(target);
    });

    document.body.classList.add("scroll-reveal-enabled");
}
