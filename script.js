/* =========================================================
   SHAHABUDDIN.DevOps — INTERACTION ENGINE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       1. SCROLL REVEAL
    ====================================================== */

    const revealItems = document.querySelectorAll(
        ".section, .metric, .system-card, .experience-card, .experience-secondary, .stack-group, .education-card, .contact-inner"
    );

    revealItems.forEach((element) => {
        element.style.opacity = "0";
        element.style.transform = "translateY(25px)";
        element.style.transition =
            "opacity 0.7s ease, transform 0.7s ease";
    });

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach((entry) => {

                if (!entry.isIntersecting) return;

                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";

                observer.unobserve(entry.target);
            });

        },
        {
            threshold: 0.12
        }
    );

    revealItems.forEach((element) => {
        revealObserver.observe(element);
    });


    /* =====================================================
       2. TERMINAL COMMAND TYPING
    ====================================================== */

    const terminalCommand =
        document.querySelector(".terminal-command");

    if (terminalCommand) {

        const commandText =
            "systemctl status production";

        const commandOutput =
            terminalCommand.querySelector(
                ".terminal-prompt"
            );

        terminalCommand.innerHTML = "";

        const prompt =
            document.createElement("span");

        prompt.className =
            "terminal-prompt";

        prompt.textContent = "$";

        terminalCommand.appendChild(prompt);

        const text =
            document.createElement("span");

        terminalCommand.appendChild(text);

        let index = 0;

        function typeCommand() {

            if (index < commandText.length) {

                text.textContent +=
                    commandText[index];

                index++;

                setTimeout(
                    typeCommand,
                    45
                );

            }

        }

        setTimeout(
            typeCommand,
            900
        );
    }


    /* =====================================================
       3. TERMINAL CLOCK
    ====================================================== */

    const terminalTitle =
        document.querySelector(".terminal-title");

    if (terminalTitle) {

        function updateTerminalClock() {

            const now =
                new Date();

            const time =
                now.toLocaleTimeString(
                    [],
                    {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit"
                    }
                );

            terminalTitle.textContent =
                `shahabuddin@infra ~ ${time}`;
        }

        updateTerminalClock();

        setInterval(
            updateTerminalClock,
            1000
        );
    }


    /* =====================================================
       4. SYSTEM CARD TILT
    ====================================================== */

    const cards =
        document.querySelectorAll(
            ".system-card"
        );

    cards.forEach((card) => {

        card.addEventListener(
            "mousemove",
            (event) => {

                if (window.innerWidth < 900) {
                    return;
                }

                const rect =
                    card.getBoundingClientRect();

                const x =
                    event.clientX - rect.left;

                const y =
                    event.clientY - rect.top;

                const centerX =
                    rect.width / 2;

                const centerY =
                    rect.height / 2;

                const rotateX =
                    ((y - centerY) / centerY) * -2;

                const rotateY =
                    ((x - centerX) / centerX) * 2;

                card.style.transform =
                    `perspective(900px)
                     rotateX(${rotateX}deg)
                     rotateY(${rotateY}deg)
                     translateY(-7px)`;
            }
        );


        card.addEventListener(
            "mouseleave",
            () => {

                card.style.transform =
                    "";
            }
        );

    });


    /* =====================================================
       5. LIVE SYSTEM STATUS
    ====================================================== */

    const statusElements =
        document.querySelectorAll(
            ".system-status"
        );

    statusElements.forEach(
        (element) => {

            element.addEventListener(
                "mouseenter",
                () => {

                    element.style.textShadow =
                        "0 0 12px rgba(69,255,154,0.7)";
                }
            );

            element.addEventListener(
                "mouseleave",
                () => {

                    element.style.textShadow =
                        "";
                }
            );

        }
    );


    /* =====================================================
       6. NAVIGATION ACTIVE SECTION
    ====================================================== */

    const sections =
        document.querySelectorAll(
            "main section[id]"
        );

    const navLinks =
        document.querySelectorAll(
            ".nav-links a"
        );

    const sectionObserver =
        new IntersectionObserver(
            (entries) => {

                entries.forEach(
                    (entry) => {

                        if (!entry.isIntersecting) {
                            return;
                        }

                        navLinks.forEach(
                            (link) => {

                                link.classList.remove(
                                    "active"
                                );

                                const target =
                                    link.getAttribute(
                                        "href"
                                    );

                                if (
                                    target ===
                                    `#${entry.target.id}`
                                ) {

                                    link.classList.add(
                                        "active"
                                    );

                                }

                            }
                        );

                    }
                );

            },
            {
                threshold: 0.4
            }
        );

    sections.forEach(
        (section) => {
            sectionObserver.observe(section);
        }
    );


    /* =====================================================
       7. CURRENT YEAR
    ====================================================== */

    const footerYear =
        document.querySelector(
            ".footer-right span:last-child"
        );

    if (footerYear) {

        footerYear.textContent =
            `© ${new Date().getFullYear()}`;
    }


    /* =====================================================
       8. KONAMI-STYLE DEVOPS EASTER EGG
    ====================================================== */

    const secretSequence = [
        "k",
        "u",
        "b",
        "e",
        "r",
        "n",
        "e",
        "t",
        "e",
                "s"
    ];

    let sequenceIndex = 0;

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key.toLowerCase() ===
                secretSequence[sequenceIndex]
            ) {

                sequenceIndex++;

                if (
                    sequenceIndex ===
                    secretSequence.length
                ) {

                    document.body.classList.add(
                        "devops-mode"
                    );

                    setTimeout(
                        () => {
                            document.body.classList.remove(
                                "devops-mode"
                            );
                        },
                        5000
                    );

                    sequenceIndex = 0;
                }

            } else {

                sequenceIndex = 0;
            }

        }
    );


    /* =====================================================
       9. PAGE LOADED
    ====================================================== */

    document.body.classList.add(
        "system-ready"
    );

});
