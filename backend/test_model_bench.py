import time
import os
import sys
from llama_cpp import Llama

model_path = os.path.join(os.path.dirname(__file__), "app", "models", "solo_llama3.gguf")
print(f"Checking model path: {model_path}", flush=True)

t0 = time.time()
print("Loading model with optimized parameters (n_threads=6, n_ctx=256, n_batch=512)...", flush=True)
model = Llama(
    model_path=model_path,
    n_ctx=256,
    n_threads=6,
    n_batch=512,
    verbose=False
)
load_time = time.time() - t0
print(f"Loaded successfully in {load_time:.2f}s!", flush=True)

q = "Define what is an operating system and state its primary role."
m = "4"
prompt = f"""Analyze the following exam question and determine its correct SOLO Taxonomy level.

Question: {q}
Allocated Marks: {m}

SOLO Level:"""

print("Running test question inference...", flush=True)
t1 = time.time()
res = model(prompt, max_tokens=6, stop=["\n", "<|eot_id|>", "<|end_of_text|>"], temperature=0.1)
infer_time = time.time() - t1
raw_out = res["choices"][0]["text"].strip()
print(f"--> Question: '{q}'", flush=True)
print(f"--> Raw Output from Fine-Tuned Llama-3: '{raw_out}'", flush=True)
print(f"--> Inference time: {infer_time:.2f} seconds", flush=True)
