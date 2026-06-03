from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from llm import call_llm
from prompts.classifier import classifier_system_prompt

router = APIRouter()

class ClassifyRequest(BaseModel):
    query: str

@router.post("/")
def classify_query(req: ClassifyRequest):
    if not req.query:
        raise HTTPException(status_code=400, detail="query is required")
    
    try:
        result = call_llm(classifier_system_prompt, req.query, json_mode=True)
        return result
    except Exception as e:
        print(f"Classification error: {e}")
        # Return fallback
        return {
            "popup": True,
            "sidebar": True,
            "prediction": False,
            "query_type": "factual",
            "interpretation": req.query,
            "prediction_question": "",
            "prediction_options": [],
            "checks": {
                "interpretation": "MEDIUM",
                "context": "LOW",
                "assumptions": "MEDIUM",
                "uncertainty": "MEDIUM"
            }
        }
