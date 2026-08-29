import os
import asyncio
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any

from ..database import get_db
from ..models import ExamPaper, Question
from ..schemas import ExamPaperDetailResponse, ExamPaperResponse, AnalyticsSummaryResponse, SOLOLevelDistribution
from ..services.pdf_service import PDFExtractionService
from ..services.model_service import ModelService

router = APIRouter()

UPLOAD_DIR = "uploads"
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

# Create upload directory on load
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload-pdf", response_model=Dict[str, Any])
async def upload_pdf(file: UploadFile = File(...)):
    """Uploads a PDF exam paper, performs basic security/size checks, and saves it locally."""
    # 1. Type validation
    if file.content_type != "application/pdf" and not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only PDF files are allowed."
        )

    # 2. Size validation
    # Try to read actual size
    try:
        # Read a portion first or seek
        file.file.seek(0, os.SEEK_END)
        file_size = file.file.tell()
        file.file.seek(0)  # Reset pointer
        
        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File exceeds maximum upload size of {MAX_FILE_SIZE // (1024*1024)}MB."
            )
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to validate file size."
        )

    # 3. Save file
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not save file: {str(e)}"
        )

    return {
        "status": "success",
        "filename": file.filename,
        "file_path": file_path,
        "message": "File successfully uploaded and validated."
    }

@router.post("/extract-questions", response_model=Dict[str, Any])
async def extract_questions(payload: Dict[str, str]):
    """Extracts questions and marks from a previously uploaded PDF file path."""
    file_path = payload.get("file_path")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Specified file path was not found."
        )

    try:
        # Read raw text
        raw_text = PDFExtractionService.extract_text(file_path)
        # Segment into questions
        questions = PDFExtractionService.parse_questions(raw_text)
        
        if not questions:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="No structured exam questions could be extracted from this PDF. Please ensure the PDF is a valid exam paper."
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to extract questions: {str(e)}"
        )

    return {
        "status": "success",
        "total_extracted": len(questions),
        "questions": questions
    }

@router.post("/analyze-paper", response_model=ExamPaperDetailResponse)
async def analyze_paper(payload: Dict[str, Any], db: Session = Depends(get_db)):
    """
    Takes a list of questions, performs SOLO taxonomy classification + XAI,
    and commits both the paper metadata and analyzed questions to the SQLite database.
    """
    filename = payload.get("filename")
    file_path = payload.get("file_path")
    questions_data = payload.get("questions")

    if not filename or not file_path or not questions_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incomplete details. Requires filename, file_path, and questions list."
        )

    try:
        # Run the CPU-heavy model analysis in a thread pool
        # so the async event loop (and therefore the OS/mouse) is never blocked
        loop = asyncio.get_event_loop()
        analyzed_questions = await loop.run_in_executor(
            None,  # Uses the default ThreadPoolExecutor
            ModelService.analyze_paper_questions,
            questions_data
        )
        
        # 2. Compute averages
        total_q = len(analyzed_questions)
        avg_conf = 0.0
        if total_q > 0:
            avg_conf = sum(q["confidence"] for q in analyzed_questions) / total_q
            avg_conf = round(avg_conf, 2)

        # 3. Store ExamPaper in DB
        paper = ExamPaper(
            filename=filename,
            file_path=file_path,
            total_questions=total_q,
            avg_confidence=avg_conf
        )
        db.add(paper)
        db.commit()
        db.refresh(paper)

        # 4. Store Questions in DB
        for q in analyzed_questions:
            question_model = Question(
                paper_id=paper.id,
                question_number=q["question_number"],
                question_text=q["question_text"],
                solo_level=q["solo_level"],
                confidence=q["confidence"],
                xai_explanation=q["xai_explanation"],
                keywords=q["keywords"],
                marks=q["marks"]
            )
            db.add(question_model)
        
        db.commit()
        db.refresh(paper)

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze and save paper: {str(e)}"
        )

    return paper

@router.get("/analytics", response_model=AnalyticsSummaryResponse)
def get_analytics(db: Session = Depends(get_db)):
    """Computes and returns global statistics and distribution of SOLO levels across all parsed papers."""
    try:
        # Total papers and questions
        total_papers = db.query(ExamPaper).count()
        total_questions = db.query(Question).count()
        
        # Average confidence
        avg_conf_query = db.query(func.avg(Question.confidence)).scalar()
        average_confidence = round(avg_conf_query, 2) if avg_conf_query else 0.0

        # Dominant SOLO level
        dominant_query = db.query(
            Question.solo_level, func.count(Question.solo_level).label('count')
        ).group_by(Question.solo_level).order_by(func.count(Question.solo_level).desc()).first()
        dominant_level = dominant_query[0] if dominant_query else "N/A"

        # Distribution count
        # Prepare list for all standard SOLO levels to guarantee they always appear in response
        counts_dict = {level: 0 for level in ModelService.SOLO_LEVELS}
        
        db_counts = db.query(
            Question.solo_level, func.count(Question.id)
        ).group_by(Question.solo_level).all()

        for level, cnt in db_counts:
            if level in counts_dict:
                counts_dict[level] = cnt

        distribution = []
        for level in ModelService.SOLO_LEVELS:
            val = counts_dict[level]
            pct = round((val / total_questions * 100), 2) if total_questions > 0 else 0.0
            distribution.append(
                SOLOLevelDistribution(name=level, value=val, percentage=pct)
            )

        # Historical chart data (recent 5 papers)
        recent_papers = db.query(ExamPaper).order_by(ExamPaper.uploaded_at.desc()).limit(5).all()
        historical_chart = []
        for p in reversed(recent_papers):
            # Find counts for this specific paper
            levels_for_paper = {lvl: 0 for lvl in ModelService.SOLO_LEVELS}
            q_counts = db.query(
                Question.solo_level, func.count(Question.id)
            ).filter(Question.paper_id == p.id).group_by(Question.solo_level).all()
            
            for lvl, cnt in q_counts:
                if lvl in levels_for_paper:
                    levels_for_paper[lvl] = cnt

            historical_chart.append({
                "paper_name": p.filename,
                "total": p.total_questions,
                "Prestructural": levels_for_paper["Prestructural"],
                "Unistructural": levels_for_paper["Unistructural"],
                "Multistructural": levels_for_paper["Multistructural"],
                "Relational": levels_for_paper["Relational"],
                "Extended Abstract": levels_for_paper["Extended Abstract"]
            })

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch analytics: {str(e)}"
        )

    return {
        "total_papers": total_papers,
        "total_questions": total_questions,
        "dominant_level": dominant_level,
        "average_confidence": average_confidence,
        "distribution": distribution,
        "historical_chart": historical_chart
    }

@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    """Simple check confirming backend is running and database is reachable."""
    try:
        from sqlalchemy import text
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection error: {str(e)}"
        )

@router.get("/model-status")
def get_model_status():
    """Checks active AI engine and Colab Cloud GPU tunnel status."""
    from ..services.model_service import get_colab_url, _model_ready
    import urllib.request
    
    colab_url = get_colab_url()
    colab_active = False
    if colab_url:
        try:
            req = urllib.request.Request(f"{colab_url}/health", headers={"User-Agent": "SOLO-Local-Bridge/1.0"})
            with urllib.request.urlopen(req, timeout=3.0) as resp:
                if resp.status == 200:
                    colab_active = True
        except Exception:
            colab_active = False

    if colab_active:
        engine = "Google Colab Cloud GPU (Fine-Tuned Llama-3 8B)"
    elif _model_ready:
        engine = "Local Llama-3 8B GGUF"
    else:
        engine = "Linguistic Feature Classifier (Fallback)"

    return {
        "colab_url": colab_url,
        "colab_active": colab_active,
        "active_engine": engine
    }

@router.post("/set-colab-url")
def configure_colab_url(payload: Dict[str, str]):
    """Updates the Google Colab Cloud GPU tunnel URL."""
    from ..services.model_service import set_colab_url
    url = payload.get("url", "").strip()
    set_colab_url(url)
    return {"message": "Colab GPU URL updated successfully", "url": url}
