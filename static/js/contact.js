// 1. Theme Toggle Logic
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('soft-mode');
    const isSoft = document.body.classList.contains('soft-mode');
    themeBtn.textContent = isSoft ? '☀' : '☾';
    if (isSoft) {
      document.body.style.filter = 'brightness(1.2) saturate(0.9)';
    } else {
      document.body.style.filter = '';
    }
  });
}

// 2. Form Submit Logic (Bina page reload kiye email bhejne ke liye)
const contactForm = document.querySelector('form');
if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Page reload hone se roke

        const formData = new FormData(this);

        try {
            const response = await fetch('/send-email', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (result.success) {
                alert('✅ Message sent successfully! We will get back to you soon.');
                this.reset(); // Message bhejne ke baad form clear karein
            } else {
                alert('❌ Error: ' + result.error);
            }
        } catch (error) {
            alert('❌ Could not connect to the server.');
        }
    });
}
// Number Copy karne ka function
function copyNumber(element, event) {
    const number = element.innerText;
    
    // Number ko clipboard mein copy karein
    navigator.clipboard.writeText(number).then(() => {
        // Copy hone par ek chota sa message dikhayein
        const originalText = element.innerText;
        element.innerText = "✅ Copied!";
        
        // 1.5 second baad wapas number dikha dein
        setTimeout(() => {
            element.innerText = originalText;
        }, 1500);
    }).catch(err => {
        console.error('Copy failed: ', err);
    });
}