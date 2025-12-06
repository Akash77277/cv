// Waste material categories and their properties
const wasteMaterials = {
    plastic: {
        icon: '♻️',
        color: '#3b82f6',
        items: ['Plastic Bottle', 'Plastic Bag', 'Plastic Container', 'PET Bottle', 'Plastic Wrapper']
    },
    metal: {
        icon: '🔩',
        color: '#94a3b8',
        items: ['Aluminum Can', 'Steel Can', 'Metal Scrap', 'Tin Container', 'Foil']
    },
    glass: {
        icon: '🍾',
        color: '#10b981',
        items: ['Glass Bottle', 'Glass Jar', 'Broken Glass', 'Wine Bottle']
    },
    paper: {
        icon: '📄',
        color: '#f59e0b',
        items: ['Cardboard', 'Newspaper', 'Magazine', 'Paper Box', 'Office Paper']
    },
    organic: {
        icon: '🍎',
        color: '#84cc16',
        items: ['Food Waste', 'Fruit Peel', 'Vegetable Scraps', 'Coffee Grounds']
    },
    hazardous: {
        icon: '⚠️',
        color: '#ef4444',
        items: ['Battery', 'Electronic Waste', 'Chemical Container', 'Light Bulb']
    }
};

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const cameraBtn = document.getElementById('cameraBtn');
const cameraView = document.getElementById('cameraView');
const videoElement = document.getElementById('videoElement');
const canvas = document.getElementById('canvas');
const captureBtn = document.getElementById('captureBtn');
const closeCameraBtn = document.getElementById('closeCameraBtn');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const detectionOverlay = document.getElementById('detectionOverlay');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const resultsPlaceholder = document.getElementById('resultsPlaceholder');
const resultsContent = document.getElementById('resultsContent');
const processingAnimation = document.getElementById('processingAnimation');
const detectionResults = document.getElementById('detectionResults');
const statusBadge = document.getElementById('statusBadge');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');

let currentStream = null;
let currentImage = null;

// File Upload Handlers
uploadBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);

uploadArea.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('dragover', handleDragOver);
uploadArea.addEventListener('dragleave', handleDragLeave);
uploadArea.addEventListener('drop', handleDrop);

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFile(file);
    }
}

function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        currentImage = e.target.result;
        showPreview(currentImage);
    };
    reader.readAsDataURL(file);
}

function showPreview(imageSrc) {
    previewImage.src = imageSrc;
    uploadArea.style.display = 'none';
    cameraView.style.display = 'none';
    previewSection.style.display = 'block';
    detectionOverlay.innerHTML = '';
}

// Camera Handlers
cameraBtn.addEventListener('click', startCamera);
closeCameraBtn.addEventListener('click', stopCamera);
captureBtn.addEventListener('click', capturePhoto);

async function startCamera() {
    try {
        currentStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
        });
        videoElement.srcObject = currentStream;
        uploadArea.style.display = 'none';
        previewSection.style.display = 'none';
        cameraView.style.display = 'block';
    } catch (error) {
        alert('Unable to access camera. Please check permissions or use file upload instead.');
        console.error('Camera error:', error);
    }
}

function stopCamera() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
    }
    cameraView.style.display = 'none';
    uploadArea.style.display = 'block';
}

function capturePhoto() {
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElement, 0, 0);
    currentImage = canvas.toDataURL('image/jpeg');
    stopCamera();
    showPreview(currentImage);
}

// Analysis Handler
analyzeBtn.addEventListener('click', analyzeImage);

function analyzeImage() {
    resultsPlaceholder.style.display = 'none';
    resultsContent.style.display = 'block';
    processingAnimation.style.display = 'block';
    detectionResults.style.display = 'none';
    statusBadge.textContent = 'Processing';
    statusBadge.className = 'status-badge processing';

    // Simulate progress
    const progressFill = document.getElementById('progressFill');
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 5;
        progressFill.style.width = progress + '%';
        if (progress >= 100) {
            clearInterval(progressInterval);
        }
    }, 50);

    // Simulate AI processing delay
    setTimeout(() => {
        const results = generateMockResults();
        displayResults(results);
    }, 2000);
}

function generateMockResults() {
    const numItems = Math.floor(Math.random() * 5) + 3; // 3-7 items
    const detectedItems = [];
    const categoryCount = {};

    for (let i = 0; i < numItems; i++) {
        const categories = Object.keys(wasteMaterials);
        const category = categories[Math.floor(Math.random() * categories.length)];
        const items = wasteMaterials[category].items;
        const item = items[Math.floor(Math.random() * items.length)];
        const confidence = (Math.random() * 10 + 90).toFixed(1); // 90-100%

        detectedItems.push({
            category,
            name: item,
            confidence,
            icon: wasteMaterials[category].icon,
            color: wasteMaterials[category].color
        });

        categoryCount[category] = (categoryCount[category] || 0) + 1;
    }

    return {
        items: detectedItems,
        categoryCount,
        processingTime: Math.floor(Math.random() * 500) + 200 // 200-700ms
    };
}

function displayResults(results) {
    processingAnimation.style.display = 'none';
    detectionResults.style.display = 'block';
    statusBadge.textContent = 'Complete';
    statusBadge.className = 'status-badge complete';

    // Update summary stats
    document.getElementById('itemsDetected').textContent = results.items.length;
    const avgConf = results.items.reduce((sum, item) => sum + parseFloat(item.confidence), 0) / results.items.length;
    document.getElementById('avgConfidence').textContent = avgConf.toFixed(1) + '%';
    document.getElementById('processingTime').textContent = results.processingTime + 'ms';

    // Display detected items
    const detectedItemsContainer = document.getElementById('detectedItems');
    detectedItemsContainer.innerHTML = results.items.map(item => `
        <div class="detected-item">
            <div class="item-info">
                <div class="item-icon">${item.icon}</div>
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <div class="item-category">${item.category.charAt(0).toUpperCase() + item.category.slice(1)}</div>
                </div>
            </div>
            <div class="item-confidence">
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width: ${item.confidence}%"></div>
                </div>
                <span class="confidence-text">${item.confidence}%</span>
            </div>
        </div>
    `).join('');

    // Display category breakdown
    const categoryChart = document.getElementById('categoryChart');
    const maxCount = Math.max(...Object.values(results.categoryCount));
    categoryChart.innerHTML = Object.entries(results.categoryCount).map(([category, count]) => `
        <div class="category-item">
            <div class="category-name">${wasteMaterials[category].icon} ${category.charAt(0).toUpperCase() + category.slice(1)}</div>
            <div class="category-bar">
                <div class="category-bar-fill" style="width: ${(count / maxCount) * 100}%; background: ${wasteMaterials[category].color}"></div>
                <span class="category-count">${count} item${count > 1 ? 's' : ''}</span>
            </div>
        </div>
    `).join('');

    // Add detection boxes to image
    addDetectionBoxes(results.items);
}

function addDetectionBoxes(items) {
    const imgRect = previewImage.getBoundingClientRect();
    const overlayRect = detectionOverlay.getBoundingClientRect();

    detectionOverlay.innerHTML = items.map((item, index) => {
        const left = Math.random() * 60 + 10; // 10-70%
        const top = Math.random() * 60 + 10; // 10-70%
        const width = Math.random() * 20 + 15; // 15-35%
        const height = Math.random() * 20 + 15; // 15-35%

        return `
            <div class="detection-box" style="left: ${left}%; top: ${top}%; width: ${width}%; height: ${height}%; border-color: ${item.color}">
                <div class="detection-label" style="background: ${item.color}">${item.name} ${item.confidence}%</div>
            </div>
        `;
    }).join('');
}

// Download Report
downloadBtn.addEventListener('click', () => {
    const report = {
        timestamp: new Date().toISOString(),
        summary: {
            itemsDetected: document.getElementById('itemsDetected').textContent,
            avgConfidence: document.getElementById('avgConfidence').textContent,
            processingTime: document.getElementById('processingTime').textContent
        },
        detectedItems: Array.from(document.querySelectorAll('.detected-item')).map(item => ({
            name: item.querySelector('h4').textContent,
            category: item.querySelector('.item-category').textContent,
            confidence: item.querySelector('.confidence-text').textContent
        }))
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `waste-detection-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

// Reset
resetBtn.addEventListener('click', () => {
    uploadArea.style.display = 'block';
    previewSection.style.display = 'none';
    cameraView.style.display = 'none';
    resultsContent.style.display = 'none';
    resultsPlaceholder.style.display = 'flex';
    statusBadge.textContent = 'Ready';
    statusBadge.className = 'status-badge';
    fileInput.value = '';
    currentImage = null;
    detectionOverlay.innerHTML = '';
});

console.log('SmartSort AI Demo - Ready for waste detection! 🚀');
