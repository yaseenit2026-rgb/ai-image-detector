// Theme Toggle Logic (Purane project ke hisaab se)
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    // Body mein 'soft-mode' class add/remove karega
    document.body.classList.toggle('soft-mode');
    const soft = document.body.classList.contains('soft-mode');
    
    // Icon change karega
    themeBtn.textContent = soft ? '☀' : '☾';
    
    // Background brightness change karega
    document.body.style.filter = soft ? 'brightness(1.2) saturate(0.9)' : '';
  });
}

// Smooth Reveal Animation (Cards ke liye)
const revealTargets = document.querySelectorAll('.visual-card, .feature, .mission');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  
  revealTargets.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}
// ==========================================
// POPUP LOGIC FOR ABOUT PAGE
// ==========================================
const featureModal = document.getElementById('featureModal');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');

const featureDetails = {
  fast: {
    title: "Fast & Accurate Analysis",
    desc: "Our deep learning model is highly optimized to process images in milliseconds. It uses advanced Convolutional Neural Networks (CNNs) to detect subtle artifacts and pixel manipulations that are invisible to the human eye, giving you highly accurate results instantly."
  },
  privacy: {
    title: "Your Privacy is Our Priority",
    desc: "We do not store, save, or share your uploaded images. As soon as the analysis is complete, the image is removed from our server's memory. You can trust us with your data, as we believe in a safe and private internet."
  },
  ai: {
    title: "Built with Advanced AI",
    desc: "This tool is powered by state-of-the-art Machine Learning algorithms. We trained our model on thousands of real and AI-generated images to ensure it can differentiate between the two with maximum precision."
  }
};

function showFeatureDetails(key) {
  const data = featureDetails[key];
  if (data) {
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    featureModal.classList.add('active');
  }
}

function closeFeatureDetails() {
  featureModal.classList.remove('active');
}

// Agar popup ke bahar click karein toh band ho jaye
window.addEventListener('click', (e) => {
  if (e.target === featureModal) {
    closeFeatureDetails();
  }
});