from core.file_tools import read_file, write_file, create_folder, list_files
from core.terminal import run_command_stream

TOOLS = {
    "read_file": read_file,
    "write_file": write_file,
    "create_folder": create_folder,
    "list_files": list_files,
    "run_command": run_command_stream,
}