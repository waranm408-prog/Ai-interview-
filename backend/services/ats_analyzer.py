import PyPDF2
from docx import Document
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

def extract_text_from_pdf(filepath):
    text = ""
    try:
        with open(filepath, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text()
    except Exception as e:
        print(f"Error extracting PDF: {e}")
    return text

def extract_text_from_docx(filepath):
    text = ""
    try:
        doc = Document(filepath)
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
    except Exception as e:
        print(f"Error extracting DOCX: {e}")
    return text

def extract_skills(text):
    common_skills = [
        'python', 'java', 'javascript', 'react', 'node', 'sql', 'mongodb',
        'aws', 'docker', 'kubernetes', 'git', 'agile', 'scrum', 'html', 'css',
        'typescript', 'angular', 'vue', 'flask', 'django', 'spring', 'rest api',
        'machine learning', 'data analysis', 'communication', 'leadership'
    ]
    
    text_lower = text.lower()
    found_skills = [skill for skill in common_skills if skill in text_lower]
    return found_skills

def calculate_ats_score(resume_text, job_description):
    # Calculate cosine similarity
    vectorizer = TfidfVectorizer()
    vectors = vectorizer.fit_transform([resume_text, job_description])
    similarity = cosine_similarity(vectors[0:1], vectors[1:2])[0][0]
    ats_score = round(similarity * 100, 2)
    
    # Extract skills
    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_description)
    
    matching_skills = list(set(resume_skills) & set(job_skills))
    missing_skills = list(set(job_skills) - set(resume_skills))
    
    # Generate feedback
    if ats_score >= 80:
        feedback = "Excellent match! Your resume aligns well with the job requirements."
    elif ats_score >= 60:
        feedback = "Good match. Consider adding more relevant keywords."
    else:
        feedback = "Low match. Tailor your resume to include more job-specific skills."
    
    return {
        'ats_score': ats_score,
        'matching_skills': matching_skills,
        'missing_skills': missing_skills,
        'feedback': feedback
    }
