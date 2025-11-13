let resumeFile = null;
let resumeBase64 = null;

// Load saved data on popup open
chrome.storage.local.get(['resumeData', 'resumeName', 'jobDescription'], (result) => {
  if (result.resumeData) {
    resumeBase64 = result.resumeData;
    document.getElementById('fileName').textContent = result.resumeName || 'Resume uploaded';
    document.getElementById('fileButton').style.borderColor = '#2563eb';
    document.getElementById('fileButton').style.background = '#eff6ff';
  }
  if (result.jobDescription) {
    document.getElementById('jd').value = result.jobDescription;
  }
});

// Save job description on change
document.getElementById('jd').addEventListener('input', (e) => {
  chrome.storage.local.set({ jobDescription: e.target.value });
});

// File upload handling
document.getElementById('fileButton').addEventListener('click', () => {
  document.getElementById('resume').click();
});

document.getElementById('resume').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    resumeFile = file;
    const reader = new FileReader();
    resumeBase64 = await new Promise((resolve) => {
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsDataURL(file);
    });
    
    // Save to Chrome storage
    chrome.storage.local.set({ 
      resumeData: resumeBase64,
      resumeName: file.name 
    });
    
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileButton').style.borderColor = '#2563eb';
    document.getElementById('fileButton').style.background = '#eff6ff';
  }
});

document.getElementById('analyze').addEventListener('click', async () => {
  const jd = document.getElementById('jd').value;
  if (!jd) {
    alert('Please enter a job description');
    return;
  }

  const button = document.getElementById('analyze');
  const loading = document.getElementById('loading');
  const result = document.getElementById('result');
  
  button.disabled = true;
  loading.classList.add('active');
  result.classList.remove('active');

  try {
    // Parse resume if uploaded
    if (resumeBase64) {
      
      // Parse the resume first
      const parseResponse = await fetch('http://localhost:3001/api/analysis/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: jd, resumeFile: resumeBase64 })
      });
      const parseData = await parseResponse.json();
      
      // Now analyze with parsed resume
      const response = await fetch('http://localhost:3001/api/analysis/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          jobDescription: jd,
          resumeText: parseData.resumeText 
        })
      });
      const data = await response.json();
      displayResults(data);
    } else {
      alert('Please upload your resume first');
      button.disabled = false;
      loading.classList.remove('active');
      return;
    }
  } catch (error) {
    loading.classList.remove('active');
    result.innerHTML = '<div class="error">⚠️ Failed to connect. Make sure the backend is running.</div>';
    result.classList.add('active');
  }
  
  button.disabled = false;
});

function displayResults(data) {
  const loading = document.getElementById('loading');
  const result = document.getElementById('result');
  loading.classList.remove('active');
  
  const presentSkills = data.insights?.present_skills || [];
  const missingSkills = data.insights?.missing_skills || [];
  
  result.innerHTML = `
    <div class="score-container">
      <div class="score">${data.ats_score ? data.ats_score.toFixed(0) : data.score.toFixed(0)}%</div>
      <div class="score-label">ATS Match Score</div>
    </div>
    <div class="metrics">
      <div class="metric">
        <div class="metric-value">${presentSkills.length}</div>
        <div class="metric-label">Skills Match</div>
      </div>
      <div class="metric">
        <div class="metric-value">${missingSkills.length}</div>
        <div class="metric-label">Missing</div>
      </div>
    </div>
    
    ${presentSkills.length > 0 ? `
      <div class="skills-section">
        <div class="skills-title">Matching Skills</div>
        <div class="skills-list">
          ${presentSkills.map(skill => `<span class="skill-tag skill-present">${skill}</span>`).join('')}
        </div>
      </div>
    ` : ''}
    
    ${missingSkills.length > 0 ? `
      <div class="skills-section">
        <div class="skills-title">Skills to Add</div>
        <div class="skills-list">
          ${missingSkills.map(skill => `<span class="skill-tag skill-missing">${skill}</span>`).join('')}
        </div>
      </div>
    ` : ''}
    
    <button class="open-dashboard" id="openDash">Open Full Dashboard</button>
  `;
  result.classList.add('active');
  
  document.getElementById('openDash').addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:3000/dashboard' });
  });
}
