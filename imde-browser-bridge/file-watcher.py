#!/usr/bin/env python3
"""
IMDE Bridge File Watcher & Analyzer
Automatically watches, analyzes, and reports on all files sent via bridge
Now with SmolVLM2 visual understanding via llama-server!
"""

import os
import sys
import time
import json
import asyncio
import subprocess
import base64
import requests
import wave
import numpy as np
from pathlib import Path
from datetime import datetime
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
import threading

# Try to import sherpa_onnx for Kokoro TTS
try:
    import sherpa_onnx
    KOKORO_AVAILABLE = True
except ImportError:
    KOKORO_AVAILABLE = False
    print("⚠️  sherpa_onnx not available, Kokoro TTS disabled")

# Add bridge root to path
BRIDGE_ROOT = Path(__file__).resolve().parent
UPLOAD_DIR = BRIDGE_ROOT / "uploads"
DOWNLOAD_DIR = BRIDGE_ROOT / "downloads"
SKILLS_DIR = BRIDGE_ROOT / "skills"

# SmolVLM2 llama-server endpoint
SMOLVLM2_URL = "http://127.0.0.1:8080/v1/chat/completions"
SMOLVLM2_MODEL = "SmolVLM2-500M-Video-Instruct"

# Kokoro TTS (sherpa-onnx) - Default TTS Engine
KOKORO_MODEL_DIR = "/root/tts/kokoro-int8-multi-lang-v1_1"
KOKORO_DEFAULT_SPEAKER = 0
KOKORO_DEFAULT_SPEED = 1.0

# Check if Kokoro model exists
KOKORO_MODEL_EXISTS = os.path.exists(KOKORO_MODEL_DIR) and os.path.exists(os.path.join(KOKORO_MODEL_DIR, "model.int8.onnx"))

# Import video understanding
sys.path.insert(0, str(BRIDGE_ROOT / ".claude" / "skills" / "video-understand" / "scripts"))

class FileAnalyzer:
    """Analyzes different file types and extracts information"""

    def __init__(self):
        self.results = {}
        self.smolvlm2_available = self._check_smolvlm2()
        self.kokoro_tts = self._init_kokoro_tts()

    def _init_kokoro_tts(self):
        """Initialize Kokoro TTS as default TTS engine"""
        try:
            import sherpa_onnx
            import os

            model_dir = KOKORO_MODEL_DIR
            lex = ",".join(f"{model_dir}/{f}" for f in ("lexicon-us-en.txt", "lexicon-zh.txt") if os.path.exists(f"{model_dir}/{f}"))

            cfg = sherpa_onnx.OfflineTtsConfig(
                model=sherpa_onnx.OfflineTtsModelConfig(
                    kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                        model=f"{model_dir}/model.int8.onnx",
                        voices=f"{model_dir}/voices.bin",
                        tokens=f"{model_dir}/tokens.txt",
                        data_dir=f"{model_dir}/espeak-ng-data",
                        lexicon=lex),
                    num_threads=2))

            tts = sherpa_onnx.OfflineTts(cfg)
            print("✅ Kokoro TTS initialized as default TTS engine")
            return tts
        except Exception as e:
            print(f"⚠️  Kokoro TTS initialization failed: {e}")
            return None

    def generate_tts(self, text: str, speaker: int = KOKORO_DEFAULT_SPEAKER, speed: float = KOKORO_DEFAULT_SPEED, output_path: str = None) -> str:
        """Generate TTS using Kokoro (default engine)"""
        if not self.kokoro_tts:
            raise RuntimeError("Kokoro TTS not available")

        if output_path is None:
            output_path = f"/tmp/tts_{int(time.time())}.wav"

        a = self.kokoro_tts.generate(text, sid=speaker, speed=speed)

        s = (np.array(a.samples) * 32767).astype(np.int16)
        with wave.open(output_path, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(a.sample_rate)
            w.writeframes(s.tobytes())

        return output_path

    def _check_smolvlm2(self) -> bool:
        """Check if SmolVLM2 llama-server is running"""
        try:
            response = requests.get("http://127.0.0.1:8080/health", timeout=2)
            return response.status_code == 200 and response.json().get("status") == "ok"
        except:
            return False

    def analyze_image_with_smolvlm2(self, file_path: Path, prompt: str = "Describe this image in detail") -> dict:
        """Analyze image using SmolVLM2 via llama-server"""
        if not self.smolvlm2_available:
            return {"error": "SmolVLM2 server not available"}

        try:
            with open(file_path, "rb") as f:
                img_b64 = base64.b64encode(f.read()).decode()

            request = {
                "model": SMOLVLM2_MODEL,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{img_b64}"}}
                        ]
                    }
                ],
                "max_tokens": 300
            }

            response = requests.post(SMOLVLM2_URL, headers={"Content-Type": "application/json"}, json=request, timeout=60)
            result = response.json()

            if "choices" in result and result["choices"]:
                description = result["choices"][0]["message"]["content"]
                return {
                    "visual_description": description,
                    "model": SMOLVLM2_MODEL,
                    "tokens_used": result.get("usage", {}).get("total_tokens", 0)
                }
            return {"error": "No response from SmolVLM2"}
        except Exception as e:
            return {"error": f"SmolVLM2 analysis failed: {e}"}

    def analyze_video_with_smolvlm2(self, file_path: Path, prompt: str = "Describe what happens in this video") -> dict:
        """Analyze video using SmolVLM2 via frame extraction"""
        if not self.smolvlm2_available:
            return {"error": "SmolVLM2 server not available"}

        try:
            # Extract frames using ffmpeg
            frame_dir = file_path.parent / f"{file_path.stem}_frames"
            frame_dir.mkdir(exist_ok=True)

            subprocess.run([
                "ffmpeg", "-i", str(file_path),
                "-vf", "fps=1", str(frame_dir / "frame_%03d.jpg"), "-y"
            ], capture_output=True, timeout=60)

            # Read and encode frames
            frames = []
            for frame_file in sorted(frame_dir.glob("frame_*.jpg")):
                try:
                    with open(frame_file, "rb") as f:
                        frames.append(base64.b64encode(f.read()).decode())
                except:
                    break

            if not frames:
                return {"error": "No frames extracted"}

            # Create request with multiple images
            content = [{"type": "text", "text": prompt}]
            for i, frame_b64 in enumerate(frames[:10]):  # Limit to 10 frames
                content.append({"type": "text", "text": f"Frame {i+1}:"})
                content.append({"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{frame_b64}"}})

            request = {
                "model": SMOLVLM2_MODEL,
                "messages": [{"role": "user", "content": content}],
                "max_tokens": 400
            }

            response = requests.post(SMOLVLM2_URL, headers={"Content-Type": "application/json"}, json=request, timeout=120)
            result = response.json()

            if "choices" in result and result["choices"]:
                description = result["choices"][0]["message"]["content"]
                return {
                    "visual_description": description,
                    "frames_analyzed": len(frames),
                    "model": SMOLVLM2_MODEL,
                    "tokens_used": result.get("usage", {}).get("total_tokens", 0)
                }
            return {"error": "No response from SmolVLM2"}
        except Exception as e:
            return {"error": f"SmolVLM2 video analysis failed: {e}"}

    def analyze_image(self, file_path: Path) -> dict:
        """Analyze image file using file command and basic metadata"""
        result = {
            "type": "image",
            "file": str(file_path),
            "size": file_path.stat().st_size,
            "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
        }

        # Get detailed info using file command
        try:
            output = subprocess.run(
                ["file", str(file_path)],
                capture_output=True, text=True, check=True
            )
            result["file_info"] = output.stdout.strip()
        except:
            result["file_info"] = "Could not determine file type"

        # Get dimensions using ffprobe if available
        try:
            output = subprocess.run(
                ["ffprobe", "-v", "error", "-select_streams", "v:0",
                 "-show_entries", "stream=width,height", "-of", "csv=p=0", str(file_path)],
                capture_output=True, text=True, check=True
            )
            if output.stdout.strip():
                w, h = output.stdout.strip().split(',')
                result["dimensions"] = {"width": int(w), "height": int(h)}
        except:
            pass

        # Use SmolVLM2 for visual description
        try:
            smolvlm2_result = self.analyze_image_with_smolvlm2(file_path)
            result["smolvlm2_visual"] = smolvlm2_result
        except Exception as e:
            result["smolvlm2_error"] = f"SmolVLM2 visual analysis failed: {e}"

        return result

    def analyze_video(self, file_path: Path) -> dict:
        """Analyze video file using ffprobe and video-understand skill"""
        result = {
            "type": "video",
            "file": str(file_path),
            "size": file_path.stat().st_size,
            "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
        }

        # Get video info using ffprobe
        try:
            output = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries",
                 "format=duration,bit_rate,format_name",
                 "-show_entries", "stream=width,height,codec_name,avg_frame_rate",
                 "-of", "json", str(file_path)],
                capture_output=True, text=True, check=True
            )
            info = json.loads(output.stdout)
            result["format"] = info.get("format", {})
            result["streams"] = info.get("streams", [])
        except Exception as e:
            result["error"] = f"ffprobe failed: {e}"

        # Use video-understand skill for frame extraction and transcription
        try:
            script_path = BRIDGE_ROOT / ".claude" / "skills" / "video-understand" / "scripts" / "understand_video.py"
            if script_path.exists():
                output = subprocess.run(
                    ["python3", str(script_path), str(file_path), "-m", "scene", "--max-frames", "10", "-q"],
                    capture_output=True, text=True, check=True, timeout=300
                )
                video_analysis = json.loads(output.stdout)
                result["video_analysis"] = video_analysis
        except Exception as e:
            result["video_analysis_error"] = f"Video analysis failed: {e}"

        # Use SmolVLM2 for visual description
        try:
            smolvlm2_result = self.analyze_video_with_smolvlm2(file_path)
            result["smolvlm2_visual"] = smolvlm2_result
        except Exception as e:
            result["smolvlm2_error"] = f"SmolVLM2 visual analysis failed: {e}"

        return result

    def analyze_audio(self, file_path: Path) -> dict:
        """Analyze audio file"""
        result = {
            "type": "audio",
            "file": str(file_path),
            "size": file_path.stat().st_size,
            "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
        }

        try:
            output = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries",
                 "format=duration,bit_rate,format_name",
                 "-show_entries", "stream=codec_name,sample_rate,channels",
                 "-of", "json", str(file_path)],
                capture_output=True, text=True, check=True
            )
            info = json.loads(output.stdout)
            result["format"] = info.get("format", {})
            result["streams"] = info.get("streams", [])
        except Exception as e:
            result["error"] = f"ffprobe failed: {e}"

        return result

    def analyze_document(self, file_path: Path) -> dict:
        """Analyze document files (PDF, text, etc.)"""
        result = {
            "type": "document",
            "file": str(file_path),
            "size": file_path.stat().st_size,
            "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
        }

        # For text files, read content
        if file_path.suffix.lower() in ['.txt', '.md', '.json', '.py', '.js', '.html', '.css']:
            try:
                content = file_path.read_text(encoding='utf-8', errors='ignore')
                result["content_preview"] = content[:2000]
                result["line_count"] = len(content.splitlines())
                result["char_count"] = len(content)
            except Exception as e:
                result["error"] = f"Could not read text file: {e}"

        # For PDFs, try to get page count
        elif file_path.suffix.lower() == '.pdf':
            try:
                output = subprocess.run(
                    ["pdfinfo", str(file_path)],
                    capture_output=True, text=True, check=True
                )
                result["pdf_info"] = output.stdout
            except:
                try:
                    output = subprocess.run(
                        ["pdftotext", str(file_path), "-"],
                        capture_output=True, text=True, check=True
                    )
                    result["text_preview"] = output.stdout[:2000]
                except:
                    result["error"] = "Could not extract PDF info"

        return result

    def analyze_file(self, file_path: Path) -> dict:
        """Main analysis dispatcher based on file type"""
        if not file_path.exists():
            return {"error": "File not found", "file": str(file_path)}

        suffix = file_path.suffix.lower()

        # Images
        if suffix in ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.svg']:
            return self.analyze_image(file_path)

        # Videos
        elif suffix in ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv', '.m4v']:
            return self.analyze_video(file_path)

        # Audio
        elif suffix in ['.mp3', '.wav', '.flac', '.aac', '.ogg', '.m4a', '.wma']:
            return self.analyze_audio(file_path)

        # Documents
        elif suffix in ['.pdf', '.txt', '.md', '.json', '.doc', '.docx']:
            return self.analyze_document(file_path)

        # Code files
        elif suffix in ['.py', '.js', '.ts', '.jsx', '.tsx', '.java', '.cpp', '.c', '.h', '.go', '.rs', '.rb', '.php']:
            return self.analyze_document(file_path)

        # Archives
        elif suffix in ['.zip', '.tar', '.gz', '.rar', '.7z']:
            return {"type": "archive", "file": str(file_path), "size": file_path.stat().st_size}

        # Default
        else:
            try:
                output = subprocess.run(
                    ["file", str(file_path)],
                    capture_output=True, text=True, check=True
                )
                return {
                    "type": "unknown",
                    "file": str(file_path),
                    "size": file_path.stat().st_size,
                    "file_info": output.stdout.strip()
                }
            except:
                return {
                    "type": "unknown",
                    "file": str(file_path),
                    "size": file_path.stat().st_size
                }

class BridgeWatcher(FileSystemEventHandler):
    """Watches bridge uploads/downloads directories for new files"""

    def __init__(self, analyzer: FileAnalyzer):
        self.analyzer = analyzer
        self.processing = set()

    def on_created(self, event):
        if event.is_directory:
            return
        self._process_file(Path(event.src_path))

    def on_moved(self, event):
        if event.is_directory:
            return
        self._process_file(Path(event.dest_path))

    def _process_file(self, file_path: Path):
        """Process a new file with debouncing"""
        # Skip temp files
        if file_path.name.startswith('.') or file_path.name.endswith('.tmp') or file_path.name.endswith('.part'):
            return

        # Debounce - wait for file to be fully written
        if file_path in self.processing:
            return

        self.processing.add(file_path)

        # Wait a bit for file to complete
        time.sleep(1)

        # Check if file is still being written
        try:
            size1 = file_path.stat().st_size
            time.sleep(0.5)
            size2 = file_path.stat().st_size
            if size1 != size2:
                time.sleep(1)  # Wait more
        except:
            pass

        print(f"\n{'='*60}")
        print(f"📥 NEW FILE DETECTED: {file_path.name}")
        print(f"📁 Path: {file_path}")
        print(f"📊 Size: {file_path.stat().st_size / 1024:.1f} KB")
        print(f"🕐 Time: {datetime.now().isoformat()}")
        print(f"{'='*60}")

        # Analyze the file
        try:
            result = self.analyzer.analyze_file(file_path)
            self._print_analysis(result)
        except Exception as e:
            print(f"❌ Analysis error: {e}")
        finally:
            self.processing.discard(file_path)

    def _print_analysis(self, result: dict):
        """Print formatted analysis results"""
        print(f"\n📋 ANALYSIS RESULT:")
        print(f"   Type: {result.get('type', 'unknown')}")
        print(f"   File: {result.get('file', 'N/A')}")
        print(f"   Size: {result.get('size', 0) / 1024:.1f} KB")

        if 'dimensions' in result:
            print(f"   Dimensions: {result['dimensions']['width']}x{result['dimensions']['height']}")

        if 'format' in result:
            fmt = result['format']
            if 'duration' in fmt:
                print(f"   Duration: {float(fmt['duration']):.2f}s")
            if 'bit_rate' in fmt:
                print(f"   Bitrate: {int(fmt['bit_rate']) / 1000:.0f} kbps")

        if 'video_analysis' in result:
            va = result['video_analysis']
            print(f"   Frames extracted: {va.get('frame_count', 0)}")
            if 'transcript' in va and va['transcript']:
                print(f"   Transcript segments: {len(va['transcript'])}")
                full_text = va.get('text', '')
                if full_text:
                    print(f"   Transcript preview: {full_text[:200]}...")

        if 'smolvlm2_visual' in result:
            sv = result['smolvlm2_visual']
            if 'visual_description' in sv:
                print(f"   🎨 SmolVLM2 Visual: {sv['visual_description'][:300]}...")
                if 'frames_analyzed' in sv:
                    print(f"   Frames analyzed: {sv['frames_analyzed']}")
            elif 'error' in sv:
                print(f"   ⚠️ SmolVLM2: {sv['error']}")

        if 'content_preview' in result:
            print(f"   Content preview: {result['content_preview'][:200]}...")

        if 'text_preview' in result:
            print(f"   Text preview: {result['text_preview'][:200]}...")

        if 'pdf_info' in result:
            for line in result['pdf_info'].split('\n'):
                if ':' in line:
                    print(f"   {line}")

        if 'error' in result:
            print(f"   ⚠️ Error: {result['error']}")

        if 'file_info' in result:
            print(f"   File info: {result['file_info']}")

        print(f"{'='*60}\n")

async def start_watcher():
    """Start the file watcher"""
    analyzer = FileAnalyzer()
    watcher = BridgeWatcher(analyzer)

    observer = Observer()

    # Watch uploads directory
    if UPLOAD_DIR.exists():
        observer.schedule(watcher, str(UPLOAD_DIR), recursive=False)
        print(f"👁️  Watching: {UPLOAD_DIR}")

    # Watch downloads directory
    if DOWNLOAD_DIR.exists():
        observer.schedule(watcher, str(DOWNLOAD_DIR), recursive=False)
        print(f"👁️  Watching: {DOWNLOAD_DIR}")

    observer.start()
    print(f"\n✅ File watcher started!")
    print(f"📁 Upload dir: {UPLOAD_DIR}")
    print(f"📁 Download dir: {DOWNLOAD_DIR}")
    print(f"\n🔄 Send files via bridge - they'll be automatically analyzed!")
    print(f"Press Ctrl+C to stop\n")

    try:
        while True:
            await asyncio.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
        print("\n🛑 Stopping watcher...")
    observer.join()

def scan_existing():
    """Scan existing files in uploads/downloads"""
    analyzer = FileAnalyzer()

    for dir_path in [UPLOAD_DIR, DOWNLOAD_DIR]:
        if not dir_path.exists():
            continue

        print(f"\n🔍 Scanning existing files in {dir_path.name}...")
        files = list(dir_path.iterdir())
        files = [f for f in files if f.is_file() and not f.name.startswith('.')]

        for file_path in sorted(files, key=lambda x: x.stat().st_mtime, reverse=True):
            print(f"\n{'='*60}")
            print(f"📄 EXISTING FILE: {file_path.name}")
            result = analyzer.analyze_file(file_path)
            print(f"   Type: {result.get('type', 'unknown')}")
            print(f"   Size: {result.get('size', 0) / 1024:.1f} KB")

            if 'dimensions' in result:
                print(f"   Dimensions: {result['dimensions']['width']}x{result['dimensions']['height']}")
            if 'video_analysis' in result:
                va = result['video_analysis']
                print(f"   Frames: {va.get('frame_count', 0)}")
                if va.get('text'):
                    print(f"   Transcript: {va['text'][:150]}...")
            if 'smolvlm2_visual' in result:
                sv = result['smolvlm2_visual']
                if 'visual_description' in sv:
                    print(f"   🎨 SmolVLM2: {sv['visual_description'][:200]}...")
                elif 'error' in sv:
                    print(f"   ⚠️ SmolVLM2: {sv['error']}")
            if 'content_preview' in result:
                print(f"   Content: {result['content_preview'][:150]}...")
            print(f"{'='*60}")

if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="IMDE Bridge File Watcher & Analyzer")
    parser.add_argument("--scan", action="store_true", help="Scan existing files only")
    parser.add_argument("--watch", action="store_true", help="Watch for new files (default)")

    args = parser.parse_args()

    if args.scan:
        scan_existing()
    else:
        asyncio.run(start_watcher())