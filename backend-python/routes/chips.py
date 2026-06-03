from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from llm import call_llm
from prompts.chips import chips_system_prompt

router = APIRouter()

class ChipsRequest(BaseModel):
    query: str
    interpretation: str = None

@router.post("/")
def generate_chips(req: ChipsRequest):
    if not req.query:
        raise HTTPException(status_code=400, detail="query is required")
    
    prompt = f"Original Query: {req.query}"
    if req.interpretation:
        prompt += f"\nInterpreted Intent: {req.interpretation}"
        
    try:
        result = call_llm(chips_system_prompt, prompt, json_mode=True)
        return result
    except Exception as e:
        print(f"Chips error: {e}")
        # Fallback
        return {
            "chips": [
                "I assume this is for personal use",
                "I assume you are based in the US or India",
                "I assume you have a standard budget",
                "I assume you are a beginner to intermediate",
                "I assume you want the most popular options",
                "I assume time is a constraint",
                "I assume you want English language results",
                "I assume you are acting independently"
            ]
        }
