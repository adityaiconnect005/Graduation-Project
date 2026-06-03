import os
import json
import requests
from dotenv import load_dotenv

load_dotenv()

GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

def call_llm(system_prompt: str, user_message: str, json_mode: bool = False):
    gemini_key = os.environ.get('GEMINI_API_KEY')
    if not gemini_key or gemini_key == 'YOUR_GEMINI_API_KEY_HERE':
        gemini_key = None

    if gemini_key:
        try:
            body = {
                "systemInstruction": {
                    "parts": [{"text": system_prompt}]
                },
                "contents": [
                    {
                        "role": "user",
                        "parts": [{"text": user_message}]
                    }
                ],
                "generationConfig": {
                    "temperature": 0.1 if json_mode else 0.7,
                    "maxOutputTokens": 800 if json_mode else 2000,
                }
            }
            if json_mode:
                body["generationConfig"]["responseMimeType"] = "application/json"

            resp = requests.post(
                f"{GEMINI_URL}?key={gemini_key}",
                headers={"Content-Type": "application/json"},
                json=body
            )

            if resp.status_code != 200:
                raise Exception(f"Gemini API error {resp.status_code}: {resp.text}")

            data = resp.json()
            text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
            
            if not text:
                raise Exception("Empty response from Gemini")

            if json_mode:
                cleaned = text.strip()
                if cleaned.startswith("```json"):
                    cleaned = cleaned[7:]
                if cleaned.endswith("```"):
                    cleaned = cleaned[:-3]
                return json.loads(cleaned.strip())
            
            return text
        except Exception as e:
            print(f"Gemini API key failed. Error: {e}")

    # Fallback to Groq
    groq_key = os.environ.get('GROQ_API_KEY')
    if groq_key and groq_key != 'YOUR_GROQ_API_KEY_HERE':
        try:
            print("Falling back to Groq API...")
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {groq_key}"
            }
            body = {
                "model": "llama-3.1-8b-instant",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                "temperature": 0.1 if json_mode else 0.7,
                "max_tokens": 800 if json_mode else 2000
            }
            if json_mode:
                body["response_format"] = {"type": "json_object"}

            resp = requests.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers=headers,
                json=body
            )
            
            if resp.status_code != 200:
                raise Exception(f"Groq API error {resp.status_code}: {resp.text}")
            
            data = resp.json()
            text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            
            if not text:
                raise Exception("Empty response from Groq")

            if json_mode:
                cleaned = text.strip()
                if cleaned.startswith("```json"):
                    cleaned = cleaned[7:]
                if cleaned.endswith("```"):
                    cleaned = cleaned[:-3]
                return json.loads(cleaned.strip())

            return text
        except Exception as e:
            print(f"Groq API failed. Error: {e}")

    raise Exception("All LLM providers failed or no keys configured.")
