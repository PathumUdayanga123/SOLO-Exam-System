# Automatic SOLO Taxonomy Classification and Explainable AI Analysis System

An academic research web platform that extracts exam questions from PDF files, classifies their cognitive complexity based on the SOLO (Structure of Observed Learning Outcomes) Taxonomy, generates Explainable AI (XAI) descriptions, and provides rich analytics reporting.

Developed as an undergraduate research project with a modular, production-ready stack: FastAPI (Python) backend + SQLite database, and React (Vite) + Tailwind CSS v4.0 + Recharts frontend.

---

## Technical Stack & Architecture

### Backend
- **Framework**: Python 3.11 + FastAPI (high performance, typing support, Swagger generation)
- **PDF Extraction**: PyMuPDF (`fitz`) - extracts exam sections, questions, and marks
- **Database**: SQLite (ORM via SQLAlchemy) - logs historical analytics and question details
- **Environment**: Managed using the ultra-fast `uv` package manager

### Frontend
- **Framework**: React.js (via Vite)
- **Styles**: Tailwind CSS v4.0 (using Vite compiler plugins)
- **Charts**: Recharts (fully animated, custom tooltips)
- **Routing**: React Router DOM (Landing, Dashboard, About, and Docs pages)
- **Animations**: Framer Motion & CSS keyframe glows

---

## Project Folder Structure

```
My Project3/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── routes.py         # REST Endpoints (/upload-pdf, /extract-questions, etc.)
│   │   ├── services/
│   │   │   ├── pdf_service.py    # PyMuPDF text reader & regex question segmenter
│   │   │   └── model_service.py  # Mock AI verb classifier & ML integration hooks
│   │   ├── database.py           # SQLite connection & get_db generator
│   │   ├── models.py             # SQLAlchemy schemas (ExamPaper, Question)
│   │   ├── schemas.py            # Pydantic serialization models
│   │   └── main.py               # FastAPI entry point & CORS configuration
│   │
│   ├── uploads/                  # Temporary storage for exam paper PDFs
│   ├── requirements.txt          # Python packages list
│   └── solo_system.db            # SQLite database file (auto-created on startup)
│
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI widgets
│   │   │   ├── Navbar.jsx        # Glassmorphic header
│   │   │   ├── Footer.jsx        # Academic footer
│   │   │   ├── UploadCard.jsx    # Drag & drop upload handler
│   │   │   ├── QuestionCard.jsx  # Question card with collapsible XAI box
│   │   │   ├── PDFPreviewPanel.js# Mock interactive PDF page viewer
│   │   │   ├── PieChartSection.js# Recharts pie chart representation
│   │   │   ├── BarChartSection.js# Recharts bar chart representation
│   │   │   └── LoadingSpinner.jsx# Skeletal loaders & animated spin indicators
│   │   │
│   │   ├── pages/                # Top-level route pages
│   │   │   ├── LandingPage.jsx   # Project home with animated tech lights
│   │   │   ├── DashboardPage.jsx # Multi-pane file workspace & reports
│   │   │   ├── AboutPage.jsx     # SOLO Taxonomy methodology summary
│   │   │   └── DocsPage.jsx      # API manuals and developer instructions
│   │   │
│   │   ├── App.jsx               # React Router layout structure
│   │   ├── main.jsx              # React mounting script
│   │   └── index.css             # Tailwind imports & customized theme configurations
│   │
│   ├── vite.config.js            # Tailwind v4 plugin & development proxy mapping
│   ├── package.json              # NPM package list
│   └── index.html                # Web app document template
│
└── README.md                     # Technical deployment guide
```

---

## Installation & Running Locally

Ensure you have **Node.js (v18+)** and a **Python 3.11** runtime available.

### 1. Backend Server Setup
From the root directory, configure the virtual environment and start FastAPI:

```bash
# Move into backend folder
cd backend

# Create virtual environment (using uv is highly recommended)
uv venv .venv --python 3.11
# Or standard python: python -m venv .venv

# Activate the environment
# On Windows (PowerShell):
.venv\Scripts\Activate.ps1
# On macOS/Linux:
source .venv/bin/activate

# Install required packages
pip install -r requirements.txt

# Start the uvicorn development server
uvicorn app.main:app --reload
```
The REST API documentation will be available at: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Frontend Development Server Setup
In a new terminal window from the root directory, configure and run Vite:

```bash
# Move into frontend folder
cd frontend

# Install package dependencies
npm install

# Start Vite React dev server
npm run dev
```
Open your browser and navigate to: [http://localhost:5173](http://localhost:5173)

*Note: All API calls from the React app are automatically proxied via Vite to the FastAPI backend running on port 8000.*

---

## Future ML Model Integration

The system architecture is designed with modular dependency decoupling:

1. **Classification Handshake**: The model interface is encapsulated inside `backend/app/services/model_service.py` in the `analyze_question` method.
2. **Plugging in custom PyTorch/LLM weights**:
   - Replace the heuristic cognitive verb parser with your model loader:
     ```python
     # Inside model_service.py
     from transformers import AutoModelForSequenceClassification, AutoTokenizer
     
     class ModelService:
         # Load your model on launch
         tokenizer = AutoTokenizer.from_pretrained("your-repo/solo-classifier")
         model = AutoModelForSequenceClassification.from_pretrained("your-repo/solo-classifier")
     ```
   - Feed token sequences and retrieve tensor probability scores:
     ```python
     # Inside analyze_question
     inputs = cls.tokenizer(question_text, return_tensors="pt")
     outputs = cls.model(**inputs)
     predictions = outputs.logits.softmax(dim=-1)
     ```
3. **Adding Word Attribution Explanations (XAI)**:
   - Use Captum or LIME libraries to compute gradients for input tokens.
   - Package matching tokens as a comma-separated string in the `"keywords"` property of the response to trigger word highlighting in the frontend `QuestionCard.jsx` widget automatically.
