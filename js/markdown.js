// markdown.js - Handles Marked.js markdown preview and exports

// Configure marked to use Highlight.js
marked.setOptions({
    highlight: function(code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
    },
    langPrefix: 'hljs language-'
});

document.addEventListener('DOMContentLoaded', () => {
    const markdownInput = document.getElementById('markdown-input');
    const markdownPreview = document.getElementById('markdown-preview');
    


    // Listen for changes in the text area
    markdownInput.addEventListener('input', () => {
        const rawText = markdownInput.value;
        
        if (rawText.trim() === '') {
            markdownPreview.innerHTML = '<div class="placeholder"><p>Markdown preview will be rendered here.</p></div>';
            return;
        }
        
        // Convert markdown to HTML using Marked.js and sanitize it
        try {
            const rawHtml = marked.parse(rawText);
            const cleanHtml = DOMPurify.sanitize(rawHtml);
            markdownPreview.innerHTML = cleanHtml;
        } catch (e) {
            console.error("Markdown parsing failed: ", e);
        }
    });

    // Trigger an initial render to show the cheat sheet immediately
    markdownInput.dispatchEvent(new Event('input'));

    // Optionally handle generic button clicks for export testing:
    document.getElementById('btn-export-pdf').addEventListener('click', () => {
        const element = document.getElementById('markdown-preview');
        
        // Configure PDF options
        const opt = {
            margin:       10,
            filename:     'chalkmark_notes.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Generate and save the PDF
        html2pdf().set(opt).from(element).save();
    });

    document.getElementById('btn-export-md').addEventListener('click', () => {
        const text = markdownInput.value;
        if(!text) {
            alert('Nothing to export!');
            return;
        }
        const blob = new Blob([text], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'blackboard_notes.md';
        a.click();
        URL.revokeObjectURL(url);
    });

    // Handle Copy to Clipboard
    document.getElementById('btn-copy').addEventListener('click', () => {
        const text = markdownInput.value;
        navigator.clipboard.writeText(text).then(() => {
            const btn = document.getElementById('btn-copy');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Copied!';
            btn.style.color = 'var(--success-color)';
            btn.style.borderColor = 'var(--success-color)';
            
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.color = '';
                btn.style.borderColor = '';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy text to clipboard');
        });
    });
});
