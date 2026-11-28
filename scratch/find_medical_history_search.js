const fs = require('fs');
const content = fs.readFileSync('./src/App/component/MedicalHistoryModal/index.tsx', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('as new') || l.includes('search') || l.includes('Search') || l.includes('custom') || l.includes('Custom') || l.includes('suggest') || l.includes('dropdown')) {
    console.log((i+1) + ': ' + l.trim().slice(0, 120));
  }
});
