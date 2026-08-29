# Model Directory

Place your trained model GGUF file here.

## Required File
- **Filename**: `solo_llama3.gguf`
- **Full path**: `backend/app/models/solo_llama3.gguf`

## How to Export from Google Colab
Run the following cell in your Google Colab notebook:

```python
# Export model to GGUF format (CPU-friendly)
model.save_pretrained_gguf(
    "solo_llama3_gguf",
    tokenizer,
    quantization_method = "q4_k_m"
)

# Copy to Google Drive
import shutil, os
os.makedirs("/content/drive/MyDrive/solo_llama3_gguf", exist_ok=True)
shutil.copytree("solo_llama3_gguf", "/content/drive/MyDrive/solo_llama3_gguf", dirs_exist_ok=True)
print("✅ GGUF model saved to your Google Drive in folder: solo_llama3_gguf")
```

After that:
1. Open Google Drive in your browser
2. Find the folder `solo_llama3_gguf`
3. Download the `.gguf` file inside it
4. Rename it to `solo_llama3.gguf`
5. Place it in this folder: `backend/app/models/solo_llama3.gguf`

## Fallback
If the model file is not found, the system will automatically fall back to heuristic-based
classification and will show a warning in the backend console.

Tonight (Now):
  ✅ Clear 5 GB in Google Drive
  ✅ Run the Colab cell above
  ✅ Wait ~30 min → GGUF saved to Drive
  ✅ Close everything — go to sleep 😴

Tomorrow (WiFi / whenever):
  ✅ Open Google Drive
  ✅ Find: solo_llama3_gguf → solo_llama3.gguf
  ✅ Download to PC
  ✅ Place in: backend/app/models/solo_llama3.gguf
  ✅ Done! 🎉
