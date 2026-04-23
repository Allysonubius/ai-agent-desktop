
import shlex
import subprocess
from core.config import settings

BLOCKED = settings.BLOCKED

def is_blocked(command: str):
    try:
        tokens = shlex.split(command.lower())
        return any(t in BLOCKED for t in tokens)
    except Exception:
        return True  # se não conseguir parsear → bloqueia

def run_command_stream(command: str):
    if is_blocked(command):
        yield {
            "type": "error",
            "data": "Comando bloqueado por segurança"
        }
        return

    try:
        process = subprocess.Popen(
            command,
            shell=True,
            cwd=settings.WORKSPACE_DIR,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1
        )

        # 🔥 linha por linha (igual terminal)
        for line in iter(process.stdout.readline, ""):
            yield {
                "type": "chunk",
                "data": line
            }

        process.stdout.close()
        process.wait()

        yield {
            "type": "done",
            "code": process.returncode
        }

    except Exception as e:
        yield {
            "type": "error",
            "data": str(e)
        }