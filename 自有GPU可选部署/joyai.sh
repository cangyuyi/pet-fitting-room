#!/usr/bin/env bash
# 可选的自有 GPU 服务。由用户在专用 Linux 环境中明确执行，网页不会运行这个脚本。
set -euo pipefail
op="${1:-plan}"
gpu="${2:-5090}"
root="${JOY_HOME:-$HOME/joy-pet-service}"
repo="$root/JoyAI-Video-Edit"
envdir="$root/conda"
assets="$root/weights"
dit="$assets/JoyAI-Video-Edit/dit/joyai_video_edit_dit_1101_face++.pth"
vae="$assets/JoyAI-Video-Edit/vae"
mimo="$assets/MiMo-VL-7B-RL-2508"
pin='079ac87bd7532e1499ad668460e913c314f0e41d'
pinVideo='a70fc34d8dd8609cb25f458b2f48bb48b3c2fac6'
pinText='576d4dd8f0501c1d00b386a46d3077f0b066c082'
port="${JOY_PORT:-8080}"
fail(){ printf '%s\n' "$1" >&2; exit 2; }
case "$gpu" in
  5090) width=840; height=480; fps=24; sage=1;;
  pro6000) width=1248; height=720; fps=16; sage=0;;
  *) fail '显卡配置只接受 5090 或 pro6000。';;
esac
case "$op" in
 plan)
   printf '%s\n' "配置 ${gpu}，服务 $width × ${height}，目标 $fps 帧/秒。" "代码 $pin" "工作区 $root" "模型与必需编码器约 47 GiB，另需编译、缓存与环境空间。" "仅监听 127.0.0.1:${port}。未执行安装、下载或计费操作。"
   exit 0;;
 health)
   curl --max-time 15 --fail --show-error --silent "http://127.0.0.1:$port/health";echo;exit 0;;
 setup|weights|check|serve) ;;
 *) fail '可用操作为 plan / setup / weights / check / serve / health';;
esac
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || fail '需要 Linux x86-64 和对应的 NVIDIA 显卡。'
command -v conda >/dev/null || fail '请在拥有 Conda 的专用机器上运行。'
command -v nvidia-smi >/dev/null || fail '找不到 NVIDIA 驱动。'
nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
[[ "$root" = /* && "$root" != / ]] || fail 'JOY_HOME 请使用专用绝对目录。'
conda_root="$(conda info --base)"
source "$conda_root/etc/profile.d/conda.sh"
if [[ "$op" == setup ]]; then
 mkdir -p "$root"
 if [[ ! -d "$repo/.git" ]]; then
  git clone https://github.com/jd-opensource/JoyAI-Video-Edit.git "$repo"
  git -C "$repo" checkout --detach "$pin"
 fi
 if [[ ! -d "$envdir/conda-meta" ]]; then conda create -y -p "$envdir" python=3.10; fi
fi
[[ -d "$envdir/conda-meta" && -d "$repo/.git" ]] || fail '尚未准备环境，请先执行 setup。'
[[ "$(git -C "$repo" rev-parse HEAD)" == "$pin" ]] || fail '仓库版本与已核验版本不匹配。可指定新的 JOY_HOME 重新安装。'
conda activate "$envdir"
export CUDA_HOME="$CONDA_PREFIX"
cd "$repo"
if [[ "$op" == setup ]]; then
 python -m pip install --upgrade pip wheel setuptools
 python -m pip install -r deploy/requirements.txt
 conda install -y -p "$envdir" -c conda-forge cuda-nvcc=12.8 cuda-cudart-dev=12.8 libcublas-dev libcusparse-dev libcusolver-dev
 nvcc --list-gpu-code | grep sm_120
 mkdir -p deploy/tmp
 if [[ ! -d deploy/tmp/cutlass/.git ]]; then
  git clone https://github.com/NVIDIA/cutlass.git deploy/tmp/cutlass
  git -C deploy/tmp/cutlass checkout --detach dcf215af
 fi
 [[ "$(git -C deploy/tmp/cutlass rev-parse HEAD)" == dcf215af* ]] || fail '请检查 CUTLASS 版本。'
 export JOYOMNI_OPS_CUTLASS_DIR="$repo/deploy/tmp/cutlass"
 export JOYOMNI_OPS_CUDA_ARCHS=120a
 export MAX_JOBS="${MAX_JOBS:-6}"
 python -m pip install --no-build-isolation ./deploy/joyomni_ops
 if [[ "$sage" == 1 ]]; then
  if [[ ! -d deploy/tmp/SageAttention/.git ]]; then
   git clone https://github.com/thu-ml/SageAttention.git deploy/tmp/SageAttention
   git -C deploy/tmp/SageAttention checkout --detach d1a57a546c3d395b1ffcbeecc66d81db76f3b4b5
  fi
  (
    cd deploy/tmp/SageAttention
    [[ "$(git rev-parse HEAD)" == d1a57a546c3d395b1ffcbeecc66d81db76f3b4b5 ]] || fail '请检查 SageAttention 版本。'
    if git apply --check ../../sageattention-cudagraph-stream.patch; then
     git apply ../../sageattention-cudagraph-stream.patch
    else
     git apply --reverse --check ../../sageattention-cudagraph-stream.patch
    fi
    EXT_PARALLEL=2 TORCH_CUDA_ARCH_LIST=12.0 NVCC_APPEND_FLAGS="--threads 4" python setup.py install
  )
 fi
 echo '依赖构建完成。接下来按需运行 weights 下载官方权重。'
 exit 0
fi
if [[ "$op" == weights ]]; then
 mkdir -p "$assets"
 hf download jdopensource/JoyAI-Video-Edit --revision "$pinVideo" --include 'dit/joyai_video_edit_dit_1101_face++.pth' 'vae/*' --local-dir "$assets/JoyAI-Video-Edit"
 hf download XiaomiMiMo/MiMo-VL-7B-RL-2508 --revision "$pinText" --local-dir "$mimo"
 exit 0
fi
[[ -s "$dit" && -s "$vae/config.json" && -s "$vae/diffusion_pytorch_model.safetensors" && -s "$mimo/model.safetensors.index.json" ]] || fail '缺少必要权重，请先执行 weights。'
python - "$gpu" "$mimo" "$dit" "$vae" <<'PY'
from pathlib import Path
import sys, torch, json, importlib
card, root, dit, vae=sys.argv[1:]
assert torch.cuda.is_available() and torch.cuda.get_device_capability(0)==(12,0), "请检查显卡和 CUDA 版本"
assert Path(dit).stat().st_size==32527642399, "DiT 大小异常"
assert (Path(vae)/"diffusion_pytorch_model.safetensors").stat().st_size==1534679470, "VAE 大小异常"
for name in set(json.loads((Path(root)/"model.safetensors.index.json").read_text())["weight_map"].values()):
    assert (Path(root)/name).is_file(), name
if card=="5090": importlib.import_module("sageattention")
print(torch.cuda.get_device_name(), torch.__version__)
PY
cd deploy
export PYTHONPATH="$PWD"
export JOYOMNI_FA4_ATTN=0 JOYOMNI_PE_BACKEND=none JOYOMNI_SAGE_ATTN="$sage" JOYOMNI_FP8_FAST_ACCUM="$sage" JOYOMNI_LOW_VRAM="$sage"
export JOYOMNI_FP8_IMG=1 JOYOMNI_FP8_TXT=1 JOYOMNI_CUDA_GRAPH=1
export TORCHINDUCTOR_CACHE_DIR="$root/cache-$gpu/inductor" TRITON_CACHE_DIR="$root/cache-$gpu/triton" CUDA_CACHE_PATH="$root/cache-$gpu/cuda"
export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True TORCHINDUCTOR_FX_GRAPH_CACHE=1
mkdir -p "$TORCHINDUCTOR_CACHE_DIR" "$TRITON_CACHE_DIR" "$CUDA_CACHE_PATH"
if [[ "$op" == check ]]; then
 python xvideo/serving/serve_joyomni_streaming.py --help >/dev/null
 echo '已检查入口、GPU 和模型文件，仍需用实际生成验证加载与推理。'
 exit 0
fi
# 明确省略 --record-dir，避免服务器按会话保存输入输出。
exec python -u xvideo/serving/serve_joyomni_streaming.py \
 --dit-ckpt "$dit" --vae-ckpt "$vae" --text-encoder-ckpt "$mimo" \
 --device cuda:0 --vae-encode-device cuda:0 --vae-decode-device cuda:0 --vae-pseudo-device cuda:0 --postprocess-device cuda:0 \
 --no-use-pe --pe-backend none --no-face-detection --no-full-body-detection \
 --width "$width" --height "$height" --fps "$fps" --host 127.0.0.1 --port "$port"
