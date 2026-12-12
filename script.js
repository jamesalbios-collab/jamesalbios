const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    });
  });
}

const year = new Date().getFullYear();
document.querySelector("#current-year").textContent = year;
document.querySelector("#footer-year").textContent = year;

const revealItems = document.querySelectorAll(
  ".intro-grid, .fact-strip, .work-heading, .project-card, .manifesto > p, .soundlab-copy, .sound-machine, .process-intro, .services article, .quote-section blockquote, .timeline article, .beyond-grid, .contact-main"
);

if ("IntersectionObserver" in window) {
  revealItems.forEach((item) => item.setAttribute("data-reveal", ""));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
}

const soundMachine = document.querySelector(".sound-machine");
const soundStatus = document.querySelector("#sound-status");
const chordPads = document.querySelectorAll(".chord-pad");
let audioContext;
let animationTimeout;

function playPluckedString(frequency, startTime) {
  [1, 2.01].forEach((partial, index) => {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const startLevel = index === 0 ? 0.035 : 0.008;
    oscillator.type = index === 0 ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency * partial, startTime);
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(startLevel, startTime + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.05);
    oscillator.connect(envelope);
    envelope.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 1.1);
  });
}

chordPads.forEach((pad) => {
  pad.setAttribute("aria-pressed", "false");
  pad.addEventListener("click", async () => {
    if (!("AudioContext" in window)) {
      soundStatus.textContent = "THIS BROWSER DOES NOT SUPPORT THE SOUND EXPERIMENT.";
      return;
    }

    try {
      audioContext ??= new AudioContext();
      await audioContext.resume();
      const startTime = audioContext.currentTime + 0.04;
      const notes = pad.dataset.notes.split(",").map(Number);
      notes.forEach((note, index) => playPluckedString(note, startTime + index * 0.045));
      chordPads.forEach((item) => item.setAttribute("aria-pressed", String(item === pad)));
      soundStatus.textContent = `PLAYING ${pad.dataset.chord} — ${pad.querySelector("small").textContent}`;
      soundMachine.classList.add("is-playing");
      window.clearTimeout(animationTimeout);
      animationTimeout = window.setTimeout(() => {
        soundMachine.classList.remove("is-playing");
        soundStatus.textContent = "THE LITTLE STUDIO IS READY";
        pad.setAttribute("aria-pressed", "false");
      }, 1200);
    } catch (error) {
      soundStatus.textContent = "SOUND COULD NOT START. CHECK YOUR BROWSER AUDIO SETTINGS.";
      console.error("Could not start the sound experiment.", error);
    }
  });
});
