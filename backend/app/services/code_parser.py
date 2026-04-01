import ast
import os
from typing import List, Dict, Any
from pathlib import Path
import re

from ..core.logger import get_logger
from ..core.exceptions import IngestionException

logger = get_logger(__name__)

class CodeParser:
    """Parse and extract information from code files"""
    
    @staticmethod
    async def parse_file(file_path: Path, content: str) -> Dict[str, Any]:
        """Parse a code file and extract structured information"""
        try:
            logger.debug(f"Parsing file: {file_path}")
            
            # Determine file type based on extension
            file_ext = file_path.suffix.lower()
            
            # Extract different types of information based on language
            if file_ext == '.py':
                return await CodeParser._parse_python(file_path, content)
            elif file_ext in ['.js', '.ts']:
                return await CodeParser._parse_javascript(file_path, content)
            elif file_ext in ['.java']:
                return await CodeParser._parse_java(file_path, content)
            elif file_ext in ['.cpp', '.c', '.h']:
                return await CodeParser._parse_cpp(file_path, content)
            else:
                # Generic parsing for other languages
                return await CodeParser._parse_generic(file_path, content)
                
        except Exception as e:
            logger.error(f"Failed to parse file {file_path}: {str(e)}")
            raise IngestionException(f"Failed to parse file {file_path}: {str(e)}")
    
    @staticmethod
    async def _parse_python(file_path: Path, content: str) -> Dict[str, Any]:
        """Parse Python files using AST"""
        try:
            tree = ast.parse(content)
            
            # Extract information
            imports = []
            functions = []
            classes = []
            
            for node in ast.walk(tree):
                if isinstance(node, ast.Import):
                    for alias in node.names:
                        imports.append(alias.name)
                elif isinstance(node, ast.ImportFrom):
                    module = node.module or ''
                    for alias in node.names:
                        imports.append(f"{module}.{alias.name}")
                elif isinstance(node, ast.FunctionDef):
                    functions.append({
                        'name': node.name,
                        'line': node.lineno,
                        'docstring': ast.get_docstring(node)
                    })
                elif isinstance(node, ast.ClassDef):
                    classes.append({
                        'name': node.name,
                        'line': node.lineno,
                        'docstring': ast.get_docstring(node)
                    })
            
            return {
                'language': 'python',
                'file_path': str(file_path),
                'imports': imports,
                'functions': functions,
                'classes': classes,
                'content': content
            }
            
        except SyntaxError as e:
            logger.warning(f"Syntax error in Python file {file_path}: {str(e)}")
            # Fall back to generic parsing
            return await CodeParser._parse_generic(file_path, content)
    
    @staticmethod
    async def _parse_javascript(file_path: Path, content: str) -> Dict[str, Any]:
        """Parse JavaScript/TypeScript files (simplified)"""
        # For production, consider using tree-sitter or similar
        # This is a simplified version
        
        imports = re.findall(r'(?:import|require)\s*\(?[\'"]([^\'"]+)[\'"]', content)
        functions = re.findall(r'(?:function|const|let|var)\s+(\w+)\s*=', content)
        
        return {
            'language': 'javascript',
            'file_path': str(file_path),
            'imports': list(set(imports)),
            'functions': functions,
            'content': content
        }
    
    @staticmethod
    async def _parse_java(file_path: Path, content: str) -> Dict[str, Any]:
        """Parse Java files (simplified)"""
        imports = re.findall(r'import\s+([^;]+);', content)
        classes = re.findall(r'(?:public|private|protected)?\s*class\s+(\w+)', content)
        methods = re.findall(r'(?:public|private|protected)?\s*(?:static)?\s*[\w<>\[\]]+\s+(\w+)\s*\([^)]*\)', content)
        
        return {
            'language': 'java',
            'file_path': str(file_path),
            'imports': imports,
            'classes': classes,
            'methods': methods,
            'content': content
        }
    
    @staticmethod
    async def _parse_cpp(file_path: Path, content: str) -> Dict[str, Any]:
        """Parse C/C++ files (simplified)"""
        includes = re.findall(r'#include\s+[<"]([^>"]+)[>"]', content)
        functions = re.findall(r'[\w:]+\s+(\w+)\s*\([^)]*\)\s*{', content)
        
        return {
            'language': 'cpp',
            'file_path': str(file_path),
            'includes': includes,
            'functions': functions,
            'content': content
        }
    
    @staticmethod
    async def _parse_generic(file_path: Path, content: str) -> Dict[str, Any]:
        """Generic file parsing for unsupported languages"""
        return {
            'language': 'unknown',
            'file_path': str(file_path),
            'content': content
        }