const fileInput = document.getElementById('fileInput');
const dropzone = document.getElementById('dropzone');
const placeholder = document.getElementById('placeholder');
const previewWrap = document.getElementById('previewWrap');
const preview = document.getElementById('preview');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('clearBtn');
const removeBtn = document.getElementById('removeBtn');
const statusText = document.getElementById('analysisStatus');
const progressTrack = document.getElementById('progressTrack');
const emptyState = document.getElementById('emptyState');
const resultCard = document.getElementById('resultCard');

const liveBadge = document.querySelector('.live'); 

let selectedFile = null;
let previewUrl = null;

// Badge ko Green karne ka function
function setBadgeGreen() {
    if (liveBadge) {
        liveBadge.classList.add('active');
        liveBadge.style.borderColor = '#008f61';
        liveBadge.style.background = '#003b38';
        liveBadge.style.color = '#00f0a0';
    }
}

// Badge ko Red karne ka function
function setBadgeRed() {
    if (liveBadge) {
        liveBadge.classList.remove('active');
        liveBadge.style.borderColor = '#8f4b4b';
        liveBadge.style.background = '#3b1818';
        liveBadge.style.color = '#ff6b6b';
    }
}

function setImage(file){
  if(!file) return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){ alert('Please choose a JPG, PNG or WEBP image.'); return; }
  
  if(previewUrl) URL.revokeObjectURL(previewUrl);
  selectedFile = file;
  previewUrl = URL.createObjectURL(file);
  
  preview.src = previewUrl;
  document.getElementById('resultThumb').src = previewUrl;
  
  placeholder.style.display = 'none';
  previewWrap.classList.add('show');
  
  analyzeBtn.disabled = false;
  statusText.textContent = 'Image ready — click Start Analysis';
  
  // Naya image aane par progress bar reset karein
  progressTrack.classList.remove('running');
  progressTrack.classList.remove('finished');
  
  setBadgeGreen();
  
  emptyState.classList.remove('hidden');
  resultCard.classList.add('hidden');
}

function clearImage(){
  selectedFile = null;
  if(previewUrl){ URL.revokeObjectURL(previewUrl); previewUrl = null; }
  
  preview.removeAttribute('src');
  fileInput.value = '';
  
  previewWrap.classList.remove('show');
  placeholder.style.display = 'block';
  
  analyzeBtn.disabled = true;
  
  // Image clear hone par progress bar reset karein
  progressTrack.classList.remove('running');
  progressTrack.classList.remove('finished');
  
  setBadgeRed();
  
  statusText.textContent = 'Upload an image to begin analysis';
  resultCard.classList.add('hidden');
  emptyState.classList.remove('hidden');
}

dropzone.addEventListener('click', e => { if(e.target !== removeBtn) fileInput.click(); });
dropzone.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); fileInput.click(); } });
fileInput.addEventListener('change', e => setImage(e.target.files[0]));
['dragenter','dragover'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add('drag'); }));
['dragleave','drop'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.remove('drag'); }));
dropzone.addEventListener('drop', e => setImage(e.dataTransfer.files[0]));
clearBtn.addEventListener('click', clearImage);
removeBtn.addEventListener('click', e => { e.stopPropagation(); clearImage(); });

function showResult(data){
  let isAI = data.is_ai;
  let isUncertain = data.is_uncertain;
  let score = Number(data.confidence);
  const pct = score.toFixed(1) + '%';
  
  if (isUncertain) {
      document.getElementById('resultPill').textContent = '? UNCERTAIN';
      document.getElementById('resultPill').style.color = '#ffcc00';
      document.getElementById('resultPill').style.borderColor = '#ffcc00';
      document.getElementById('resultPill').style.background = 'rgba(255, 204, 0, 0.1)';
      document.getElementById('verdict').innerHTML = 'Model is <span style="color:#ffcc00">Uncertain</span> about this image';
      document.getElementById('typeValue').textContent = 'Uncertain';
      document.getElementById('scoreFill').style.background = 'linear-gradient(90deg, #ffcc00, #ff9900)';
  } else {
      const type = isAI ? 'AI Generated' : 'Real Image';
      document.getElementById('resultPill').textContent = isAI ? '✦ AI GENERATED' : '✓ AUTHENTIC';
      document.getElementById('resultPill').style.color = isAI ? '#ff86a6' : '#00f0a0';
      document.getElementById('resultPill').style.borderColor = isAI ? '#ff638c' : '#00c878';
      document.getElementById('resultPill').style.background = isAI ? 'rgba(255, 99, 140, 0.1)' : 'rgba(0, 240, 160, 0.1)';
      document.getElementById('verdict').innerHTML = isAI ? 'This image appears <span class="red">AI Generated</span>' : 'This is a <span class="green">Real Image</span>';
      document.getElementById('typeValue').textContent = type;
      document.getElementById('scoreFill').style.background = 'linear-gradient(90deg,#00e3b1,#00cfff)';
  }

  document.getElementById('confidence').textContent = pct;
  document.getElementById('scoreFill').style.width = pct;
  document.getElementById('confidenceValue').textContent = pct;
  document.getElementById('timeValue').textContent = data.analysis_time || 'Completed';
  document.getElementById('resultThumb').src = previewUrl;
  
  emptyState.classList.add('hidden');
  resultCard.classList.remove('hidden');
}

analyzeBtn.addEventListener('click', async () => {
  if(!selectedFile) return;
  
  analyzeBtn.disabled = true;
  statusText.textContent = 'Analyzing your image... Please wait';
  
  // Analysis start hote hi purana finish hatao aur running chalu karo
  progressTrack.classList.remove('finished');
  progressTrack.classList.add('running');
  
  setBadgeGreen();
  
  resultCard.classList.add('hidden');
  emptyState.classList.add('hidden');
  
  const start = performance.now();
  
  try {
    const formData = new FormData();
    formData.append('image', selectedFile);
    const response = await fetch('/analyze', { method: 'POST', body: formData });
    
    if(!response.ok) throw new Error('Server returned ' + response.status);
    
    const data = await response.json();
    if(data.error) throw new Error(data.error);
    
    data.analysis_time = data.analysis_time || ((performance.now() - start) / 1000).toFixed(1) + 's';
    
    showResult(data);
    statusText.textContent = 'Analysis completed successfully';
    
  } catch (err) {
    statusText.textContent = 'Could not connect to /analyze. Check your Flask route and JSON response.';
    emptyState.classList.remove('hidden');
    console.error(err);
    alert('Analysis request failed: ' + err.message);
  } finally {
    // Analysis khatam hone par running hatao aur finished lagao
    progressTrack.classList.remove('running');
    progressTrack.classList.add('finished');
    
    analyzeBtn.disabled = !selectedFile;
  }
});

document.getElementById('themeBtn').addEventListener('click', () => {
  document.body.classList.toggle('soft-mode');
  const soft = document.body.classList.contains('soft-mode');
  document.body.style.background = soft ? 'linear-gradient(140deg,#0d1d3b,#102b50)' : '';
  document.getElementById('themeBtn').textContent = soft ? '☀' : '☾';
});