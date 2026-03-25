const PortfolioApp = (() => {
  const RESUME_PATH = "assets/Kavana_DR().pdf";
  const sections = [...document.querySelectorAll("main section")];
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const revealItems = [...document.querySelectorAll(".reveal")];
  const themeToggle = document.getElementById("themeToggle");
  const typedSkillsElement = document.getElementById("typedSkills");
  const contactForm = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  const resumeLinks = [...document.querySelectorAll(".resume-download")];

  const typingWords = [
    "scalable Java backends",
    "interactive frontend experiences",
    "clean full-stack web solutions"
  ];

  const setThemeLabel = (theme) => {
    const label = theme === "dark" ? "Light Mode" : "Dark Mode";
    const labelNode = themeToggle?.querySelector(".theme-toggle-text");
    if (labelNode) labelNode.textContent = label;
  };

  const initTheme = () => {
    const saved = localStorage.getItem("portfolio-theme") || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    setThemeLabel(saved);

    themeToggle?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
      setThemeLabel(next);
    });
  };

  const initSmoothScroll = () => {
    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        event.preventDefault();
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  const initActiveSection = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const isCurrent = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", isCurrent);
          });
        });
      },
      { threshold: 0.45 }
    );

    sections.forEach((section) => observer.observe(section));
  };

  const initReveal = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealItems.forEach((item) => observer.observe(item));
  };

  const initTyping = () => {
    if (!typedSkillsElement) return;

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const currentWord = typingWords[wordIndex];
      typedSkillsElement.textContent = deleting
        ? currentWord.slice(0, charIndex--)
        : currentWord.slice(0, charIndex++);

      let delay = deleting ? 45 : 75;

      if (!deleting && charIndex === currentWord.length + 1) {
        deleting = true;
        delay = 1000;
      }

      if (deleting && charIndex < 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % typingWords.length;
        charIndex = 0;
        delay = 250;
      }

      window.setTimeout(tick, delay);
    };

    tick();
  };

  const initContactForm = () => {
    contactForm?.addEventListener("submit", (event) => {
      event.preventDefault();

      const submitButton = contactForm.querySelector('button[type="submit"]');
      const submitUrl = contactForm.getAttribute("action");

      if (!submitButton || !submitUrl || !formNote) return;

      const setFormNote = (message, isError = false) => {
        formNote.textContent = message;
        formNote.classList.toggle("is-error", isError);
      };

      const submitForm = async () => {
        submitButton.disabled = true;
        submitButton.classList.add("is-loading");
        submitButton.textContent = "Sending...";
        setFormNote("Sending your message...");

        try {
          const response = await fetch(submitUrl, {
            method: "POST",
            headers: {
              Accept: "application/json"
            },
            body: new FormData(contactForm)
          });

          if (!response.ok) {
            throw new Error("Form submission failed");
          }

          const result = await response.json();

          if (result.success !== "true") {
            throw new Error(result.message || "Unexpected response from form service");
          }

          setFormNote("Message sent successfully. Please check your Gmail inbox for the activation email if this is the first submission.");
          contactForm.reset();
        } catch (error) {
          setFormNote("Message could not be sent right now. Please try again in a moment or email me directly at kavanadr45@gmail.com.", true);
        } finally {
          submitButton.disabled = false;
          submitButton.classList.remove("is-loading");
          submitButton.textContent = "Send Message";
        }
      };

      submitForm();
    });
  };

  const initResumeDownload = async () => {
    if (resumeLinks.length === 0) return;

    resumeLinks.forEach((link) => {
      link.setAttribute("href", RESUME_PATH);
      link.setAttribute("download", "");
      link.classList.remove("is-disabled");
      if (link.textContent.trim().toLowerCase() === "resume coming soon") {
        link.textContent = "Download Resume";
      }
    });

    try {
      const response = await fetch(RESUME_PATH, { method: "HEAD" });
      if (response.ok) return;
    } catch (error) {
      // ignore and apply fallback below
    }

    resumeLinks.forEach((link) => {
      link.classList.add("is-disabled");
      link.removeAttribute("download");
      link.setAttribute("href", "#contact");
      link.setAttribute("title", `Add ${RESUME_PATH} to enable download`);
      if (link.textContent.trim().toLowerCase() === "download resume") {
        link.textContent = "Resume Coming Soon";
      }
    });
  };

  const init = () => {
    initTheme();
    initSmoothScroll();
    initActiveSection();
    initReveal();
    initTyping();
    initContactForm();
    initResumeDownload();
  };

  return { init };
})();

window.addEventListener("DOMContentLoaded", PortfolioApp.init);
