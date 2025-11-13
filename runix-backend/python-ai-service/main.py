from fastapi import FastAPI, Request, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List, Dict
import re
from collections import Counter
import PyPDF2
import io

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple stopwords for keyword extraction
STOPWORDS = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who', 'when', 'where', 'why', 'how'}



TECH_SKILLS = [
    "python", "java", "javascript", "typescript", "rust", "go", "c++", "c#", "php", "ruby", "swift", "kotlin", "scala",
    "react", "angular", "vue", "svelte", "next.js", "nextjs", "nuxt", "node.js", "nodejs", "express", "fastapi", 
    "django", "flask", "spring", "laravel", "react native",
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "k8s", "terraform", "ansible", "jenkins", 
    "gitlab", "github actions", "ci/cd", "devops",
    "sql", "mongodb", "postgresql", "postgres", "mysql", "redis", "elasticsearch", "cassandra", "dynamodb", 
    "pl/sql", "mongoatlas", "mongo atlas",
    "machine learning", "ml", "ai", "nlp", "deep learning", "tensorflow", "pytorch", "scikit-learn", "sklearn",
    "rest api", "restful", "graphql", "microservices", "serverless", "agile", "scrum", "kanban",
    "git", "github", "gitlab", "bitbucket", "linux", "unix", "bash", "shell", "powershell", 
    "networking", "security", "oauth", "jwt", "authentication",
    "html", "html5", "css", "css3", "sass", "scss", "less", "tailwind", "tailwind css", "bootstrap", 
    "material ui", "webpack", "vite", "babel", "rollup",
    "figma", "sketch", "adobe xd", "wix", "wordpress", "cloudflare", "websocket", "socket.io",
    "testing", "jest", "pytest", "junit", "selenium", "cypress", "mocha", "chai"
]

def extract_skills(text: str) -> List[str]:
    """Extract technical skills using NLP and pattern matching"""
    text_lower = text.lower()
    found_skills = []
    
    for skill in TECH_SKILLS:
        # Use word boundaries for exact matching
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.append(skill.title())
    
    # Remove duplicates while preserving order
    seen = set()
    unique_skills = []
    for skill in found_skills:
        skill_lower = skill.lower()
        if skill_lower not in seen:
            seen.add(skill_lower)
            unique_skills.append(skill)
    
    return unique_skills

def extract_experience(text: str) -> Optional[int]:
    """Extract years of experience"""
    patterns = [
        r'(\d+)\+?\s*(?:to\s+\d+)?\s*years?',
        r'(\d+)\+?\s*yrs?',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text.lower())
        if match:
            return int(match.group(1))
    return None

def determine_role_level(text: str) -> str:
    """Determine seniority level"""
    text_lower = text.lower()
    
    if any(word in text_lower for word in ['senior', 'sr.', 'lead', 'principal', 'staff', 'architect']):
        return "Senior"
    elif any(word in text_lower for word in ['junior', 'jr.', 'entry', 'associate', 'graduate']):
        return "Junior"
    elif any(word in text_lower for word in ['mid', 'intermediate']):
        return "Mid-Level"
    else:
        return "Mid-Level"

def calculate_ats_score(text: str) -> float:
    """Calculate ATS compatibility score"""
    score = 0.0
    text_lower = text.lower()
    
    # Length check
    if len(text) > 200: score += 15
    if len(text) > 500: score += 10
    
    # Structure keywords
    if any(word in text_lower for word in ['responsibilities', 'duties']): score += 15
    if any(word in text_lower for word in ['requirements', 'qualifications']): score += 15
    if any(word in text_lower for word in ['benefits', 'perks']): score += 10
    if 'about' in text_lower and any(word in text_lower for word in ['company', 'us']): score += 10
    
    # Experience mentioned
    if re.search(r'\d+\s*years?', text_lower): score += 15
    
    # Education mentioned
    if any(word in text_lower for word in ['bachelor', 'degree', 'master', 'phd']): score += 10
    
    # Skills section
    if any(word in text_lower for word in ['skills', 'technical', 'technologies']): score += 10
    
    return min(score, 100.0)

def analyze_sentiment(text: str) -> float:
    """Analyze job posting sentiment"""
    positive_words = ['exciting', 'innovative', 'growth', 'opportunity', 'competitive', 
                     'benefits', 'collaborative', 'dynamic', 'flexible', 'rewarding']
    negative_words = ['demanding', 'pressure', 'strict', 'mandatory', 'required', 'must have']
    
    text_lower = text.lower()
    pos_count = sum(1 for word in positive_words if word in text_lower)
    neg_count = sum(1 for word in negative_words if word in text_lower)
    
    sentiment = ((pos_count - neg_count * 0.5) / (pos_count + neg_count + 1)) * 50 + 50
    return max(0.0, min(100.0, sentiment))

def extract_keywords(text: str) -> Dict[str, float]:
    """Extract top keywords with density"""
    words = re.findall(r'\b[a-z]{4,}\b', text.lower())
    words = [w for w in words if w not in STOPWORDS]
    
    if not words:
        return {}
    
    word_freq = Counter(words)
    total = len(words)
    
    # Get top 10 keywords
    top_keywords = dict(word_freq.most_common(10))
    return {word: (count / total) * 100 for word, count in top_keywords.items()}

@app.post("/parse")
async def parse_documents(request: Request):
    """Parse PDF resume and JD text, return extracted content"""
    body = await request.json()
    jd_text = body.get("text", "")
    resume_base64 = body.get("resumeFile", "")
    
    resume_text = ""
    if resume_base64:
        try:
            import base64
            pdf_bytes = base64.b64decode(resume_base64.split(',')[1] if ',' in resume_base64 else resume_base64)
            pdf_file = io.BytesIO(pdf_bytes)
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            
            for page in pdf_reader.pages:
                resume_text += page.extract_text() + "\n"
        except Exception as e:
            return {"error": f"Failed to parse PDF: {str(e)}"}
    
    return {
        "resumeText": resume_text.strip(),
        "jobDescriptionText": jd_text.strip(),
        "resumeWordCount": len(resume_text.split()),
        "jdWordCount": len(jd_text.split())
    }

@app.post("/analyze")
async def analyze(request: Request):
    body = await request.json()
    jd_text = body.get("text", "")
    resume_text = body.get("resume", "")
    
    # Extract skills from JD and Resume
    jd_skills = extract_skills(jd_text)
    resume_skills = extract_skills(resume_text) if resume_text else []
    
    # Calculate matching
    if resume_skills:
        # Skills in both JD and Resume
        present_skills = [skill for skill in jd_skills if any(
            skill.lower() == rs.lower() or 
            skill.lower() in rs.lower() or 
            rs.lower() in skill.lower() 
            for rs in resume_skills
        )]
        
        # Skills in JD but not in Resume
        missing_skills = [skill for skill in jd_skills if skill not in present_skills]
        
        # Skills match score (60% weight)
        skills_match = (len(present_skills) / len(jd_skills) * 60) if jd_skills else 0
        
        # Experience match (20% weight)
        jd_experience = extract_experience(jd_text)
        resume_experience = extract_experience(resume_text)
        experience_match = 0
        if jd_experience and resume_experience:
            if resume_experience >= jd_experience:
                experience_match = 20
            else:
                experience_match = (resume_experience / jd_experience) * 20
        elif not jd_experience:
            experience_match = 10
        
        # Resume quality (20% weight)
        resume_quality = 0
        if len(resume_text) > 200: resume_quality += 5
        if len(resume_text) > 500: resume_quality += 5
        if any(word in resume_text.lower() for word in ['achieved', 'improved', 'increased', 'reduced']): resume_quality += 5
        if re.search(r'\d+%', resume_text): resume_quality += 5  # Has metrics
        
        match_score = skills_match + experience_match + resume_quality
    else:
        present_skills = []
        missing_skills = jd_skills
        match_score = 0
    
    # Extract other info
    experience_years = extract_experience(jd_text)
    role_level = determine_role_level(jd_text)
    sentiment = analyze_sentiment(jd_text)
    keywords = extract_keywords(jd_text)
    
    # ATS score is same as match score
    ats_score = match_score
    
    # Extract benefits and culture
    benefits = []
    for benefit in ['health insurance', '401k', 'remote', 'flexible', 'pto', 'vacation', 'bonus', 'equity']:
        if benefit in jd_text.lower():
            benefits.append(benefit.title())
    
    culture = []
    for trait in ['collaborative', 'innovative', 'fast-paced', 'startup', 'agile']:
        if trait in jd_text.lower():
            culture.append(trait.title())
    
    # Generate recommendations
    recommendations = []
    if experience_years:
        recommendations.append(f"Highlight {experience_years}+ years of relevant experience in your resume")
    if present_skills:
        recommendations.append(f"Emphasize these matching skills: {', '.join(present_skills[:5])}")
    if missing_skills:
        recommendations.append(f"Consider adding these skills: {', '.join(missing_skills[:3])}")
    recommendations.append("Use exact keywords from the job description")
    recommendations.append("Quantify achievements with metrics (e.g., 'Improved performance by 40%')")
    recommendations.append("Tailor your resume summary to match this specific role")
    recommendations.append("Include relevant certifications and projects")
    
    # Salary estimation
    salary_ranges = {
        "Senior": "$130k - $200k",
        "Mid-Level": "$90k - $130k",
        "Junior": "$60k - $90k"
    }
    
    return {
        "score": round(match_score, 1),
        "insights": {
            "match_percentage": round(match_score, 1),
            "missing_skills": missing_skills[:8],
            "present_skills": present_skills[:15],
            "recommendations": recommendations,
            "industry_benchmark": 68.5,
            "experience_level": f"{experience_years or 3} years",
            "required_experience": f"{experience_years or 3} years",
            "salary_range": salary_ranges.get(role_level, "$90k - $130k"),
            "role_type": role_level,
            "company_culture": culture,
            "benefits": benefits
        },
        "ats_score": round(ats_score, 1),
        "keyword_density": keywords,
        "sentiment_score": round(sentiment, 1)
    }

@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    print("🚀 Resonix Python AI Service starting on http://127.0.0.1:8080")
    print("📄 Endpoints: /parse (parse documents), /analyze (full analysis), /health")
    uvicorn.run(app, host="127.0.0.1", port=8080)
