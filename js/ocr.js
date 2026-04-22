// ocr.js - Handles text extraction using Google Gemini API via PHP backend

document.addEventListener('DOMContentLoaded', () => {
    const btnExtract = document.getElementById('btn-extract');
    const imageDisplay = document.getElementById('image-display');
    const cameraFeed = document.getElementById('camera-feed');
    
    const ocrProgressContainer = document.getElementById('ocr-progress');
    const ocrStatus = document.getElementById('ocr-status');
    const ocrProgressFill = document.getElementById('ocr-progress-fill');
    
    const markdownInput = document.getElementById('markdown-input');

    btnExtract.addEventListener('click', async () => {
        let imageSource = null;
        
        // Determine source
        if (imageDisplay.style.display === 'block') {
            imageSource = imageDisplay.src;
        } else if (cameraFeed.style.display === 'block') {
            imageSource = window.getSnapshotFromVideo();
        }

        if (!imageSource) return;

        // UI updates
        btnExtract.disabled = true;
        ocrProgressContainer.style.display = 'block';
        ocrStatus.innerText = 'Calling Gemini AI...';
        ocrProgressFill.style.width = '50%';
        ocrProgressFill.style.background = 'var(--accent-color)';

        try {
            // Ensure the source has a base64 header if it doesn't already
            let base64Data = imageSource;
            
            const response = await fetch('../api/ocr.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ image: base64Data })
            });

            const data = await response.json();
            
            console.log("Backend Response Data:", data);

            if (!response.ok) {
                throw new Error(data.error + " | " + JSON.stringify(data));
            }

            ocrProgressFill.style.width = '100%';

            // Output the extracted text into the text area
            markdownInput.value = data.text;
            
            // Trigger the markdown rendering update manually
            markdownInput.dispatchEvent(new Event('input'));
            
            ocrStatus.innerText = 'Extraction complete!';
            setTimeout(() => {
                ocrProgressContainer.style.display = 'none';
            }, 3000);
            
        } catch (error) {
            console.error(error);
            ocrStatus.innerText = 'Error extracting text. Check console.';
            ocrProgressFill.style.background = 'var(--danger-color)';
        } finally {
            btnExtract.disabled = false;
        }
    });
});
