from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from llm import call_llm
from prompts.instructions import instructions_system_prompt

router = APIRouter()

class InstructionsRequest(BaseModel):
    query: str
    interpretation: str = None
    flaggedAssumptions: List[str] = []

@router.post("/")
def generate_instructions(req: InstructionsRequest):
    if not req.query:
        raise HTTPException(status_code=400, detail="query is required")
        
    prompt = f"Original Query: {req.query}"
    if req.interpretation:
        prompt += f"\nInterpreted Intent: {req.interpretation}"
        
    prompt += "\n\nThe user flagged the following assumptions as INCORRECT:\n"
    for a in req.flaggedAssumptions:
        prompt += f"- {a}\n"
        
    try:
        result = call_llm(instructions_system_prompt, prompt, json_mode=True)
        return result
    except Exception as e:
        print(f"Instructions error: {e}")
        # Fallback
        return {
            "instructions": [
                "Proceed with the assumed profile.",
                "Answer specifically for this calibrated context."
            ]
        }
