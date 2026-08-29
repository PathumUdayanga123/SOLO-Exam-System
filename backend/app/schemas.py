from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

# --- Question Schemas ---
class QuestionBase(BaseModel):
    question_number: Optional[str] = None
    question_text: str
    solo_level: str
    confidence: float
    xai_explanation: str
    keywords: Optional[str] = None
    marks: Optional[str] = None

class QuestionCreate(QuestionBase):
    pass

class QuestionResponse(QuestionBase):
    id: int
    paper_id: int

    model_config = ConfigDict(from_attributes=True)

# --- Exam Paper Schemas ---
class ExamPaperBase(BaseModel):
    filename: str
    total_questions: int = 0
    avg_confidence: float = 0.0

class ExamPaperCreate(ExamPaperBase):
    file_path: str

class ExamPaperResponse(ExamPaperBase):
    id: int
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ExamPaperDetailResponse(ExamPaperResponse):
    questions: List[QuestionResponse] = []

    model_config = ConfigDict(from_attributes=True)

# --- Analytics Schemas ---
class SOLOLevelDistribution(BaseModel):
    name: str  # SOLO level name
    value: int  # Count of questions
    percentage: float  # Percentage of questions

class AnalyticsSummaryResponse(BaseModel):
    total_papers: int
    total_questions: int
    dominant_level: str
    average_confidence: float
    distribution: List[SOLOLevelDistribution]
    historical_chart: List[dict]  # Chart records for papers over time
