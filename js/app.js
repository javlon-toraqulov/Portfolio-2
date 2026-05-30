// ==================== CURSOR ====================
const cursorDot  = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");

let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

document.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left  = mouseX + "px";
    cursorDot.style.top   = mouseY + "px";
});

function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + "px";
    cursorRing.style.top  = ringY + "px";
    requestAnimationFrame(animateRing);
}
animateRing();

document.querySelectorAll("a, button, input, textarea").forEach(el => {
    el.addEventListener("mouseenter", () => cursorRing.classList.add("hovering"));
    el.addEventListener("mouseleave", () => cursorRing.classList.remove("hovering"));
});

// ==================== NAVBAR ====================
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 30);
});

// ==================== SCROLL REVEAL ====================
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            // Animate skill bars when skills section revealed
            if (entry.target.classList.contains("reveal-up")) {
                entry.target.querySelectorAll(".skill-fill").forEach(bar => {
                    bar.style.width = bar.dataset.width + "%";
                });
            }
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right").forEach(el => {
    revealObserver.observe(el);
});

// ==================== COUNTER ANIMATION ====================
function animateCounter(el, target, suffix) {
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            el.textContent = target;
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(current);
        }
    }, 25);
}

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll(".stat-number").forEach(el => {
                animateCounter(el, parseInt(el.dataset.count), el.nextElementSibling?.textContent);
            });
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.4 });

const heroStats = document.querySelector(".hero-stats");
if (heroStats) counterObserver.observe(heroStats);

// ==================== ACTIVE NAV LINK ====================
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.classList.toggle("active", link.dataset.section === entry.target.id);
            });
        }
    });
}, { threshold: 0.35, rootMargin: "-20% 0px -60% 0px" });

sections.forEach(section => navObserver.observe(section));

// ==================== SKILL BARS ====================
// Trigger skill bar animation when visible
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll(".skill-fill").forEach(bar => {
                setTimeout(() => {
                    bar.style.width = bar.dataset.width + "%";
                }, 200);
            });
            skillObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll(".skills-grid").forEach(grid => skillObserver.observe(grid));

// ==================== CONTACT FORM ====================
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("contact-submit");

if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name    = document.getElementById("name").value.trim();
        const contact = document.getElementById("contactDetails").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !contact || !message) {
            showStatus("Barcha maydonlarni to'ldiring.", "is-error");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, contact, message })
            });

            let data = null;
            try {
                data = await res.json();
            } catch (_error) {
                data = null;
            }

            if (!res.ok || !data?.ok) {
                throw new Error(data?.message || "Xabar yuborilmadi.");
            }

            showStatus("Xabar yuborildi. Tez orada bog'lanaman.", "is-success");
            form.reset();
        } catch (err) {
            showStatus(err?.message || "Xatolik yuz berdi. Qayta urinib ko'ring.", "is-error");
            console.error("Contact form error:", err);
        } finally {
            setLoading(false);
        }
    });
}
function showStatus(msg, type) {
    formStatus.textContent = msg;
    formStatus.className = "form-status " + type;
    setTimeout(() => {
        formStatus.textContent = "";
        formStatus.className = "form-status";
    }, 6000);
}

function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.querySelector(".btn-text").textContent = on ? "Yuborilmoqda..." : "Yuborish";
}


// ==================== SMOOTH HOVER on project cards ====================
function initProjectCardHover(root = document) {
    root.querySelectorAll(".project-card").forEach(card => {
        if (card.dataset.tiltReady === "1") {
            return;
        }

        card.dataset.tiltReady = "1";

        card.addEventListener("mousemove", e => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
            const y = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
            card.style.transform = `perspective(600px) rotateX(${-y}deg) rotateY(${x}deg) translateY(-5px)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });
}

window.initProjectCardHover = initProjectCardHover;
initProjectCardHover();

// ==================== INIT ====================
console.log("%cJavlonbek To'raqulov вЂ” Portfolio", "color:#00f5ff; font-size:16px; font-weight:bold;");
console.log("%cBackend Developer | C# | .NET | PostgreSQL", "color:#8892b0; font-size:12px;");

