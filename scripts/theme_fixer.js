const fs = require('fs');
const path = require('path');

const REAL_APP_DIR = 'd:/ara-mobile/ara-app/app';
const REAL_COMPONENTS_DIR = 'd:/ara-mobile/ara-app/components';

function walkSync(dir, filelist = []) {
  if (!fs.existsSync(dir)) return filelist;
  fs.readdirSync(dir).forEach(file => {
    const dpath = path.join(dir, file);
    if (fs.statSync(dpath).isDirectory()) {
      filelist = walkSync(dpath, filelist);
    } else {
      if (dpath.endsWith('.tsx') || dpath.endsWith('.ts')) {
        filelist.push(dpath);
      }
    }
  });
  return filelist;
}

const files = [...walkSync(REAL_APP_DIR), ...walkSync(REAL_COMPONENTS_DIR)];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Split content by lines, if a line has "color: Colors.black" but the line or previous line contains button/header patterns, revert it
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('color: Colors.black')) {
      // Find the style key this belongs to
      let j = i;
      let styleKey = '';
      while (j >= 0 && j >= i - 5) {
        if (lines[j].includes(': {')) {
          styleKey = lines[j].split(':')[0].trim();
          break;
        }
        j--;
      }
      
      const isRedBackground = styleKey.toLowerCase().match(/(btn|button|header|badge|chip|status|toggleText|acceptText|declineText|routeText)/);
      if (isRedBackground) {
        lines[i] = lines[i].replace('color: Colors.black', 'color: Colors.white');
      }
    }
  }
  
  content = lines.join('\n');

  // Fix some dark themes left
  content = content.replace(/backgroundColor: '#1a1a2e'/g, "backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4");

  // Force button backgrounds to primary (Red)
  content = content.replace(/backgroundColor:\s*'#28a745'/g, "backgroundColor: Colors.primary"); // Green buttons to red
  content = content.replace(/backgroundColor:\s*'#FF9800'/g, "backgroundColor: Colors.primary"); // Orange buttons to red
  content = content.replace(/backgroundColor:\s*Colors\.blue/g, "backgroundColor: Colors.primary"); // Blue buttons to red
  content = content.replace(/backgroundColor:\s*'rgba\(40,167,69,0\.2\)'/g, "backgroundColor: 'rgba(244,67,54,0.1)'"); // green badge to red badge
  content = content.replace(/color:\s*'#28a745'/g, "color: Colors.primary"); // Green text to primary

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Fixed buttons in', path.basename(file));
  }
});
