"use client"
import React, { useState, useCallback, useEffect } from 'react';
import { JSX } from 'react/jsx-runtime';
// Mendeklarasikan tipe global untuk library yang dimuat dari CDN agar tidak error saat kompilasi SSR.
declare global {
    interface Window {
        pdfjsLib: any; // Library PDF.js
        jspdf: {
            jsPDF: any; // Constructor jsPDF dari jsPDF UMD
        };
    }
}
// === TYPE BARU UNTUK PAGES ===
interface TranslatedPage {
    page: number;
    text: string;
}
// Variabel ini hanya untuk penanganan SSR. Referensi aktif akan disimpan di state.
const initialPdfLib = typeof window !== 'undefined' ? window.pdfjsLib : undefined;

const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_API}`;

// Icon Sederhana untuk logo (Contoh: World/Globe)
const WorldIcon = (props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-globe-2">
        <path d="M21.54 15H17a2 2 0 0 0-2 2v4.54"/>
        <path d="M7 3.34V5a3 3 0 0 0 3 3v11a2 2 0 0 1-2 2H2.46"/>
        <path d="M2 12h4a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h4"/>
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/>
    </svg>
);

// Icon untuk Tombol Tukar (Swap)
const SwapIcon = (props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left-right">
        <path d="M8 3 4 7l4 4"/>
        <path d="M20 7H4"/>
        <path d="m16 21 4-4-4-4"/>
        <path d="M4 17h16"/>
    </svg>
);

// Icon untuk Loader (menggunakan Lucide style)
const LoaderIcon = (props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-loader-circle animate-spin">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
);


// --- KUMPULAN TERJEMAHAN UI ---
const UI_TRANSLATIONS = {
    id: {
        app_name_pdf: 'PDF',
        app_name_translate: 'Translate',
        ui_lang: 'Bahasa',
        dev_note: 'Saya membuat ini karena merasa muak pada setiap web yang harus membayar hanya untuk 1 atau 2 pdf yang di translate, dan saya terlalu malas untuk translate manual.',
        dev_note_title: 'Pesan dari Pembuat Aplikasi (Jivi)',
        dev_note_caption: '— Jivi, Developer',
        page_title: 'Penerjemah PDF Otomatis Berbasis AI Gratis',
        page_desc: 'Terjemahkan dokumen PDF (maksimal 5 halaman) antara berbagai bahasa dengan akurasi tinggi, didukung wawasan dokumen AI.',
        section_header: 'Pilih File & Arah Terjemahan',
        label_file: '1. Pilih Dokumen PDF',
        label_source: '2. Bahasa Sumber',
        label_target: '3. Bahasa Tujuan',
        button_translate_start: 'Mulai Terjemahkan',
        button_translate_loading: 'Menerjemahkan...',
        button_download: 'Unduh TXT',
        button_download_pdf: 'Unduh PDF',
        preview_header: 'Pratinjau PDF Terjemahan (Simulasi)',
        page_header: 'Halaman',
        page_translated_lang: '(Bahasa Diterjemahkan)',
        footer_note: '*Web ini dalam tahap pengembangan, harap sabar untuk update fitur. (Silahkan kirim pesan ke jivirasgal@gmail.com untuk saran.',
        footer_copyright: 'Dibuat menggunakan React, Tailwind CSS, dan Gemini API.',
        msg_lib_wait_title: 'Mohon Tunggu:',
        msg_lib_wait_desc: 'Library pemrosesan PDF sedang dimuat. Harap tunggu sebelum mengunggah file.',
        msg_lib_not_ready: 'Library PDF belum siap. Harap tunggu sebentar.',
        msg_file_select: 'Pilih file PDF terlebih dahulu.',
        msg_same_lang: 'Bahasa Sumber dan Tujuan tidak boleh sama.',
        msg_extracting: 'Langkah 1/3: Mengekstrak teks dari PDF...',
        msg_translating: 'Langkah 2/3: Menerjemahkan halaman',
        msg_translation_done: 'Terjemahan selesai!',
        msg_download_none: 'Tidak ada terjemahan untuk diunduh.',
        msg_download_success: 'File terjemahan berhasil diunduh.',
        msg_download_pdf_none: 'Tidak ada terjemahan untuk diunduh sebagai PDF.',
        msg_download_pdf_success: 'PDF Terjemahan berhasil diunduh!',
        msg_swap_success: 'Arah terjemahan ditukar:',
        msg_warning_long_doc: 'Peringatan: Dokumen sangat panjang. Hanya 5 halaman pertama yang akan diterjemahkan.',
        placeholder_loading: 'Sedang Menerjemahkan...',
        placeholder_waiting: 'Menunggu hasil terjemahan.',
        error_fatal: 'Kesalahan: Gagal menyelesaikan terjemahan.',
        insight_header: 'Wawasan AI dari Dokumen',
        summary_title: 'Ringkasan Cepat ✨',
        terms_title: 'Istilah Kunci (Glossary) ✨',
        placeholder_generating: 'Langkah 3/3: Sedang membuat wawasan AI...',
        insight_summary_default: 'Ringkasan belum tersedia.',
        insight_terms_default: 'Istilah kunci belum tersedia.',
        error_insight_api: 'Gagal membuat wawasan AI: ',
        msg_jspdf_wait_title: 'Menunggu Library:',
        msg_jspdf_wait_desc: 'Library pembuatan PDF sedang dimuat. Mohon tunggu sebentar.',
    },
    en: {
        app_name_pdf: 'PDF',
        app_name_translate: 'Translator',
        ui_lang: 'Language',
        dev_note: 'I created this because I was fed up with every website that charging money just to translate 1 or 2 PDFs, and I was too lazy to translate manually.',
        dev_note_title: 'Message from the App Creator (Jivi)',
        dev_note_caption: '— Jivi, Developer',
        page_title: 'Free AI-Powered Automatic PDF Translator',
        page_desc: 'Translate PDF documents (max 5 pages) between various languages with high accuracy, powered by AI document insights.',
        section_header: 'Select File & Translation Direction',
        label_file: '1. Select PDF Document',
        label_source: '2. Source Lang',
        label_target: '3. Target Lang',
        button_translate_start: 'Start Translation',
        button_translate_loading: 'Translating...',
        button_download: 'Download TXT',
        button_download_pdf: 'Download PDF',
        preview_header: 'Translated PDF Preview (Simulation)',
        page_header: 'Page',
        page_translated_lang: '(Translated Language)',
        footer_note: '*This website is under development, please be patient for feature updates. (Please send a message to jivirasgal@gmail.com for suggestions.)',
        footer_copyright: 'Built using React, Tailwind CSS, and the Gemini API.',
        msg_lib_wait_title: 'Please Wait:',
        msg_lib_wait_desc: 'PDF processing library is loading. Please wait before uploading a file.',
        msg_lib_not_ready: 'PDF library is not ready. Please wait a moment.',
        msg_file_select: 'Select a PDF file first.',
        msg_same_lang: 'Source and Target Languages cannot be the same.',
        msg_extracting: 'Step 1/3: Extracting text from PDF...',
        msg_translating: 'Langkah 2/3: Menerjemahkan halaman',
        msg_translation_done: 'Translation complete!',
        msg_download_none: 'No translation to download.',
        msg_download_success: 'Translation file downloaded successfully.',
        msg_download_pdf_none: 'No translation available to download as PDF.',
        msg_download_pdf_success: 'Translated PDF downloaded successfully!',
        msg_swap_success: 'Translation direction swapped:',
        msg_warning_long_doc: 'Warning: Document is very long. Only the first 5 pages will be translated.',
        placeholder_loading: 'Translating...',
        placeholder_waiting: 'Waiting for translation results.',
        error_fatal: 'Error: Failed to complete translation.',
        insight_header: 'AI Insights from Document',
        summary_title: 'Quick Summary ✨',
        terms_title: 'Key Terms (Glossary) ✨',
        placeholder_generating: 'Step 3/3: Generating AI insights...',
        insight_summary_default: 'Summary not available.',
        insight_terms_default: 'Key terms not available.',
        error_insight_api: 'Failed to create AI insights: ',
        msg_jspdf_wait_title: 'Awaiting Library:',
        msg_jspdf_wait_desc: 'PDF Generation library is loading. Please wait a moment.',
    }
};
// --- AKHIR KUMPULAN TERJEMAHAN UI ---

// Pilihan Bahasa Tujuan
const LANGUAGES = [
    { code: 'id', name: 'Indonesian' },
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
];

const App = () => {
    // --- STATE BAHASA UI ---
        type UILangKey = 'id' | 'en';
     const [uiLang, setUiLang] = useState<UILangKey>('id'); 
    const t = UI_TRANSLATIONS[uiLang]; // Alias untuk teks terjemahan
    // --- AKHIR STATE BAHASA UI ---

    const [sourceLang, setSourceLang] = useState('id'); 
    const [targetLang, setTargetLang] = useState('en'); 
    
    const [file, setFile] = useState<File | null>(null);
   const [translatedPages, setTranslatedPages] = useState<TranslatedPage[]>([]);[{page: 1, text: '...'}]
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', isError: false, show: false });
    
    // PERBAIKAN: Gunakan state untuk menyimpan referensi pdfjsLib
    const [pdfLib, setPdfLib] = useState(initialPdfLib); 
    const [isPdfLibReady, setIsPdfLibReady] = useState(!!initialPdfLib); // State baru untuk kesiapan PDF.js
    
    // --- STATE BARU UNTUK JSPDF (PDF GENERATION) ---
    const [jspdfLib, setJspdfLib] = useState<any | null>(null);
    const [isJspdfLibReady, setIsJspdfLibReady] = useState(false);
    
    // --- STATE BARU UNTUK WAWASAN AI ---
    const [summary, setSummary] = useState('');
    const [keyTerms, setKeyTerms] = useState([]);
    const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
    // --- AKHIR STATE WAWASAN AI ---

    // Fungsi untuk menampilkan pesan status/error
    const showMessage = useCallback((text: any, isError = false) => {
        setMessage({ text, isError, show: true });
        // Jangan hapus pesan jika sedang loading, karena pesan itu penting untuk loader
        if (!isLoading) {
            setTimeout(() => setMessage(prev => ({ ...prev, show: false })), 5000);
        }
    }, [isLoading]);
    
    // Inisialisasi PDF.js & jsPDF setelah komponen terpasang (mounted)
    useEffect(() => {
        if (typeof window === 'undefined') return; 
        const PDF_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.js';
        const WORKER_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.js';
        const JSPDF_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

        // --- 1. PDF.js INIT ---
        const checkAndInitPdfJs = () => {
            if (window.pdfjsLib) {
                setPdfLib(window.pdfjsLib); 
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_CDN_URL;
                setIsPdfLibReady(true);
                return true;
            }
            return false;
        };

        // --- 2. jsPDF INIT ---
        const checkAndInitJsPdf = () => {
            // jsPDF UMD module attaches itself to window.jspdf
            if (window.jspdf && window.jspdf.jsPDF) { 
                setJspdfLib(window.jspdf.jsPDF); // Store the constructor function
                setIsJspdfLibReady(true);
                return true;
            }
            return false;
        };

        // Load PDF.js
        if (!checkAndInitPdfJs()) {
            const scriptPdf = document.createElement('script');
            scriptPdf.src = PDF_CDN_URL;
            scriptPdf.async = true;
            scriptPdf.onload = () => {
                setTimeout(() => { if (!checkAndInitPdfJs()) showMessage("Error: PDF.js loaded but object not found.", true); }, 100);
            };
            document.head.appendChild(scriptPdf);
        }

        // Load jsPDF
        if (!checkAndInitJsPdf()) {
            showMessage(t.msg_jspdf_wait_desc, false);
            const scriptJsPdf = document.createElement('script');
            scriptJsPdf.src = JSPDF_CDN_URL;
            scriptJsPdf.async = true;
            scriptJsPdf.onload = () => {
                setTimeout(() => { if (!checkAndInitJsPdf()) showMessage("Error: jsPDF loaded but object not found.", true); }, 100);
            };
            document.head.appendChild(scriptJsPdf);
        }

    }, [showMessage, t]); 

    // ----------------------------------------------------------------------
    // LOGIC INTI: EKSTRAKSI & TERJEMAHAN
    // ----------------------------------------------------------------------

    // Mengambil teks PDF, dibagi per halaman
    const extractTextPageByPage = useCallback(async (pdfFile: { arrayBuffer: () => any; }) => {
        // PERBAIKAN: Menggunakan pdfLib dari state
        if (!isPdfLibReady || !pdfLib) throw new Error("PDF.js library is not loaded.");
        
        const arrayBuffer = await pdfFile.arrayBuffer();
        const loadingTask = pdfLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        const pages = [];
        const maxPages = Math.min(pdf.numPages, 5); // Batasi maks 5 halaman
        
        for (let i = 1; i <= maxPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: { str: any; }) => item.str).join(' ');
            pages.push({ page: i, text: pageText.trim() });
        }

        if (pdf.numPages > 5) {
            showMessage(`${t.msg_warning_long_doc}`, false);
        }
        
        return pages;
    }, [showMessage, isPdfLibReady, pdfLib, t]); // Tambahkan pdfLib ke dependencies

    // Memanggil Gemini API untuk terjemahan
    const translateText = useCallback(async (text: any, sourceLangName: any, targetLangName: any) => {
        if (!text) return "";

        // PERBAIKAN KRUSIAL: Minta Gemini menggunakan format Markdown untuk mempertahankan struktur (untuk CV, dll.)
        const systemPrompt = `You are a professional document translator. Translate the following text from ${sourceLangName} to ${targetLangName}. 
        IMPORTANT: Preserve the document's structure, headings, and lists using Markdown formatting (like #, ##, and list markers - or *). 
        Use the original document structure as closely as possible. Do not add any introductory or concluding sentences. Only output the translated content.`;
        
        const userQuery = `Text to translate:\n\n${text}`;

        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };

        const MAX_RETRIES = 3;
        for (let i = 0; i < MAX_RETRIES; i++) {
            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.status === 429 && i < MAX_RETRIES - 1) {
                    const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue; 
                }
                
                if (!response.ok) {
                    throw new Error(`API Error: ${response.status} ${response.statusText}`);
                }

                const result = await response.json();
                const translated = result.candidates?.[0]?.content?.parts?.[0]?.text;
                
                if (translated) {
                    return translated;
                } else {
                    return "Translation failed to retrieve.";
                }

            } catch (error: unknown) {
                console.error('Error during API call:', error);
                if (i === MAX_RETRIES - 1) throw error;
            }
        }
        return "Failed to translate after multiple retries.";
    }, []);

    // --- FITUR BARU: GENERATE WAWASAN AI (SUMMARY & KEY TERMS) ---
    const generateAIInsights = useCallback(async (text: any) => {
        setIsGeneratingInsights(true);
        setSummary('');
        setKeyTerms([]);

        const insightPrompt = `Analyze the following translated document text and perform two tasks: 
1. Create a concise, five-sentence summary. 
2. Extract the 5 most important technical or conceptual key terms (words or short phrases). 
Output the results in a strict JSON format: {"summary": "your summary text", "key_terms": ["term 1", "term 2", "term 3", "term 4", "term 5"]}.

Document Text: """${text}"""`;

        const payload = {
            contents: [{ parts: [{ text: insightPrompt }] }],
            // Meminta output dalam format JSON terstruktur
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "OBJECT",
                    properties: {
                        "summary": { "type": "STRING", description: "A concise, five-sentence summary." },
                        "key_terms": {
                            "type": "ARRAY",
                            description: "An array of up to 5 key terms.",
                            items: { "type": "STRING" }
                        }
                    },
                    "propertyOrdering": ["summary", "key_terms"]
                }
            },
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            const jsonText = result.candidates?.[0]?.content?.parts?.[0]?.text;

            if (jsonText) {
                const insights = JSON.parse(jsonText);
                setSummary(insights.summary || '');
                setKeyTerms(insights.key_terms || []);
                showMessage(t.ui_lang === 'id' ? 'Wawasan AI berhasil dibuat!' : 'AI insights generated successfully!', false);
            } else {
                showMessage(t.ui_lang === 'id' ? 'Gagal mendapatkan wawasan AI.' : 'Failed to retrieve AI insights.', true);
            }
        } catch (error: unknown) {
        console.error('Error generating AI insights:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        showMessage(`${t.error_insight_api} ${errorMessage}`, true);
        } finally {
            setIsGeneratingInsights(false);
        }
    }, [showMessage, t]);
    // --- AKHIR GENERATE WAWASAN AI ---

    // Handler untuk menukar bahasa sumber dan tujuan
    const handleSwap = useCallback(() => {
        if (isLoading) return;
        setSourceLang(targetLang);
        setTargetLang(sourceLang);
        showMessage(`${t.msg_swap_success} ${LANGUAGES.find(l => l.code === targetLang)?.name} -> ${LANGUAGES.find(l => l.code === sourceLang)?.name}`, false);
    }, [sourceLang, targetLang, isLoading, showMessage, t]);

    // Handler utama untuk proses terjemahan
    const handleTranslation = useCallback(async () => {
        setTranslatedPages([]);
        setSummary(''); // Clear previous insights
        setKeyTerms([]); // Clear previous insights
        setMessage({ text: '', isError: false, show: false });

        if (!isPdfLibReady) {
            showMessage(t.msg_lib_not_ready, true);
            return;
        }

        if (!file) {
            showMessage(t.msg_file_select, true);
            return;
        }
        
        if (sourceLang === targetLang) {
            showMessage(t.msg_same_lang, true);
            return;
        }

        setIsLoading(true);
        const sourceLangName = LANGUAGES.find(l => l.code === sourceLang)?.name || 'Unknown';
        const targetLangName = LANGUAGES.find(l => l.code === targetLang)?.name || 'Unknown';

        let translatedResults: TranslatedPage[] = [];

        try {
            // 1. Ekstraksi Teks dari PDF
            showMessage(`${t.msg_extracting}`, false);
            const sourcePages = await extractTextPageByPage(file);
            
            // 2. Terjemahan Halaman demi Halaman
            for (let i = 0; i < sourcePages.length; i++) {
                const page = sourcePages[i];
                showMessage(`${t.msg_translating} ${i + 1} ${t.ui_lang === 'id' ? 'dari' : 'of'} ${sourcePages.length} ${t.ui_lang === 'id' ? 'dari' : 'from'} ${sourceLangName} ${t.ui_lang === 'id' ? 'ke' : 'to'} ${targetLangName}...`, false);
                
                const translatedText = await translateText(page.text, sourceLangName, targetLangName);
                translatedResults.push({ page: page.page, text: translatedText });
                
                setTranslatedPages([...translatedResults]); // Update UI secara real-time
                await new Promise(resolve => setTimeout(resolve, 500)); 
            }
            
            showMessage(t.msg_translation_done, false);

            // 3. Generate Insights setelah Terjemahan Selesai
            if (translatedResults.length > 0) {
                const fullTranslatedText = translatedResults.map(p => p.text).join('\n\n');
                await generateAIInsights(fullTranslatedText); 
            }

        } catch (error: unknown) {
            console.error("Terjadi kesalahan fatal:", error);
            showMessage(`${t.error_fatal} (${error instanceof Error ? error.message : ''})`, true);
        } finally {
            setIsLoading(false);
            // Hapus pesan singkat setelah selesai, jika bukan error
            if (!message.isError) {
                 setTimeout(() => setMessage(prev => ({ ...prev, show: false })), 5000);
            }
        }
    }, [file, sourceLang, targetLang, extractTextPageByPage, translateText, generateAIInsights, showMessage, isPdfLibReady, t]);

    // Handle unduhan file TXT
    const handleDownloadTXT = () => {
        if (translatedPages.length === 0) {
            showMessage(t.msg_download_none, true);
            return;
        }

        const targetLangName = LANGUAGES.find(l => l.code === targetLang)?.name || 'English';
        
        let content = `--- Translation to ${targetLangName} (Generated by AI PDF Translator) ---\n\n`;
        
        // Tambahkan Ringkasan dan Istilah Kunci ke file unduhan
        if (summary) {
            content += `\n\n--- Quick Summary ---\n${summary}\n`;
        }
        if (keyTerms.length > 0) {
            content += `\n\n--- Key Terms ---\n${keyTerms.join('\n')}\n`;
        }

        content += `\n\n--- Page-by-Page Translation ---\n`;
        translatedPages.forEach(p => {
            content += `\n\n--- Page ${p.page} ---\n`;
            content += p.text;
        });

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Translated_PDF_Insights_${targetLang}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showMessage(t.msg_download_success, false);
    };

    // --- LOGIC BARU: HANDLE DOWNLOAD PDF (PURE TRANSLATION DENGAN MARKDOWN PARSING) ---
    const handleDownloadPDF = useCallback(() => {
        if (translatedPages.length === 0) {
            showMessage(t.msg_download_pdf_none, true);
            return;
        }
        if (!isJspdfLibReady || !jspdfLib) {
            showMessage(t.ui_lang === 'id' ? 'Library pembuatan PDF belum siap.' : 'PDF Generation library is not ready.', true);
            return;
        }

        const jsPDFConstructor = jspdfLib; 
        const doc = new jsPDFConstructor('p', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        let y = 20; // Initial Y position
        const margin = 20;
        const lineSpacing = 6;
        const indent = 10;
        const maxTextWidth = pageWidth - 2 * margin;
        
        // Helper function to draw text based on detected style
        const drawStructuredText = (line: string) => {
            let size = 12;
            let style = 'normal';
            let x = margin;
            let text = line.trim();
            let color = '#000000';
            let spacing = lineSpacing;
            
            // 1. Cek Heading Level 1 (H1)
            if (text.startsWith('# ')) {
                size = 18;
                style = 'bold';
                text = text.substring(2).trim();
                y += 5; // Extra space before H1
                color = '#4f46e5'; // Indigo
                spacing = 8;
            } 
            // 2. Cek Heading Level 2 (H2)
            else if (text.startsWith('## ')) {
                size = 14;
                style = 'bold';
                text = text.substring(3).trim();
                y += 3; // Extra space before H2
                color = '#1f2937'; // Dark Gray
                spacing = 7;
            } 
            // 3. Cek List Items (Bulleted List)
            else if (text.startsWith('- ') || text.startsWith('* ')) {
                x = margin + indent;
                text = `• ${text.substring(2).trim()}`; // Use bullet point symbol
                size = 11;
                spacing = 5;
            }
            
            doc.setFontSize(size);
            doc.setTextColor(color);
            doc.setFont(doc.getFont().fontName, style);
            
            const lines = doc.splitTextToSize(text, maxTextWidth - (x - margin));

            for (const textLine of lines) {
                if (y > pageHeight - margin) {
                    doc.addPage();
                    y = margin;
                }
                doc.text(textLine, x, y);
                y += spacing;
            }
            
            doc.setFont(doc.getFont().fontName, 'normal'); // Reset font style
            return spacing;
        };

        // --- PURE TRANSLATION START ---
        
        // --- Terjemahan Per Halaman ---
        translatedPages.forEach((p) => {
            
            // JIKA HALAMAN BUKAN YANG PERTAMA, TAMBAHKAN HALAMAN BARU
            if (p.page > 1) {
                 doc.addPage();
                 y = margin;
            } else {
                 // Set posisi awal halaman pertama
                 y = margin;
            }
            
            // Masukkan teks halaman
            const contentLines = p.text.split('\n').filter(line => line.trim() !== '');

            contentLines.forEach((line: string) => {
                const spacingUsed = drawStructuredText(line.trim());
                // Add extra gap after headings (H1/H2)
                if (line.trim().startsWith('#')) {
                    y += 3;
                }
            });
            y += lineSpacing; // Spasi antar halaman
        });

        doc.save(`Translated_Document_Structured_Pure_${targetLang}.pdf`);
        showMessage(t.msg_download_pdf_success, false);
    }, [translatedPages, isJspdfLibReady, jspdfLib, showMessage, targetLang, t]);
    // --- AKHIR LOGIC BARU: HANDLE DOWNLOAD PDF ---

    // ----------------------------------------------------------------------
    // KOMPONEN LOADER UTAMA
    // ----------------------------------------------------------------------
    const FullPageLoader = ({ messageText, isVisible }: { messageText: string; isVisible: boolean }) => {
        if (!isVisible) return null;

        // Mendapatkan status utama dari pesan (misal: "Langkah 1/3" atau "Menerjemahkan")
        const mainStatus = messageText.split(':')[0].split(',')[0];

        return (
            <div className="fixed inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center z-50 transition-opacity duration-300">
                <div className="relative p-12 bg-indigo-50 rounded-xl shadow-2xl border-4 border-indigo-200 text-center">
                    {/* Large Spinner Animation */}
                    <div className="flex justify-center mb-6">
                        <LoaderIcon className="w-16 h-16 text-indigo-600"/> 
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                         {mainStatus}
                    </h3>
                    <p className="text-lg font-medium text-indigo-600 animate-pulse px-4">
                        {messageText}
                    </p>
                    <p className="text-sm text-gray-500 mt-4">
                        {t.ui_lang === 'id' ? 'Proses ini mungkin memakan waktu beberapa detik per halaman.' : 'This process may take a few seconds per page.'}
                    </p>
                </div>
            </div>
        );
    };


    // ----------------------------------------------------------------------
    // UI COMPONENTS
    // ----------------------------------------------------------------------

    const Header = () => (
        <nav className="bg-white shadow-md sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <a href="#" className="flex items-center space-x-2 text-2xl font-bold text-indigo-700">
                        <WorldIcon className="w-7 h-7 text-indigo-500"/>
                        <span className="text-gray-900">{t.app_name_pdf}</span><span className="text-indigo-600">{t.app_name_translate}</span>
                    </a>
                    
                    <div className="flex items-center space-x-4 text-gray-600 font-medium">
                        {/* Tombol Pengganti Bahasa UI */}
                        <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold">{t.ui_lang}:</span>
                            <button
                                onClick={() => setUiLang(uiLang === 'id' ? 'en' : 'id')}
                                className="px-3 py-1 rounded-full text-xs font-bold transition duration-150 border-2"
                                style={{
                                    borderColor: '#6366f1',
                                    color: uiLang === 'id' ? '#6366f1' : '#1f2937',
                                    backgroundColor: uiLang === 'id' ? '#e0e7ff' : '#f9fafb'
                                }}
                            >
                                {uiLang === 'id' ? 'ID' : 'EN'}
                            </button>
                        </div>

                        {/* Tombol Unduh (Desktop) */}
                        <div className='hidden md:flex space-x-2'>
                            <button 
                                onClick={handleDownloadPDF}
                                disabled={translatedPages.length === 0 || !isJspdfLibReady}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition duration-150 ${
                                    translatedPages.length > 0 && !isLoading && isJspdfLibReady
                                        ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg' 
                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                {t.button_download_pdf}
                            </button>
                            <button 
                                onClick={handleDownloadTXT}
                                disabled={translatedPages.length === 0}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition duration-150 ${
                                    translatedPages.length > 0 && !isLoading 
                                        ? 'bg-green-500 text-white hover:bg-green-600 shadow-lg' 
                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                {t.button_download}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );

    const MessageAlert = () => {
        // HANYA tampilkan alert jika TIDAK sedang loading, karena pesan saat loading ditampilkan di FullPageLoader
        if (!message.show || isLoading) return null;
        
        // Tambahkan peringatan khusus jika jsPDF belum siap saat halaman dimuat
        if (!isJspdfLibReady && message.text === t.msg_jspdf_wait_desc) {
            return (
                <div className={`p-4 mt-4 rounded-xl text-sm bg-yellow-100 text-yellow-700 border border-yellow-300 shadow-md`} role="alert">
                    {t.msg_jspdf_wait_title} {t.msg_jspdf_wait_desc}
                </div>
            );
        }

        return (
            <div className={`p-4 mt-4 rounded-xl text-sm transition-opacity duration-300 ${message.isError ? 'bg-red-100 text-red-700 border border-red-300 shadow-md' : 'bg-blue-100 text-blue-700 border border-blue-300 shadow-md'}`} role="alert">
                {message.text}
            </div>
        );
    };

    type PreviewPageProps = {
        pageNum: number;
        text?: string | null;
    };

    const PreviewPage: React.FC<PreviewPageProps> = ({ pageNum, text }) => (
        <div className="bg-white border border-gray-300 rounded-lg shadow-xl p-8 mb-6 transition duration-300 hover:shadow-2xl">
            <h3 className="text-lg font-bold text-gray-700 mb-3 border-b pb-1">
                {t.page_header} {pageNum} {t.page_translated_lang}
            </h3>
            {/* Tampilkan teks dengan mempertahankan baris baru dan Markdown */}
            <div className="whitespace-pre-wrap text-gray-800 text-sm leading-relaxed">
                {text ? (
                     <p className="markdown-display" dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, '<br/>') }} />
                ) : (
                    <span className="italic text-gray-500">
                        {t.placeholder_waiting}
                    </span>
                )}
            </div>
        </div>
    );

    // --- KOMPONEN WAWASAN AI BARU ---
    const AIInsightsSection = () => {
        // Tampilkan hanya jika ada hasil terjemahan atau sedang dalam proses pembuatan wawasan
        if (translatedPages.length === 0 && !isGeneratingInsights && !summary) return null;

        const contentVisible = !isGeneratingInsights && (summary || keyTerms.length > 0);

        return (
            <div className="mt-12 mb-12 bg-white p-8 rounded-xl shadow-2xl border border-purple-100/50">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center border-b pb-2">
                    {t.insight_header}
                </h2>

                {isGeneratingInsights ? (
                     <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-lg">
                        <div className="spinner-lg mb-4 border-indigo-500/50 border-t-indigo-500" style={{ width: '32px', height: '32px' }}></div>
                        <p className="text-lg text-indigo-700 font-semibold">{t.placeholder_generating}</p>
                     </div>
                ) : contentVisible ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        
                        {/* Ringkasan */}
                        <div className="lg:col-span-2 p-6 bg-indigo-50 rounded-lg shadow-inner">
                            <h3 className="text-xl font-bold text-indigo-800 mb-3 flex items-center">
                                {t.summary_title}
                            </h3>
                            <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                                {summary || t.insight_summary_default}
                            </p>
                        </div>

                        {/* Istilah Kunci */}
                        <div className="lg:col-span-1 p-6 bg-purple-50 rounded-lg shadow-inner">
                            <h3 className="text-xl font-bold text-purple-800 mb-3 flex items-center">
                                {t.terms_title}
                            </h3>
                            <ul className="list-disc list-inside space-y-2 text-gray-800">
                                {keyTerms.length > 0 ? (
                                    keyTerms.map((term, index) => (
                                        <li key={index} className="font-medium text-sm">
                                            {term}
                                        </li>
                                    ))
                                ) : (
                                    <li className="text-gray-500 italic text-sm">{t.insight_terms_default}</li>
                                )}
                            </ul>
                        </div>
                    </div>
                ) : null}
            </div>
        );
    };
    // --- AKHIR KOMPONEN WAWASAN AI BARU ---

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            {/* LOADER OVERLAY */}
            <FullPageLoader messageText={message.text} isVisible={isLoading || isGeneratingInsights} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                
                {/* HERO SECTION - Tampilan Utama Landing Page */}
                <section className="text-center mb-16 pt-10">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-12 rounded-3xl shadow-2xl">
                        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
                            {t.page_title.split('AI').map((part, index) => (
                                <React.Fragment key={index}>
                                    {part}
                                    {index < t.page_title.split('AI').length - 1 && <span className="text-indigo-700">AI</span>}
                                </React.Fragment>
                            ))}
                        </h1>
                        <p className="text-lg text-gray-600 mt-4 max-w-3xl mx-auto">
                            {t.page_desc}
                        </p>
                    </div>
                </section>
                
                {/* Bagian Input dan Kontrol */}
                <div className="bg-white p-8 rounded-xl shadow-2xl mb-12 border border-indigo-100/50">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">{t.section_header}</h2>

                    {/* Pesan Kesiapan Library */}
                    {!isPdfLibReady && (
                        <div className="bg-yellow-100 text-yellow-800 p-4 rounded-lg mb-4 text-center border border-yellow-300">
                            <p className="font-semibold">{t.msg_lib_wait_title}</p>
                            <p className="text-sm">{t.msg_lib_wait_desc}</p>
                        </div>
                    )}
                    
                    <div className="flex flex-col md:flex-row items-end gap-6">
                        
                        {/* Kolom 1: Unggah File */}
                        <div className="flex-grow w-full">
                            <label htmlFor="pdfFile" className="block text-sm font-medium text-gray-700 mb-1">
                                {t.label_file}
                            </label>
                            <input 
                                type="file" 
                                id="pdfFile" 
                                accept="application/pdf" 
                                 onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                    // PERBAIKAN: Menambahkan pengecekan null/undefined
                                    if (e.target.files && e.target.files.length > 0) {
                                        setFile(e.target.files[0]);
                                    } else {
                                        setFile(null);
                                    }
                                }}
                                disabled={!isPdfLibReady}
                                className={`block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded-lg file:border-0
                                    file:text-sm file:font-semibold
                                    file:bg-indigo-100 file:text-indigo-700
                                    hover:file:bg-indigo-200 cursor-pointer transition duration-150 ease-in-out
                                    ${!isPdfLibReady ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            />
                            {file && <p className="mt-1 text-xs text-gray-500">{t.ui_lang === 'id' ? 'File Terpilih' : 'Selected File'}: {file.name}</p>}
                        </div>
                        
                        {/* Kolom 2: Pilih Bahasa Sumber */}
                        <div className="w-full md:w-56">
                            <label htmlFor="sourceLang" className="block text-sm font-medium text-gray-700 mb-1">
                                {t.label_source}
                            </label>
                            <select 
                                id="sourceLang"
                                value={sourceLang}
                                onChange={(e) => setSourceLang(e.target.value)}
                                disabled={!isPdfLibReady || isLoading}
                                className={`block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-800
                                    ${!isPdfLibReady || isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                {LANGUAGES.map(lang => (
                                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Kolom 3: Tombol Tukar */}
                        <div className="w-full md:w-16 flex justify-center items-center h-10 md:h-12">
                            <button
                                onClick={handleSwap}
                                disabled={isLoading || !isPdfLibReady}
                                title={t.ui_lang === 'id' ? "Tukar Bahasa Sumber dan Tujuan" : "Swap Source and Target Languages"}
                                className={`p-3 rounded-full text-white transition duration-200 shadow-md ${
                                    isLoading || !isPdfLibReady
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-indigo-500 hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50'
                                }`}
                            >
                                <SwapIcon className="w-5 h-5" />
                            </button>
                        </div>
                        
                        {/* Kolom 4: Pilih Bahasa Tujuan */}
                        <div className="w-full md:w-56">
                            <label htmlFor="targetLang" className="block text-sm font-medium text-gray-700 mb-1">
                                {t.label_target}
                            </label>
                            <select 
                                id="targetLang"
                                value={targetLang}
                                onChange={(e) => setTargetLang(e.target.value)}
                                disabled={!isPdfLibReady || isLoading}
                                className={`block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-800
                                    ${!isPdfLibReady || isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                {LANGUAGES.map(lang => (
                                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Kolom 5: Tombol Proses */}
                        <button 
                            onClick={handleTranslation} 
                            disabled={isLoading || !file || !isPdfLibReady || sourceLang === targetLang}
                            className={`w-full md:w-48 flex items-center justify-center px-6 py-3 text-base font-semibold rounded-lg text-white transition duration-200 ease-in-out shadow-lg transform hover:scale-[1.01] ${
                                isLoading || !file || !isPdfLibReady || sourceLang === targetLang
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50'
                            }`}
                        >
                            <span id="buttonText">{isLoading ? t.button_translate_loading : t.button_translate_start}</span>
                        </button>
                    </div>
                    
                    <MessageAlert />
                </div>

                {/* Bagian Wawasan AI Baru */}
                <AIInsightsSection />

                {/* Bagian Pratinjau Terjemahan */}
                {translatedPages.length > 0 && (
                    <div className="mt-10">
                        <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-2">
                            {t.preview_header}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {translatedPages.map(p => (
                                <PreviewPage key={p.page} pageNum={p.page} text={p.text} />
                            ))}
                        </div>

                         {/* Tombol Unduh di Bagian Bawah Preview */}
                        <div className="text-center mt-8 space-y-4">
                            <div className='flex justify-center space-x-4'>
                                <button 
                                    onClick={handleDownloadPDF}
                                    disabled={!isJspdfLibReady}
                                    className={`px-8 py-3 bg-blue-600 text-white font-semibold rounded-full shadow-lg hover:bg-blue-700 transition duration-300 flex items-center justify-center mx-auto ${!isJspdfLibReady ? 'opacity-60 cursor-not-allowed' : ''}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18V12"/><path d="M9 15h6"/></svg>
                                    {t.button_download_pdf}
                                </button>

                                <button 
                                    onClick={handleDownloadTXT}
                                    className="px-8 py-3 bg-green-600 text-white font-semibold rounded-full shadow-lg hover:bg-green-700 transition duration-300 flex items-center justify-center mx-auto"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                    {t.button_download}
                                </button>
                            </div>
                            
                            <p className="text-sm text-gray-500 mt-3">
                                {t.footer_note}
                            </p>
                        </div>

                    </div>
                )}
                
                {/* --- BAGIAN DEVELOPER'S NOTE (DIPINDAH KE BAWAH) --- */}
                <div className="max-w-4xl mx-auto mt-20 mb-10">
                    <div className="bg-white p-8 sm:p-10 rounded-xl shadow-2xl border-t-4 border-indigo-500 text-center">
                        {/* Foto Profil (Placeholder) */}
                        <img
                            src="/jivi.jpg"
                            alt="Foto Pembuat Aplikasi"
                            className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-indigo-100 shadow-xl"
                        />
                        {/* <h3 className="text-2xl font-bold text-gray-900 mb-3">
                            {t.dev_note_title}
                        </h3> */}
                        <p className="text-lg font-medium text-gray-700 italic leading-relaxed px-4 sm:px-12">
                            "{t.dev_note}"
                        </p>
                        <p className="mt-4 text-sm text-indigo-600 font-semibold mb-6">
                            {t.dev_note_caption}
                        </p>

                        {/* === DONATION BUTTON INTEGRATION === */}
                        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col items-center">
                            <style dangerouslySetInnerHTML={{__html: `
                                .pp-PB7D25DMHPSWL{
                                    text-align:center;
                                    border:none;
                                    border-radius:0.25rem;
                                    min-width:11.625rem;
                                    padding:0 2rem;
                                    height:2.625rem;
                                    font-weight:bold;
                                    background-color:#FFD140; /* PayPal Yellow */
                                    color:#000000;
                                    font-family:"Helvetica Neue",Arial,sans-serif;
                                    font-size:1rem;
                                    line-height:1.25rem;
                                    cursor:pointer;
                                    transition: background-color 0.2s;
                                }
                                .pp-PB7D25DMHPSWL:hover {
                                    background-color: #f0c330; /* Slightly darker yellow on hover */
                                }
                            `}} />
                            <form 
                                action="https://www.paypal.com/ncp/payment/PB7D25DMHPSWL" 
                                method="post" 
                                target="_blank" 
                                className="inline-grid justify-items-center align-content-start gap-2"
                            >
                                <input 
                                    className="pp-PB7D25DMHPSWL" 
                                    type="submit" 
                                    value={uiLang === 'id' ? "Dukung Saya Sekarang" : "Support Me Now"} 
                                />
                                <img src="https://www.paypalobjects.com/images/Debit_Credit.svg" alt="cards" />
                                <section className="text-xs text-gray-500 flex"> 
                                  
                                   Powered by <img 
                                        src="https://www.paypalobjects.com/paypal-ui/logos/svg/paypal-wordmark-color.svg" 
                                        alt="paypal" 
                                        className="h-4 align-middle ml-1"
                                    />
                                </section>
                            </form>
                        </div>
                        {/* === END DONATION BUTTON INTEGRATION === */}
                    </div>
                </div>
                {/* --- AKHIR BAGIAN DEVELOPER'S NOTE --- */}


                <footer className="mt-10 pt-8 border-t border-gray-300 text-center text-sm text-gray-500">This website is under development.
                  <br />
                   <a href="https://jivimuz.github.io" target='_blank'>Jivimz_</a> &copy; 2025 PDFTranslate. {t.footer_copyright}
                    <br />
                    
                </footer>
            </div>
        </div>
    );
};

export default App;
