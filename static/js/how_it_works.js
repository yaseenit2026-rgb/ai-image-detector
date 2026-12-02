// 1. Theme Toggle Logic
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('soft-mode');
    const isSoft = document.body.classList.contains('soft-mode');
    themeBtn.textContent = isSoft ? '☀' : '☾';
    document.body.style.filter = isSoft ? 'brightness(1.2) saturate(0.9)' : '';
  });
}

// 2. Popup Details Logic
const modal = document.getElementById('detailsModal');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');

// Har card ki details
const stepDetails = {
  upload: {
    title: "How to Upload an Image?",
    desc: "You can easily select an image from your device by clicking the upload area, or simply drag and drop an image file (JPG, PNG, WEBP) directly into the box. The system will securely load your image into the browser memory, ready for analysis."
  },
  analysis: {
    title: "How does AI Analysis work?",
    desc: "Once uploaded, the image is sent to our backend server. Here, a pre-trained Deep Learning model (CNN - Convolutional Neural Network) processes the image. It scans pixel patterns, noise distributions, and artifacts that are typically found in AI-generated or manipulated images."
  },
  results: {
    title: "How are Results calculated?",
    desc: "The model outputs a probability score. If the score is higher than a certain threshold, the system flags the image as 'AI-Generated'. The confidence percentage shows how sure the model is about its prediction. Everything happens in seconds!"
  },
  informed: {
    title: "Why Stay Informed?",
    desc: "Knowing the truth helps you verify online content, prevent the spread of deepfakes, and protect yourself from misinformation. Our tool empowers you to trust what you see on the internet."
  }
};

// Popup Open karne ka function
function showDetails(stepKey) {
  const data = stepDetails[stepKey];
  if (data) {
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modal.classList.add('active');
  }
}

// Popup Close karne ka function
function closeDetails() {
  modal.classList.remove('active');
}

// Popup ke bahar click karne par band karna
window.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeDetails();
  }
});