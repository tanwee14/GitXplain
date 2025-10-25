import os
import ast
from typing import List, Dict
import tempfile
import git
import glob

class FileAnalyzer(ast.NodeVisitor):
    """
    Analyze a Python file:
    - Collect top-level functions and classes (exports)
    - Collect imports
    - For each function, collect called functions (Name or module.attr)
    """
    def __init__(self, file_path: str, source: str):
        self.file_path = file_path
        self.source = source
        self.imports: List[Dict] = []        # list of import entries
        self.exports: Set[str] = set()       # top-level defined names (funcs, classes)
        self.chunks: List[Dict] = []         # function chunks with called functions
        self._current_function_node = None

    def visit_Import(self, node: ast.Import):
        for alias in node.names:
            self.imports.append({"module": alias.name, "asname": alias.asname})
        self.generic_visit(node)

    def visit_ImportFrom(self, node: ast.ImportFrom):
        module = node.module if node.module else ""
        for alias in node.names:
            self.imports.append({"module": module, "name": alias.name, "asname": alias.asname})
        self.generic_visit(node)

    def visit_FunctionDef(self, node: ast.FunctionDef):
        # record top-level export name if it's at module level
        if isinstance(getattr(node, "parent", None), ast.Module):
            self.exports.add(node.name)

        # collect called function names inside this function
        called = set()
        for sub in ast.walk(node):
            if isinstance(sub, ast.Call):
                # name like foo(...)
                if isinstance(sub.func, ast.Name):
                    called.add(sub.func.id)
                # attribute like module.func(...) or obj.method(...)
                elif isinstance(sub.func, ast.Attribute):
                    parts = []
                    current = sub.func
                    # get attribute chain (obj.attr.attr ...)
                    while isinstance(current, ast.Attribute):
                        parts.append(current.attr)
                        current = current.value
                    if isinstance(current, ast.Name):
                        parts.append(current.id)
                    # reverse to get left-to-right
                    parts.reverse()
                    called.add(".".join(parts))
        try:
            code = ast.get_source_segment(self.source, node) or ""
        except Exception:
            code = ""
        self.chunks.append({
            "function_name": node.name,
            "file_path": self.file_path,
            "called_functions": list(called),
            "code": code.strip()
        })

        # continue walking to catch nested defs if needed
        self.generic_visit(node)

    def visit_ClassDef(self, node: ast.ClassDef):
        # record class as export at top-level
        if isinstance(getattr(node, "parent", None), ast.Module):
            self.exports.add(node.name)
        self.generic_visit(node)

def attach_parents(tree: ast.AST):
    for node in ast.walk(tree):
        for child in ast.iter_child_nodes(node):
            child.parent = node

# ----------------------------
# Repo parsing
# ----------------------------
def extract_repo_info(repo_dir: str):
    chunks = []
    files_info = {}

    for root, _, files in os.walk(repo_dir):
        for file in files:
            if not file.endswith(".py"):
                continue
            file_path = os.path.join(root, file)
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    src = f.read()
                tree = ast.parse(src)
                attach_parents(tree)
                analyzer = FileAnalyzer(file_path, src)
                analyzer.visit(tree)

                files_info[file_path] = {
                    "imports": analyzer.imports,
                    "exports": sorted(list(analyzer.exports))
                }
                for chunk in analyzer.chunks:
                    chunks.append(chunk)
            except Exception as e:
                print(f"⚠ Could not parse {file_path}: {e}")

    return chunks, files_info

# ----------------------------
# Resolve dependencies across files
# ----------------------------
def resolve_dependencies(chunks: List[Dict], files_info: Dict[str, Dict]):
    """
    - Build a map from symbol -> files that export that symbol
    - For each chunk, resolve its called_functions to:
        * chunk-level target(s) (same function name in other file) OR
        * file-level references (if call is module.func and module maps to an imported module)
    """
    # Build symbol -> file map
    symbol_to_files: Dict[str, List[str]] = {}
    file_to_exports = files_info
    for file_path, info in file_to_exports.items():
        for sym in info.get("exports", []):
            symbol_to_files.setdefault(sym, []).append(file_path)

    # Also map module names from imports to file paths (best-effort: module name -> file(s) in repo)
    # e.g., import utils -> look for repo/.../utils.py or package
    # Build a filename basename -> file_path map for quick heuristics
    basename_to_files = {}
    for file_path in file_to_exports:
        basename = os.path.splitext(os.path.basename(file_path))[0]
        basename_to_files.setdefault(basename, []).append(file_path)

    # Resolve per-chunk dependencies
    for chunk in chunks:
        called = chunk.get("called_functions", [])
        resolved_chunk_targets = []   # list of dicts: {"function": fn, "target_files": [...]}
        unresolved = []
        referenced_files = set()

        for call in called:
            # If it's dot notation like module.func or pkg.module.func
            if "." in call:
                left, right = call.split(".", 1)
                # attempt to map left (module name) to files in repo by basename
                possible = basename_to_files.get(left, [])
                # if right is exported in any of those
                matched_files = []
                for pf in possible:
                    if right in file_to_exports.get(pf, {}).get("exports", []):
                        matched_files.append(pf)
                if matched_files:
                    resolved_chunk_targets.append({"function": call, "target_files": matched_files})
                    referenced_files.update(matched_files)
                else:
                    # maybe it's an instance method or external; leave unresolved but store file-level reference if module matched
                    if possible:
                        referenced_files.update(possible)
                    unresolved.append(call)
            else:
                # simple name; find files that export this symbol
                target_files = symbol_to_files.get(call, [])
                if target_files:
                    resolved_chunk_targets.append({"function": call, "target_files": target_files})
                    referenced_files.update(target_files)
                else:
                    unresolved.append(call)

        chunk["resolved_calls"] = resolved_chunk_targets
        chunk["unresolved_calls"] = unresolved
        chunk["referenced_files"] = sorted(list(referenced_files))

    return chunks

