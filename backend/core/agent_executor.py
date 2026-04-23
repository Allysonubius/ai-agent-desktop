import json
from core.tools_registry import TOOLS


def process_tool_call(data):
    try:
        # 🔥 aceita string ou dict
        if isinstance(data, str):
            try:
                data = json.loads(data)
            except Exception:
                return {
                    "error": "JSON inválido na tool call"
                }

        tool = data.get("tool")
        args = data.get("args", {})

        if not tool:
            return {
                "error": "Campo 'tool' não informado"
            }

        if tool not in TOOLS:
            return {
                "error": f"Tool não encontrada: {tool}"
            }

        # =========================
        # 🚀 EXECUTA TOOL
        # =========================
        result = TOOLS[tool](**args)

        return {
            "tool": tool,
            "args": args,
            "result": result
        }

    except Exception as e:
        return {
            "tool": data.get("tool") if isinstance(data, dict) else None,
            "error": str(e)
        }