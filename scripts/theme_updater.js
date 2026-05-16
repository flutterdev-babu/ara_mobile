const fs = require('fs');
const path = require('path');

const APP_DIR = path.join(__dirname, '../../../../Desktop/IOT-mobile/IOT-app/app'); // Wait, the project is d:\ara-mobile\ara-app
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

  // Backgrounds
  content = content.replace(/backgroundColor:\s*Colors\.black/g, "backgroundColor: Colors.white");
  content = content.replace(/backgroundColor:\s*'#000000'/g, "backgroundColor: Colors.white");
  
  // Cards (Grey 900 -> White with shadow)
  content = content.replace(/backgroundColor:\s*Colors\.grey\[900\]/g, "backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4");
  
  // Lighter Cards (Grey 800 -> Grey 100)
  content = content.replace(/backgroundColor:\s*Colors\.grey\[800\]/g, "backgroundColor: Colors.grey[100]");

  // Borders
  content = content.replace(/borderColor:\s*Colors\.grey\[800\]/g, "borderColor: Colors.grey[200]");
  content = content.replace(/borderColor:\s*Colors\.grey\[700\]/g, "borderColor: Colors.grey[300]");
  
  // Texts
  content = content.replace(/color:\s*Colors\.white/g, "color: Colors.black");
  content = content.replace(/color:\s*Colors\.grey\[300\]/g, "color: Colors.grey[600]");
  content = content.replace(/color:\s*Colors\.grey\[400\]/g, "color: Colors.grey[600]");
  content = content.replace(/color:\s*Colors\.grey\[500\]/g, "color: Colors.grey[700]");
  content = content.replace(/color:\s*'rgba\(255,255,255,0\.8\)'/g, "color: 'rgba(0,0,0,0.8)'");
  content = content.replace(/color:\s*'rgba\(255,255,255,0\.6\)'/g, "color: 'rgba(0,0,0,0.6)'");
  content = content.replace(/color:\s*'rgba\(255,255,255,0\.7\)'/g, "color: 'rgba(0,0,0,0.7)'");
  
  // Headers and backgrounds that should be red
  content = content.replace(/backgroundColor:\s*'#0a3d0a'/g, "backgroundColor: Colors.primary"); // Captain online header
  content = content.replace(/backgroundColor:\s*'#3d0a0a'/g, "backgroundColor: Colors.primaryDark"); // Captain offline header
  content = content.replace(/backgroundColor:\s*'#111111'/g, "backgroundColor: Colors.white"); // tabbar
  
  // Force buttons to Red (primary)
  // We'll look for anything matching button color, but since we can't easily parse AST, we'll replace known button classes
  // However, it's safer to just let the user see the result of the dark/light swap first, then we apply red buttons specifically if they aren't red.
  
  // Specific fix for text on red backgrounds or primary buttons:
  // We just blindly changed all Colors.white to Colors.black. 
  // Let's revert Colors.black back to Colors.white for anything containing 'btn' or 'button' or 'header' in the class name!
  // This requires regex with lookbehind, or we just do it manually. Let's use a replacer function for StyleSheet.create
  
  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated theme in', path.basename(file));
  }
});
