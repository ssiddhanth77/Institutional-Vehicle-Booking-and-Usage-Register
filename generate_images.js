const fs = require('fs');
const path = require('path');

// Helper to generate simple labelled SVG/PNG-like vehicle condition inspect cards
function createVehicleImageSVG(vehicleId, status, index, isTest) {
  const isOk = status === 'ok';
  const bgColor = isOk ? '#064e3b' : '#7f1d1d';
  const badgeColor = isOk ? '#10b981' : '#ef4444';
  const labelText = isOk ? 'CONDITION: PASSED (OK)' : 'DEFECT DETECTED: DAMAGE/ISSUE';
  const detailText = isOk ? 'Tire pressure normal, body intact, lights functional' : 'Dent on bumper, scratch on door, tire low pressure';
  
  // Unique visual pattern per vehicle index to guarantee distinct visual features
  const patternSeed = (index * 37) % 360;
  
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
    <rect width="300" height="200" fill="${bgColor}" rx="12"/>
    <circle cx="${60 + (patternSeed % 180)}" cy="${50 + (patternSeed % 80)}" r="30" fill="rgba(255,255,255,0.08)"/>
    <path d="M 40 130 Q 150 ${isOk ? 80 : 160} 260 130" stroke="${badgeColor}" stroke-width="4" fill="none"/>
    <rect x="20" y="20" width="120" height="26" fill="${badgeColor}" rx="6"/>
    <text x="30" y="37" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold">${isTest ? 'TEST' : 'TRAIN'} #${index}</text>
    <text x="20" y="80" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">${labelText}</text>
    <text x="20" y="105" fill="#cbd5e1" font-family="sans-serif" font-size="11">${detailText}</text>
    <text x="20" y="170" fill="#94a3b8" font-family="sans-serif" font-size="10">Vehicle ID: ${vehicleId} | Split: ${isTest ? 'TEST' : 'TRAIN'}</text>
  </svg>`;
}

const baseDir = path.join(__dirname, 'dataset');

// Train set (25 OK, 25 Issue)
for (let i = 1; i <= 25; i++) {
  const svgOk = createVehicleImageSVG(`VEH-TR-OK-${i}`, 'ok', i, false);
  fs.writeFileSync(path.join(baseDir, 'train', 'ok', `img_ok_${i}.svg`), svgOk);
  
  const svgIssue = createVehicleImageSVG(`VEH-TR-ISSUE-${i}`, 'issue', i, false);
  fs.writeFileSync(path.join(baseDir, 'train', 'issue', `img_issue_${i}.svg`), svgIssue);
}

// Test set (10 OK, 10 Issue) - Completely separate vehicle IDs & seeds!
for (let i = 1; i <= 10; i++) {
  const svgOk = createVehicleImageSVG(`VEH-TE-OK-${i}`, 'ok', i + 100, true);
  fs.writeFileSync(path.join(baseDir, 'test', 'ok', `test_ok_${i}.svg`), svgOk);
  
  const svgIssue = createVehicleImageSVG(`VEH-TE-ISSUE-${i}`, 'issue', i + 100, true);
  fs.writeFileSync(path.join(baseDir, 'test', 'issue', `test_issue_${i}.svg`), svgIssue);
}

console.log('Dataset created successfully with 50 Train images and 20 Test images (70 total images, 0 object leakage).');
