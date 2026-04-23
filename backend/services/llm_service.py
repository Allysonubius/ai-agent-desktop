import requests
from core.config import settings

MODEL = settings.MODEL
LLM_URL = settings.LLM_URL
SYSTEM_PROMPT = settings.SYSTEM_PROMPT


def generate_response(messages):
    try:
        res = requests.post(
            f"{LLM_URL}/v1/chat/completions",
            json={
                "model": MODEL,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    *messages
                ],
                "temperature": 0.7,
            },
            timeout=120
        )

        res.raise_for_status()
        data = res.json()

        return data["choices"][0]["message"]["content"]

    except Exception as e:
        return f"Erro LLM: {str(e)}"