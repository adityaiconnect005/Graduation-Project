import os
import json
import requests
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from prompts.answer import build_answer_prompt

router = APIRouter()

class AnswerRequest(BaseModel):
    query: str
    interpretation: Optional[str] = None
    corrections: List[Dict[str, Any]] = []
    prediction: Optional[str] = None
    instructions: List[str] = []

GEMINI_STREAM_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent'

def build_enriched_prompt(query, interpretation, corrections, instructions):
    if not interpretation and not corrections and not instructions:
        return query

    prompt = f"Original question: {query}\n"

    if interpretation:
        prompt += f"Confirmed intent: {interpretation}\n"

    if corrections:
        prompt += "\nUser profile corrections (these assumptions were WRONG about the user):\n"
        for c in corrections:
            prompt += f"- NOT \"{c.get('assumption', '')}\" — actual situation: \"{c.get('correction', '')}\"\n"

    if instructions:
        prompt += "\nStrict Contextual Constraints to follow:\n"
        for inst in instructions:
            prompt += f"- {inst}\n"

    return prompt

def detect_gap(prediction, answer):
    if not prediction or not answer:
        return None

    answer_lower = answer.lower()
    
    contradiction_signals = [
        'however', 'but', 'actually', 'instead', 'rather', 'contrary',
        'not necessarily', 'depends', 'it varies', 'in fact'
    ]

    has_contradiction = any(signal in answer_lower for signal in contradiction_signals)

    if has_contradiction and len(answer) > 200:
        return {
            "gapNote": "Answer went a different direction than your prediction — tap to see why",
            "gapExplanation": "The output adjusted recommendations specifically to the calibrated background profile rather than standard assumptions."
        }
    return None

@router.post("/")
async def generate_answer(req: AnswerRequest):
    if not req.query:
        raise HTTPException(status_code=400, detail="query is required")

    enriched_prompt = build_enriched_prompt(req.query, req.interpretation, req.corrections, req.instructions)
    system_prompt = build_answer_prompt()

    body = {
        "systemInstruction": {
            "parts": [{"text": system_prompt}]
        },
        "contents": [
            {
                "role": "user",
                "parts": [{"text": enriched_prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 2000,
        }
    }

    gemini_key = os.environ.get('GEMINI_API_KEY')
    if not gemini_key or gemini_key == 'YOUR_GEMINI_API_KEY_HERE':
        gemini_key = None
        
    groq_key = os.environ.get('GROQ_API_KEY')
    if not groq_key or groq_key == 'YOUR_GROQ_API_KEY_HERE':
        groq_key = None

    def stream_generator():
        full_answer = ""
        active_provider = None
        resp = None

        if gemini_key:
            try:
                resp = requests.post(
                    f"{GEMINI_STREAM_URL}?key={gemini_key}&alt=sse",
                    headers={"Content-Type": "application/json"},
                    json=body,
                    stream=True
                )
                if resp.status_code == 200:
                    active_provider = 'gemini'
            except Exception as e:
                print(f"Gemini streaming request failed: {e}")
        
        # Fallback to Groq
        if active_provider is None and groq_key:
            try:
                print("Gemini failed. Establishing Groq stream...")
                groq_body = {
                    "model": "llama-3.1-8b-instant",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": enriched_prompt}
                    ],
                    "stream": True,
                    "temperature": 0.7,
                    "max_tokens": 2000
                }
                resp = requests.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {groq_key}"
                    },
                    json=groq_body,
                    stream=True
                )
                if resp.status_code == 200:
                    active_provider = 'groq'
            except Exception as e:
                print(f"Groq streaming request failed: {e}")

        if not active_provider or not resp:
            yield f"data: {json.dumps({'error': 'All configured LLM providers failed to establish stream.'})}\n\n"
            return

        try:
            for line in resp.iter_lines():
                if line:
                    decoded_line = line.decode('utf-8')
                    if decoded_line.startswith("data: "):
                        json_str = decoded_line[6:].strip()
                        if json_str == "[DONE]":
                            continue
                        try:
                            parsed = json.loads(json_str)
                            token = ""
                            if active_provider == 'gemini':
                                token = parsed.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                            elif active_provider == 'groq':
                                token = parsed.get("choices", [{}])[0].get("delta", {}).get("content", "")

                            if token:
                                full_answer += token
                                yield f"data: {json.dumps({'token': token})}\n\n"
                        except:
                            pass
                            
            # Stream ends, calculate gap line
            gap_result = detect_gap(req.prediction, full_answer)
            gap_note = gap_result["gapNote"] if gap_result else None
            gap_explanation = gap_result["gapExplanation"] if gap_result else None
            
            yield f"data: {json.dumps({'done': True, 'gapNote': gap_note, 'gapExplanation': gap_explanation})}\n\n"

        except Exception as e:
            print(f"Answer stream error: {e}")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(stream_generator(), media_type="text/event-stream")
