import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

// Aapki Key (Isse safe rakhna)
const API_KEY = "AIzaSyDd7J9mcQ315v4__UPCMena5S9m3qlEbgY";

const genAI = new GoogleGenerativeAI(API_KEY);

const fileInput = document.getElementById('fileInput');
const previewImage = document.getElementById('preview-image');
const uploadPlaceholder = document.getElementById('upload-placeholder');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultCard = document.getElementById('resultCard');
const loadingText = document.getElementById("loadingText");
const resultContent = document.getElementById('resultContent');
const copyBtn = document.getElementById('copyBtn');

let imagePart = null;

fileInput.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
        previewImage.src = reader.result;
        previewImage.style.display = "block";
        uploadPlaceholder.style.display = "none";

        const base64Data = reader.result.split(',')[1];
        imagePart = { inlineData: {data: base64Data, mimeType: file.type }};

        analyzeBtn.classList.add("active");
        analyzeBtn.disabled = false;
        analyzeBtn.innerText = "🔍 Analyze Medicine";
    };
    reader.readAsDataURL(file);
});

analyzeBtn.addEventListener('click', async () => {
    if (!imagePart) return;

    analyzeBtn.disabled = true;
    analyzeBtn.innerText = "Checking...";
    resultCard.style.display = "block";
    loadingText.style.display = "block";
    resultContent.innerHTML = "";

    try {
        // Corrected Line below:
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const prompt = `
        You are an expert AI Doctor. Analyze this medicine image.
        Provide response in simple Hinglish (Hindi + English mix).
        Format the answer strictly like this:
        
        💊 **Naam:** [Medicine Name]
        ✅ **Kaam:** [Iska use kya hai, 1 line mein]
        ⚠️ **Savdhani:** [Side effects ya dhyan rakhne wali baat]
        ⏳ **Dosage:** [Common dosage, e.g., Din mein 2 baar ya Doctor se puchiye]
        
        Keep it short, helpful and accurate. 
        `;

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text();

        loadingText.style.display = "none";
        // Fixed <br> tag below
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
        resultContent.innerHTML = `<p>${formattedText}</p>`;
        analyzeBtn.innerText = "✅ Done";

    } catch (error) {
        console.error(error);
        loadingText.style.display = "none";
        resultContent.innerHTML = `<p style="color:red;">❌ Error: ${error.message}</p>`;
        analyzeBtn.innerText = "❌ Try Again";
        analyzeBtn.disabled = false;
    }
});

window.toggleSound = function() {
    const btn = document.getElementById('speakBtn');

    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        btn.classList.remove("speaking");
        btn.innerText = "🔊 Suno";
    } else {
        const text = document.querySelector('#resultContent').innerText;
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = 'hi-IN';
        speech.rate = 0.9;

        speech.onend = function() {
            btn.classList.remove("speaking");
            btn.innerText = "🔊 Suno";
        };

        window.speechSynthesis.speak(speech);
        btn.classList.add("speaking");
        btn.innerText = "⏹️ Roko";
    }
}

copyBtn.addEventListener('click', () => {
    const text = document.getElementById('resultContent').innerText;

    if (!text) return;

    navigator.clipboard.writeText(text).then(() => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = "✅ Copied!";
        copyBtn.classList.add("copied");

        setTimeout(() => {
            copyBtn.innerText = originalText;
            copyBtn.classList.remove("copied");
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
});
