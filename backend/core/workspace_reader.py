import os
from core.config import settings

def read_workspace(limit=5000):
    result = []
    total_size = 0

    IGNORED_DIRS = {".git", "node_modules", "__pycache__", ".venv", "dist", "build"}
    MAX_FILE_SIZE = 2000  # evita arquivos grandes

    for root, dirs, files in os.walk(settings.WORKSPACE_DIR):
        # 🚀 ignora pastas pesadas
        dirs[:] = [d for d in dirs if d not in IGNORED_DIRS]

        for file in files:
            try:
                path = os.path.join(root, file)

                # 🚫 ignora arquivos grandes
                if os.path.getsize(path) > MAX_FILE_SIZE:
                    continue

                with open(path, "r", encoding="utf-8") as f:
                    content = f.read()

                chunk = f"\n# FILE: {path}\n{content}"
                total_size += len(chunk)

                result.append(chunk)

                # 🚀 corta cedo (muito importante)
                if total_size >= limit:
                    return "\n".join(result)

            except Exception:
                continue

    return "\n".join(result)