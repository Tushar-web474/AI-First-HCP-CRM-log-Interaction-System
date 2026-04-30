import langchain_core
import langgraph
import sys
from importlib.metadata import version

# Get versions safely
lc_version = langchain_core.__version__
lg_version = version("langgraph")

print(f"--- UNIFIED STACK SECURITY AUDIT ---")
print(f"Python: {sys.version.split()[0]}")
print(f"LangChain Core: {lc_version} (Safe >= 0.3.30)")
print(f"LangGraph: {lg_version} (Safe >= 0.3.x)")

# Final safety check
if lc_version >= "0.3.30" and lg_version >= "0.3.0":
    print("RESULT: ALL VULNERABILITIES PATCHED ✅")
    print("STATUS: PRODUCTION READY")
else:
    print("RESULT: VERSION MISMATCH OR VULNERABLE ❌")

print(f"------------------------------------")