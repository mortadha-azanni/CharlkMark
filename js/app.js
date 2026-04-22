// app.js - Handles UI interactions, file uploads, and camera feed
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const imageUpload = document.getElementById('image-upload');
    const btnCamera = document.getElementById('btn-camera');
    const sourcePlaceholder = document.getElementById('source-placeholder');
    const imageDisplay = document.getElementById('image-display');
    const cameraFeed = document.getElementById('camera-feed');
    const btnExtract = document.getElementById('btn-extract');
    
    let cameraStream = null;

    // Handle Image Upload
    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            stopCamera();
            const reader = new FileReader();
            reader.onload = (e) => {
                imageDisplay.src = e.target.result;
                imageDisplay.style.display = 'block';
                sourcePlaceholder.style.display = 'none';
                
                // Enable OCR extraction button
                btnExtract.disabled = false;
            };
            reader.readAsDataURL(file);
        }
    });

    // Handle Camera
    btnCamera.addEventListener('click', async () => {
        try {
            stopCamera();
            imageDisplay.style.display = 'none';
            sourcePlaceholder.style.display = 'none';
            cameraFeed.style.display = 'block';

            cameraStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            cameraFeed.srcObject = cameraStream;
            
            // Enable extract button for taking a snapshot
            btnExtract.disabled = false;
        } catch (err) {
            console.error("Error accessing camera: ", err);
            sourcePlaceholder.innerHTML = `
                <div style="color:var(--danger-color); padding: 1.5rem; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 8px; background: rgba(239, 68, 68, 0.1);">
                    <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-bottom:0.75rem;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    <p style="font-weight: 600; font-size: 1rem;">Camera Access Denied</p>
                    <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem; line-height: 1.4;">Please allow camera permissions in your browser settings to use this feature, or upload a photo manually.</p>
                </div>
            `;
            sourcePlaceholder.style.display = 'block';
        }
    });

    function stopCamera() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraFeed.style.display = 'none';
            cameraStream = null;
        }
    }
    
    // Expose a function to create a snapshot from video feed
    window.getSnapshotFromVideo = () => {
        const canvas = document.createElement('canvas');
        canvas.width = cameraFeed.videoWidth || 640;
        canvas.height = cameraFeed.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(cameraFeed, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/png');
    };
});
