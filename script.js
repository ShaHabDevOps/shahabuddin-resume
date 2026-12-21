/* =========================================================
   SHAHABUDDIN.DEVOPS — INTERACTION ENGINE
   Vanilla JS · no dependencies
   ========================================================= */

(function () {

    "use strict";

    const reduceMotion = window
        .matchMedia("(prefers-reduced-motion: reduce)")
        .matches;

    const $ = (selector, scope = document) =>
        scope.querySelector(selector);

    const $$ = (selector, scope = document) =>
        Array.from(scope.querySelectorAll(selector));


    /* =====================================================
       0. THEME TOGGLE (iOS-style light / dark)
    ====================================================== */

    const root = document.documentElement;
    const themeToggle = $("#themeToggle");
    const metaThemeColor = document.querySelector(
        'meta[name="theme-color"]'
    );

    function applyTheme(theme, persist) {

        const next = theme === "light" ? "light" : "dark";

        root.setAttribute("data-theme", next);

        if (metaThemeColor) {
            metaThemeColor.setAttribute(
                "content",
                next === "light" ? "#f2f4f7" : "#05080c"
            );
        }

        if (themeToggle) {
            const isLight = next === "light";

            themeToggle.setAttribute("aria-pressed", String(isLight));
            themeToggle.setAttribute(
                "aria-label",
                isLight
                    ? "Switch to dark theme"
                    : "Switch to light theme"
            );
        }

        if (persist) {
            try {
                localStorage.setItem("theme", next);
            } catch (e) { /* private mode */ }
        }
    }

    applyTheme(
        root.getAttribute("data-theme") || "dark",
        false
    );

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            const current =
                root.getAttribute("data-theme") || "dark";

            applyTheme(
                current === "dark" ? "light" : "dark",
                true
            );
        });
    }

    // Follow OS changes only while the user hasn't chosen
    const schemeQuery = window.matchMedia(
        "(prefers-color-scheme: light)"
    );

    schemeQuery.addEventListener?.("change", (event) => {

        try {
            if (localStorage.getItem("theme")) return;
        } catch (e) { /* ignore */ }

        applyTheme(event.matches ? "light" : "dark", false);
    });


    /* =====================================================
       1. BOOT SEQUENCE
    ====================================================== */

    function runBoot() {

        const boot = $("#boot");
        const bar = $("#bootBar");
        const pct = $("#bootPct");
        const text = $("#bootText");

        if (!boot || !bar || !pct) return;

        const messages = [
            "loading modules",
            "mounting volumes",
            "syncing gitops",
            "starting services"
        ];

        let progress = 0;

        const finish = () => {

            progress = 100;

            bar.style.transition = "width 0.4s ease";
            bar.style.width = "100%";

            pct.textContent = "100%";

            setTimeout(() => {
                boot.classList.add("done");
                document.body.classList.add("booted");
            }, 380);
        };

        const tick = setInterval(() => {

            progress = Math.min(
                progress + Math.random() * 18 + 6,
                92
            );

            bar.style.width = progress + "%";
            pct.textContent = Math.round(progress) + "%";

            text.textContent =
                messages[
                    Math.min(
                        Math.floor(progress / 24),
                        messages.length - 1
                    )
                ];

        }, 180);

        const stop = () => {

            clearInterval(tick);

            if (reduceMotion) {
                boot.classList.add("done");
                document.body.classList.add("booted");
                return;
            }

            finish();
        };

        if (document.readyState === "complete") {
            stop();
        } else {
            window.addEventListener("load", stop);

            // Safety net — never keep the boot screen longer than 3s
            setTimeout(stop, 3000);
        }
    }

    runBoot();


    /* =====================================================
       2. SCROLL PROGRESS + HEADER STATE + BACK TO TOP
    ====================================================== */

    const progressBar = $("#scrollProgress");
    const header = $("#header");
    const toTop = $("#toTop");

    let ticking = false;

    function onScroll() {

        const scrollTop =
            window.scrollY || document.documentElement.scrollTop;

        const scrollHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const ratio = scrollHeight > 0
            ? scrollTop / scrollHeight
            : 0;

        if (progressBar) {
            progressBar.style.width =
                (ratio * 100).toFixed(2) + "%";
        }

        if (header) {
            header.classList.toggle("scrolled", scrollTop > 10);
        }

        if (toTop) {
            toTop.classList.toggle("visible", scrollTop > 700);
        }

        ticking = false;
    }

    window.addEventListener(
        "scroll",
        () => {

            if (ticking) return;

            ticking = true;

            requestAnimationFrame(onScroll);

        },
        { passive: true }
    );

    onScroll();

    if (toTop) {
        toTop.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: reduceMotion ? "auto" : "smooth"
            });
        });
    }


    /* =====================================================
       3. MOBILE MENU
    ====================================================== */

    const menuToggle = $("#menuToggle");
    const mobileMenu = $("#mobileMenu");

    function setMenu(open) {

        if (!menuToggle || !mobileMenu) return;

        menuToggle.classList.toggle("open", open);
        mobileMenu.classList.toggle("open", open);

        menuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        menuToggle.setAttribute(
            "aria-label",
            open ? "Close navigation menu" : "Open navigation menu"
        );

        mobileMenu.setAttribute(
            "aria-hidden",
            String(!open)
        );

        document.body.style.overflow =
            open ? "hidden" : "";
    }

    if (menuToggle && mobileMenu) {

        menuToggle.addEventListener("click", () => {
            setMenu(!mobileMenu.classList.contains("open"));
        });

        $$("a", mobileMenu).forEach((link) => {
            link.addEventListener("click", () => setMenu(false));
        });

        document.addEventListener("keydown", (event) => {

            if (
                event.key === "Escape" &&
                mobileMenu.classList.contains("open")
            ) {
                setMenu(false);
            }

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 760) {
                setMenu(false);
            }

        });

    }


    /* =====================================================
       4. ROLE TYPEWRITER
    ====================================================== */

    const roleEl = $("#roleTypewriter");

    if (roleEl) {

        const roles = (roleEl.dataset.roles || "")
            .split("|")
            .filter(Boolean);

        if (reduceMotion || roles.length < 2) {

            roleEl.textContent = roles[0] || roleEl.textContent;

        } else {

            let roleIndex = 0;
            let charIndex = 0;
            let deleting = false;

            const TYPE_MS = 55;
            const DELETE_MS = 30;
            const HOLD_MS = 1800;

            function tick() {

                const word = roles[roleIndex];

                if (!deleting) {

                    charIndex++;

                    roleEl.textContent =
                        word.slice(0, charIndex);

                    if (charIndex === word.length) {
                        deleting = true;

                        setTimeout(tick, HOLD_MS);
                        return;
                    }

                    setTimeout(tick, TYPE_MS);

                } else {

                    charIndex--;

                    roleEl.textContent =
                        word.slice(0, charIndex);

                    if (charIndex === 0) {

                        deleting = false;

                        roleIndex =
                            (roleIndex + 1) % roles.length;

                        setTimeout(tick, 300);
                        return;
                    }

                    setTimeout(tick, DELETE_MS);
                }
            }

            roleEl.textContent = "";

            setTimeout(tick, 900);
        }
    }


    /* =====================================================
       5. TERMINAL — COMMAND TYPING + CLOCK
    ====================================================== */

    const typedEl = $(".terminal-typed");
    const successEl = $("#terminalSuccess");

    if (typedEl) {

        const command = "systemctl status production";

        if (reduceMotion) {

            typedEl.textContent = command;

            if (successEl) {
                successEl.classList.add("visible");
            }

        } else {

            let i = 0;

            function typeCommand() {

                if (i < command.length) {

                    typedEl.textContent += command[i];
                    i++;

                    setTimeout(typeCommand, 45);
                    return;
                }

                if (successEl) {
                    setTimeout(() => {
                        successEl.classList.add("visible");
                    }, 320);
                }
            }

            setTimeout(typeCommand, 1400);
        }
    }

    const terminalTitle = $(".terminal-title");

    if (terminalTitle) {

        function updateTerminalClock() {

            const time = new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });

            terminalTitle.textContent =
                `shahabuddin@infra ~ ${time}`;
        }

        updateTerminalClock();
        setInterval(updateTerminalClock, 1000);
    }


    /* =====================================================
       6. COUNT-UP METRICS
    ====================================================== */

    function animateCount(el) {

        const target = Number(el.dataset.count || 0);
        const suffix = el.dataset.suffix || "";

        if (reduceMotion) {
            el.textContent = target + suffix;
            return;
        }

        const duration = 1300;
        const start = performance.now();

        function frame(now) {

            const progress = Math.min(
                (now - start) / duration,
                1
            );

            // easeOutExpo
            const eased = progress === 1
                ? 1
                : 1 - Math.pow(2, -10 * progress);

            el.textContent =
                Math.round(target * eased) + suffix;

            if (progress < 1) {
                requestAnimationFrame(frame);
            }
        }

        requestAnimationFrame(frame);
    }

    const counters = $$("[data-count]");

    if (counters.length) {

        if ("IntersectionObserver" in window) {

            const counterObserver = new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach((entry) => {

                        if (!entry.isIntersecting) return;

                        animateCount(entry.target);
                        observer.unobserve(entry.target);

                    });

                },
                { threshold: 0.6 }
            );

            counters.forEach((el) => counterObserver.observe(el));

        } else {

            counters.forEach(animateCount);
        }
    }


    /* =====================================================
       7. SCROLL REVEAL (with stagger inside grids)
    ====================================================== */

    const revealItems = $$(".reveal");

    if (revealItems.length) {

        // Stagger siblings inside grids for a cascading feel
        const staggerGroups = [
            ".systems-grid",
            ".stack-matrix",
            ".metrics"
        ];

        staggerGroups.forEach((selector) => {

            const group = $(selector);

            if (!group) return;

            $$(".reveal", group).forEach((el, index) => {
                el.style.setProperty(
                    "--reveal-delay",
                    Math.min(index * 0.06, 0.36) + "s"
                );
            });

        });

        if (reduceMotion || !("IntersectionObserver" in window)) {

            revealItems.forEach((el) =>
                el.classList.add("revealed")
            );

        } else {

            const revealObserver = new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach((entry) => {

                        if (!entry.isIntersecting) return;

                        entry.target.classList.add("revealed");
                        observer.unobserve(entry.target);

                    });

                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -40px 0px"
                }
            );

            revealItems.forEach((el) => revealObserver.observe(el));
        }
    }


    /* =====================================================
       8. MAGNETIC BUTTONS
    ====================================================== */

    if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {

        $$(".magnetic").forEach((el) => {

            let frame = null;

            el.addEventListener("mousemove", (event) => {

                const rect = el.getBoundingClientRect();

                const x =
                    event.clientX - rect.left - rect.width / 2;

                const y =
                    event.clientY - rect.top - rect.height / 2;

                if (frame) cancelAnimationFrame(frame);

                frame = requestAnimationFrame(() => {
                    el.style.transform =
                        `translate(${x * 0.22}px, ${y * 0.22}px)`;
                });
            });

            el.addEventListener("mouseleave", () => {

                if (frame) cancelAnimationFrame(frame);

                el.style.transform = "";
            });

        });
    }


    /* =====================================================
       9. SPOTLIGHT + TILT ON SYSTEM CARDS
    ====================================================== */

    if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {

        $$(".system-card").forEach((card) => {

            let frame = null;

            card.addEventListener("mousemove", (event) => {

                const rect = card.getBoundingClientRect();

                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                if (frame) cancelAnimationFrame(frame);

                frame = requestAnimationFrame(() => {

                    // Spotlight position
                    card.style.setProperty(
                        "--mx",
                        (x / rect.width) * 100 + "%"
                    );
                    card.style.setProperty(
                        "--my",
                        (y / rect.height) * 100 + "%"
                    );

                    // Subtle tilt
                    const rotateX =
                        ((y - rect.height / 2) / rect.height) * -2.4;

                    const rotateY =
                        ((x - rect.width / 2) / rect.width) * 2.4;

                    card.style.transition =
                        "transform 0.12s ease-out, border-color 0.35s ease";

                    card.style.transform =
                        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
                });
            });

            card.addEventListener("mouseleave", () => {

                if (frame) cancelAnimationFrame(frame);

                card.style.transition = "";
                card.style.transform = "";
            });

        });
    }


    /* =====================================================
       10. CURSOR GLOW
    ====================================================== */

    const cursorGlow = $("#cursorGlow");

    if (
        cursorGlow &&
        !reduceMotion &&
        window.matchMedia("(pointer: fine)").matches
    ) {

        let glowX = window.innerWidth / 2;
        let glowY = window.innerHeight / 2;

        let currentX = glowX;
        let currentY = glowY;

        document.addEventListener("mousemove", (event) => {
            glowX = event.clientX;
            glowY = event.clientY;
        });

        (function glowLoop() {

            currentX += (glowX - currentX) * 0.12;
            currentY += (glowY - currentY) * 0.12;

            cursorGlow.style.transform =
                `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;

            requestAnimationFrame(glowLoop);

        })();
    }


    /* =====================================================
       11. ACTIVE NAV SECTION
    ====================================================== */

    const navLinks = $$(".nav-links a");
    const sections = $$("main section[id]");

    if (
        navLinks.length &&
        sections.length &&
        "IntersectionObserver" in window
    ) {

        const sectionObserver = new IntersectionObserver(
            (entries) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) return;

                    navLinks.forEach((link) => {
                        link.classList.toggle(
                            "active",
                            link.getAttribute("href") ===
                                `#${entry.target.id}`
                        );
                    });

                });

            },
            {
                rootMargin: "-40% 0px -55% 0px",
                threshold: 0
            }
        );

        sections.forEach((section) =>
            sectionObserver.observe(section)
        );
    }


    /* =====================================================
       12. CURRENT YEAR
    ====================================================== */

    const footerYear = $(".footer-year");

    if (footerYear) {
        footerYear.textContent = `© ${new Date().getFullYear()}`;
    }


    /* =====================================================
       13. EASTER EGG — TYPE "kubernetes"
    ====================================================== */

    const secret = "kubernetes";

    let secretIndex = 0;

    document.addEventListener("keydown", (event) => {

        if (event.key.toLowerCase() === secret[secretIndex]) {

            secretIndex++;

            if (secretIndex === secret.length) {

                document.body.classList.add("devops-mode");

                setTimeout(() => {
                    document.body.classList.remove("devops-mode");
                }, 5000);

                secretIndex = 0;
            }

        } else {

            secretIndex =
                event.key.toLowerCase() === secret[0] ? 1 : 0;
        }
    });

})();
