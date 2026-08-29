import fitz  # PyMuPDF
import re
import os
from concurrent.futures import ThreadPoolExecutor
from typing import List, Dict, Any

# Header / metadata patterns to ignore when parsing exam papers
HEADER_PATTERNS = [
    r'^(?:university|faculty|department|examination|academic\s*year|semester|bachelor|master|diploma|postgraduate)\b',
    r'^(?:no\.\s*of\s*questions|no\.\s*of\s*pages|time\s*:|duration\s*:|instructions?\s*to\s*candidates?|please\s*read)\b',
    r'^(?:answer\s*all\s*questions|answer\s*any|all\s*questions\s*carry|total\s*marks|end\s*of\s*(?:question\s*)?paper)\b',
    r'^(?:page\s*\d+\s*(?:of\s*\d+)?|\d+\s*of\s*\d+)$',
    r'^\[?\s*total\s*:\s*\d+\s*marks?\s*\]?$',
    r'^(?:part\s+[a-z0-9]+(?:\s*\([^\)]*\))?)$',
    r'^(?:date\s*:|venue\s*:|index\s*no\s*:|registration\s*no\s*:)\b'
]

QUESTION_VERBS = [
    'what', 'why', 'how', 'when', 'where', 'who', 'which', 'define', 'explain', 'describe',
    'compare', 'contrast', 'discuss', 'calculate', 'design', 'create', 'formulate', 'outline',
    'list', 'state', 'identify', 'differentiate', 'distinguish', 'analyze', 'evaluate',
    'construct', 'write', 'draw', 'illustrate', 'show', 'derive', 'prove', 'convert', 'normalize',
    'determine', 'summarize', 'classify', 'apply', 'implement', 'briefly', 'consider'
]

# Pre-warmed singleton OCR instance for fast reuse
_ocr_singleton = None

def _get_ocr_engine():
    global _ocr_singleton
    if _ocr_singleton is None:
        try:
            from rapidocr_onnxruntime import RapidOCR
            _ocr_singleton = RapidOCR()
        except Exception as e:
            print(f"[WARN] [PDFExtractionService] Could not initialize RapidOCR: {e}")
    return _ocr_singleton

def _ocr_page(page_data: tuple) -> str:
    """Helper to run OCR on a single rendered page pixmap."""
    page_num, img_bytes = page_data
    ocr = _get_ocr_engine()
    if not ocr:
        return ""
    try:
        result, _ = ocr(img_bytes)
        if result:
            return "\n".join([r[1] for r in result])
    except Exception as e:
        print(f"[WARN] [PDFExtractionService] OCR error on page {page_num}: {e}")
    return ""

class PDFExtractionService:
    @staticmethod
    def extract_text(file_path: str) -> str:
        """
        Extracts text from a PDF file.
        Uses native text layer first. If text is empty or too short (scanned PDF),
        runs high-speed parallel OCR on rendered page images.
        """
        text = ""
        try:
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text("text") + "\n"
            doc.close()
        except Exception as e:
            print(f"[ERROR] [PDFExtractionService] PyMuPDF reading error: {e}")

        # If native text extraction yielded very little (scanned/image PDF), run parallel OCR
        cleaned_native = text.strip()
        if len(cleaned_native) < 60:
            print(f"[INFO] [PDFExtractionService] PDF is scanned ({len(cleaned_native)} chars). Running parallel OCR...")
            try:
                doc = fitz.open(file_path)
                page_tasks = []
                for idx, page in enumerate(doc):
                    # 130 DPI provides optimal speed with clear recognition accuracy
                    pix = page.get_pixmap(dpi=130)
                    img_bytes = pix.tobytes("png")
                    page_tasks.append((idx + 1, img_bytes))
                doc.close()

                # Process pages in parallel using a thread pool
                max_workers = min(4, os.cpu_count() or 2)
                with ThreadPoolExecutor(max_workers=max_workers) as executor:
                    ocr_results = list(executor.map(_ocr_page, page_tasks))

                text = "\n\n".join([r for r in ocr_results if r])
                print(f"[INFO] [PDFExtractionService] Parallel OCR complete. Extracted {len(text)} characters.")
            except Exception as e:
                print(f"[WARN] [PDFExtractionService] OCR fallback failed: {e}")

        return text

    @staticmethod
    def parse_questions(text: str) -> List[Dict[str, Any]]:
        """
        Parses raw extracted text and segments it into structured question items.
        Identifies main questions, sub-questions, and associated marks.
        """
        if not text or not text.strip():
            return []

        lines = [l.strip() for l in text.split('\n') if l.strip()]

        # Filter out cover page / header boilerplate lines
        filtered_lines = []
        for line in lines:
            if any(re.search(hp, line, re.IGNORECASE) for hp in HEADER_PATTERNS):
                continue
            filtered_lines.append(line)

        main_q_pat = re.compile(r'^(?:(?:question|q)\s*(\d+)[\.\:\-\s]*|(\d+)\s*[\.\:\)])\s*(.*)$', re.IGNORECASE)
        sub_q_pat = re.compile(r'^(?:\(?([a-z]|[ivxlcdm]+)\)[\.\:\-]?|\b([a-z]|[ivxlcdm]+)\s*[\.\:\)])\s*(.*)$', re.IGNORECASE)
        marks_pat = re.compile(r'[\(\[]\s*(\d+(?:\.\d+)?)\s*marks?\s*[\)\]]', re.IGNORECASE)

        # 1. Group into main question blocks
        raw_blocks = []
        curr_main = None
        curr_block = []

        for line in filtered_lines:
            mq = main_q_pat.match(line)
            is_main = False
            if mq and not any(line.lower().startswith(x) for x in ['figure', 'table', 'page', 'section']):
                num_val = mq.group(1) or mq.group(2)
                if re.match(r'^(?:question|q)\s*\d+', line, re.IGNORECASE):
                    is_main = True
                elif curr_main is None and num_val == '1':
                    is_main = True
                elif curr_main is not None:
                    try:
                        if int(num_val) == int(curr_main) + 1:
                            is_main = True
                    except ValueError:
                        pass

            if is_main:
                if curr_main and curr_block:
                    raw_blocks.append((curr_main, curr_block))
                curr_main = mq.group(1) or mq.group(2)
                rest = mq.group(3).strip()
                curr_block = [rest] if rest else []
            else:
                if curr_main is None:
                    if mq:
                        curr_main = mq.group(1) or mq.group(2)
                        rest = mq.group(3).strip()
                        curr_block = [rest] if rest else []
                    else:
                        curr_main = '1'
                        curr_block = [line]
                else:
                    curr_block.append(line)

        if curr_main and curr_block:
            raw_blocks.append((curr_main, curr_block))

        # 2. Parse sub-questions or standalone questions inside each main block
        final_questions = []

        for main_num, block_lines in raw_blocks:
            sub_indices = []
            for idx, line in enumerate(block_lines):
                sq = sub_q_pat.match(line)
                if sq:
                    sub_label = sq.group(1) or sq.group(2)
                    if sub_label.lower() in ['a','b','c','d','e','f','g','h','i','ii','iii','iv','v','vi','vii','viii','ix','x']:
                        sub_indices.append((idx, sub_label.lower(), sq.group(3).strip()))

            if not sub_indices:
                # Standalone question
                full_text = " ".join(block_lines).strip()
                m_match = marks_pat.search(full_text)
                marks_val = f"{m_match.group(1)} Marks" if m_match else "N/A"
                clean_text = marks_pat.sub('', full_text).strip()
                clean_text = re.sub(r'\s+', ' ', clean_text)

                if PDFExtractionService._is_valid_question(clean_text):
                    final_questions.append({
                        "question_number": f"Question {main_num}",
                        "question_text": clean_text,
                        "marks": marks_val
                    })
            else:
                # Has subquestions
                preamble = " ".join(block_lines[:sub_indices[0][0]]).strip()
                preamble = marks_pat.sub('', preamble).strip()
                preamble = re.sub(r'\s+', ' ', preamble)

                for i, (start_idx, sub_label, first_line_rest) in enumerate(sub_indices):
                    end_idx = sub_indices[i+1][0] if i+1 < len(sub_indices) else len(block_lines)
                    sub_content_lines = [first_line_rest] if first_line_rest else []
                    sub_content_lines.extend(block_lines[start_idx+1:end_idx])

                    sub_text = " ".join(sub_content_lines).strip()
                    m_match = marks_pat.search(sub_text)
                    marks_val = f"{m_match.group(1)} Marks" if m_match else "N/A"
                    clean_sub_text = marks_pat.sub('', sub_text).strip()
                    clean_sub_text = re.sub(r'\s+', ' ', clean_sub_text)

                    full_q_text = clean_sub_text
                    if preamble and len(preamble) > 15 and len(clean_sub_text) < 140 and not clean_sub_text.lower().startswith(preamble.lower()[:20]):
                        full_q_text = f"{preamble} {clean_sub_text}"

                    if PDFExtractionService._is_valid_question(clean_sub_text):
                        final_questions.append({
                            "question_number": f"Question {main_num} ({sub_label})",
                            "question_text": full_q_text,
                            "marks": marks_val
                        })

        return final_questions

    @staticmethod
    def _is_valid_question(text: str) -> bool:
        """Checks whether an extracted text candidate is a meaningful question."""
        if not text or len(text) < 12:
            return False
        lower = text.lower()
        if any(lower.startswith(x) for x in ['university', 'faculty', 'department', 'bachelor', 'examination']):
            return False
        if 'time:' in lower or 'marks:' in lower and len(text) < 30:
            return False
        words = re.findall(r'\b\w+\b', text)
        return len(words) >= 3
