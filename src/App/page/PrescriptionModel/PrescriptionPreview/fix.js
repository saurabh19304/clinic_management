const fs = require('fs');
const path = 'c:/Users/amarn/Desktop/CLINIC/clinic-dashboard-2.1/src/App/page/PrescriptionModel/PrescriptionPreview/index.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Add helper functions
const helpers = `
const hasValidData = (data) => {
  if (!data) return false;
  if (Array.isArray(data)) return data.some(item => String(item).trim() !== '');
  return Boolean(String(data).trim());
};

const formatInvestigation = (inv) => {
  if (!inv) return '-';
  if (typeof inv === 'string') return inv;
  const name = inv.parameter || inv.name || '-';
  const res = [inv.result, inv.unit].filter(Boolean).join(' ');
  return res ? \`\${name} - \${res}\` : name;
};
`;

if (!content.includes('hasValidData')) {
    content = content.replace('export default function PrescriptionPreview', helpers + '\nexport default function PrescriptionPreview');
}

// 2. Replace investigation mappings
content = content.replace(/investigations\.map\(inv => typeof inv === 'string' \? inv : inv\.parameter \|\| '-'\)\.join\(', '\)/g, "investigations.map(formatInvestigation).join(', ')");

// 3. Replace length checks for string arrays
const fields = ['symptoms', 'diagnosis', 'summary', 'findings', 'medicalHistory', 'investigations', 'tests', 'advice', 'instruction'];
fields.forEach(field => {
    // Replace cases like: field?.length > 0
    const regex1 = new RegExp(field + '\\?\\.\\s*length\\s*>\\s*0', 'g');
    content = content.replace(regex1, 'hasValidData(' + field + ')');
    
    // Replace cases like: field.length > 0
    const regex2 = new RegExp('\\b' + field + '\\.length\\s*>\\s*0', 'g');
    content = content.replace(regex2, 'hasValidData(' + field + ')');
});

fs.writeFileSync(path, content);
console.log('Fixed PrescriptionPreview/index.js');
