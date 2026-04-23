import json
import re

from services.llm_service import generate_response
from core.workspace_reader import read_workspace
from core.config import settings
from core.agent_executor import process_tool_call

MAX_STEPS = 10


def send(obj):
    return json.dumps(obj, ensure_ascii=False) + "\n"


# =========================
# 🔍 EXTRAÇÃO DE JSON ROBUSTA
# =========================
def extract_json(text):
    try:
        return json.loads(text)
    except:
        pass

    match = re.search(r'\{.*\}', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except:
            return None

    return None


# =========================
# 🧠 BUILD MESSAGES
# =========================
def build_messages(user_input):
    messages = [
        {"role": "system", "content": settings.SYSTEM_PROMPT}
    ]

    keywords = ["arquivo", "codigo", "código", "workspace", "file", "project", "estrutura"]

    if any(k in user_input.lower() for k in keywords):
        workspace = read_workspace()

        if workspace:
            messages.append({
                "role": "system",
                "content": f"# CONTEXTO DO WORKSPACE\n{workspace[:5000]}"
            })

    messages.append({
        "role": "user",
        "content": user_input
    })

    return messages


# =========================
# 🔁 AGENT LOOP
# =========================
def process(session_id, user_input):
    yield send({"type": "start", "mode": "stream"})

    try:
        yield send({
            "type": "chunk",
            "data": "\n"
        })

        messages = build_messages(user_input)
        steps = 0

        while steps < MAX_STEPS:
            steps += 1

            response = generate_response(messages)

            # =========================
            # 🔍 PARSE
            # =========================
            parsed = None

            if isinstance(response, dict):
                parsed = response
            elif isinstance(response, str):
                parsed = extract_json(response)

            # =========================
            # 🛠 TOOL CALL
            # =========================
            if isinstance(parsed, dict) and parsed.get("tool"):

                tool_name = parsed.get("tool")
                args = parsed.get("args", {})

                yield send({
                    "type": "start",
                    "mode": "tool",
                    "tool": tool_name
                })

                yield send({
                    "type": "chunk",
                    "data": f"\n[🔧 Executando {tool_name}...]\n"
                })

                try:
                    result = process_tool_call(parsed)

                    # ====================================
                    # 📄 WRITE FILE
                    # ====================================
                    if tool_name == "write_file":
                        yield send({
                            "type": "chunk",
                            "data": {
                                "type": "file",
                                "path": args.get("path", ""),
                                "content": args.get("content", "")
                            }
                        })

                    # ====================================
                    # 📁 LIST FILES
                    # ====================================
                    elif tool_name == "list_files":
                        stdout = result.get("stdout", "")
                        files = [f for f in stdout.split("\n") if f.strip()]

                        yield send({
                            "type": "chunk",
                            "data": {
                                "type": "file_list",
                                "files": files
                            }
                        })

                    # ====================================
                    # 💻 TERMINAL
                    # ====================================
                    elif isinstance(result, dict) and result.get("type") == "terminal":
                        yield send({
                            "type": "chunk",
                            "data": {
                                "type": "terminal",
                                "command": result.get("command", ""),
                                "output": result.get("stdout", ""),
                                "error": result.get("stderr", ""),
                                "code": result.get("code", 0)
                            }
                        })

                    # ====================================
                    # 🔧 DEFAULT (corrigido)
                    # ====================================
                    else:
                        yield send({
                            "type": "chunk",
                            "data": json.dumps(result, indent=2, ensure_ascii=False)
                        })

                    # ====================================
                    # 🧠 FEEDBACK LOOP (🔥 PRINCIPAL FIX)
                    # ====================================
                    messages.append({
                        "role": "assistant",
                        "content": json.dumps(parsed, ensure_ascii=False)
                    })

                    messages.append({
                        "role": "tool",
                        "content": json.dumps(result, ensure_ascii=False)
                    })

                except Exception as e:
                    yield send({
                        "type": "error",
                        "data": str(e)
                    })

                yield send({
                    "type": "done",
                    "mode": "tool"
                })

                # 🔁 CONTINUA LOOP (NÃO PARA MAIS!)
                continue

            # =========================
            # 🧠 RESPOSTA FINAL
            # =========================
            text = response if isinstance(response, str) else str(response)

            for char in text:
                yield send({
                    "type": "chunk",
                    "data": char
                })

            yield send({
                "type": "done",
                "mode": "text"
            })

            return

        yield send({
            "type": "error",
            "data": "Erro: limite de steps atingido"
        })

    except Exception as e:
        yield send({
            "type": "error",
            "data": f"Erro no agent: {str(e)}"
        })