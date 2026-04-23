import os
from core.config import settings

BLOCKED = settings.BLOCKED


def safe_path(path: str):
    base = os.path.abspath(settings.WORKSPACE_DIR)

    # 🔥 NORMALIZA INPUT
    path = path.strip().replace("\\", "/")

    # remove barra inicial (impede path absoluto)
    if path.startswith("/"):
        path = path[1:]

    # resolve ./ e ../
    full = os.path.abspath(os.path.normpath(os.path.join(base, path)))

    # 🔥 BLOQUEIO REAL
    if not full.startswith(base):
        raise Exception("Acesso fora do workspace bloqueado")

    return full


# =========================
# 📄 READ FILE
# =========================
def read_file(path: str):
    try:
        full_path = safe_path(path)

        if not os.path.exists(full_path):
            return {
                "type": "terminal",
                "command": f"read_file {path}",
                "stdout": "",
                "stderr": f"Arquivo não encontrado: {path}",
                "code": 1
            }

        if os.path.isdir(full_path):
            return {
                "type": "terminal",
                "command": f"read_file {path}",
                "stdout": "",
                "stderr": "Erro: é um diretório",
                "code": 1
            }

        MAX_SIZE = 10000

        with open(full_path, "r", encoding="utf-8") as f:
            content = f.read(MAX_SIZE)

        return {
            "type": "terminal",
            "command": f"read_file {path}",
            "stdout": content,
            "stderr": "",
            "code": 0
        }

    except Exception as e:
        return {
            "type": "terminal",
            "command": f"read_file {path}",
            "stdout": "",
            "stderr": str(e),
            "code": 1
        }


# =========================
# ✍️ WRITE FILE
# =========================
def write_file(path: str, content: str):
    try:
        full_path = safe_path(path)

        os.makedirs(os.path.dirname(full_path), exist_ok=True)

        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)

        return {
            "type": "terminal",
            "command": f"write_file {path}",
            "stdout": f"Arquivo salvo com sucesso: {path}",
            "stderr": "",
            "code": 0
        }

    except Exception as e:
        return {
            "type": "terminal",
            "command": f"write_file {path}",
            "stdout": "",
            "stderr": str(e),
            "code": 1
        }


# =========================
# 📁 CREATE FOLDER
# =========================
def create_folder(path: str):
    try:
        full_path = safe_path(path)

        os.makedirs(full_path, exist_ok=True)

        return {
            "type": "terminal",
            "command": f"mkdir {path}",
            "stdout": f"Pasta criada com sucesso: {path}",
            "stderr": "",
            "code": 0
        }

    except Exception as e:
        return {
            "type": "terminal",
            "command": f"mkdir {path}",
            "stdout": "",
            "stderr": str(e),
            "code": 1
        }


# =========================
# 📂 LIST FILES
# =========================
def list_files(path: str = ""):
    try:
        full_path = safe_path(path)

        if not os.path.exists(full_path):
            return {
                "type": "terminal",
                "command": f"list_files {path}",
                "stdout": "",
                "stderr": "Caminho não encontrado",
                "code": 1
            }

        result = []

        for root, dirs, files in os.walk(full_path):
            for file in files:
                rel = os.path.relpath(
                    os.path.join(root, file),
                    settings.WORKSPACE_DIR
                )
                result.append(rel)

        output = "\n".join(result) if result else "(vazio)"

        return {
            "type": "terminal",
            "command": f"list_files {path}",
            "stdout": output,
            "stderr": "",
            "code": 0
        }

    except Exception as e:
        return {
            "type": "terminal",
            "command": f"list_files {path}",
            "stdout": "",
            "stderr": str(e),
            "code": 1
        }