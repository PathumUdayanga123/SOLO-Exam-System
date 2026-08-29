from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
import datetime
from .database import Base

class ExamPaper(Base):
    __tablename__ = "exam_papers"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    file_path = Column(String)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)
    total_questions = Column(Integer, default=0)
    avg_confidence = Column(Float, default=0.0)

    # Relationships
    questions = relationship("Question", back_populates="paper", cascade="all, delete-orphan")

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    paper_id = Column(Integer, ForeignKey("exam_papers.id"))
    question_number = Column(String, nullable=True)
    question_text = Column(Text)
    solo_level = Column(String)  # Prestructural, Unistructural, Multistructural, Relational, Extended Abstract
    confidence = Column(Float)
    xai_explanation = Column(Text)
    keywords = Column(String, nullable=True)  # Comma-separated values
    marks = Column(String, nullable=True)

    # Relationships
    paper = relationship("ExamPaper", back_populates="questions")
