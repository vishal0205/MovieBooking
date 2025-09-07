// This is a simple script to create placeholder icons
// In a real app, you'd create proper icons using design tools

const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

sizes.forEach(size => {
    canvas.width = size;
    canvas.height = size;
    
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    // Add movie icon (simple text for now)
    ctx.fillStyle = 'white';
    ctx.font = `${size/3}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('🎬', size/2, size/2 + size/10);
    
    // Download the icon (you'd do this manually)
    console.log(`Generated icon for ${size}x${size}`);
});
