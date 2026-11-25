#!/usr/bin/env python3
"""Parse llama.cpp sequence state (.ggsq) -> JSON manifest + per-layer .npy-friendly .bin + stats CSV."""
from __future__ import annotations

import argparse
import json
import struct
import sys
from pathlib import Path

import array
import math

GGSQ_MAGIC = 0x67677371
GGSQ_VERSION = 4

# ggml types (subset)
GGML_TYPE_F16 = 1
GGML_TYPE_Q8_0 = 8
GGML_TYPE_Q4_0 = 2
GGML_TYPE_Q4_1 = 3

QK8_0 = 32
QK4_0 = 32
QK4_1 = 32


def read_u32(f) -> int:
    return struct.unpack("<I", f.read(4))[0]


def read_u64(f) -> int:
    return struct.unpack("<Q", f.read(8))[0]


def read_i32(f) -> int:
    return struct.unpack("<i", f.read(4))[0]


def read_string(f) -> str:
    n = read_u32(f)
    return f.read(n).decode("utf-8", errors="replace")


def _f16_to_f32(h: int) -> float:
    return struct.unpack("<e", struct.pack("<H", h & 0xFFFF))[0]


def dequant_rows(raw: bytes, ggml_type: int, n_embd: int, n_rows: int) -> list[list[float]]:
    """Return list[n_rows][n_embd] float32 values."""
    if ggml_type == GGML_TYPE_F16:
        row_bytes = n_embd * 2
        need = n_rows * row_bytes
        if len(raw) < need:
            raise ValueError(f"f16 need {need} bytes, have {len(raw)}")
        out: list[list[float]] = []
        off = 0
        for _ in range(n_rows):
            row = []
            for _ in range(n_embd):
                h, = struct.unpack_from("<H", raw, off)
                off += 2
                row.append(_f16_to_f32(h))
            out.append(row)
        return out

    if ggml_type == GGML_TYPE_Q8_0:
        row_blocks = (n_embd + QK8_0 - 1) // QK8_0
        out: list[list[float]] = []
        off = 0
        for _ in range(n_rows):
            row = [0.0] * n_embd
            for b_i in range(row_blocks):
                d, = struct.unpack_from("<e", raw, off)
                off += 2
                qs = raw[off : off + QK8_0]
                off += QK8_0
                for i, b in enumerate(qs):
                    col = b_i * QK8_0 + i
                    if col < n_embd:
                        q = b - 256 if b > 127 else b
                        row[col] = float(d) * q
            out.append(row)
        return out

    if ggml_type == GGML_TYPE_Q4_0:
        row_blocks = (n_embd + QK4_0 - 1) // QK4_0
        out: list[list[float]] = []
        off = 0
        for _ in range(n_rows):
            row = [0.0] * n_embd
            for _ in range(row_blocks):
                d, = struct.unpack_from("<e", raw, off)
                off += 2
                packed = raw[off : off + QK4_0 // 2]
                off += QK4_0 // 2
                for i in range(QK4_0 // 2):
                    b = packed[i]
                    q0, q1 = b & 0x0F, b >> 4
                    c0, c1 = 2 * i, 2 * i + 1
                    if c0 < n_embd:
                        row[c0] = float(d) * (q0 - 8)
                    if c1 < n_embd:
                        row[c1] = float(d) * (q1 - 8)
            out.append(row)
        return out

    raise NotImplementedError(f"dequant for ggml type {ggml_type}")


def write_f32_grid(path: Path, grid: list[list[float]]) -> None:
    flat = array.array("f")
    for row in grid:
        flat.extend(row)
    path.write_bytes(flat.tobytes())


def stats(grid: list[list[float]]) -> dict:
    vals = [x for row in grid for x in row]
    n = len(vals)
    mean = sum(vals) / n
    var = sum((x - mean) ** 2 for x in vals) / max(1, n - 1)
    return {"mean": mean, "std": math.sqrt(var), "min": min(vals), "max": max(vals)}


def _read_cells_meta(f, cell_count: int, cell_ext: bool) -> list[dict]:
    cells: list[dict] = []
    for _ in range(cell_count):
        pos = read_i32(f)
        n_seq = read_u32(f)
        ext = None
        if cell_ext:
            x, y, tok = struct.unpack("<iii", f.read(12))
            ext = {"x": x, "y": y, "tok": tok}
        seq_ids = list(struct.unpack(f"<{n_seq}i", f.read(4 * n_seq)))
        cells.append({"pos": pos, "seq_ids": seq_ids, "ext": ext})
    return cells


def _dequant_v_trans_layer(
    raw: bytes, v_type: int, v_el: int, n_embd_v: int, n_cells: int
) -> list[list[float]]:
    """v_trans layout: for each embd dim j, n_cells quantized scalars (one per position)."""
    grid = [[0.0] * n_embd_v for _ in range(n_cells)]
    off = 0
    for j in range(n_embd_v):
        col_raw = raw[off : off + n_cells * v_el]
        off += n_cells * v_el
        if v_type == GGML_TYPE_F16:
            for i in range(n_cells):
                h, = struct.unpack_from("<H", col_raw, i * 2)
                grid[i][j] = _f16_to_f32(h)
        elif v_type == GGML_TYPE_Q8_0:
            for i in range(n_cells):
                d, = struct.unpack_from("<e", col_raw, i * (2 + QK8_0))
                qs = col_raw[i * (2 + QK8_0) + 2 : i * (2 + QK8_0) + 2 + QK8_0]
                # one scalar per cell in transposed V: full block, take first element
                b = qs[0]
                q = b - 256 if b > 127 else b
                grid[i][j] = float(d) * q
        elif v_type == GGML_TYPE_Q4_0:
            for i in range(n_cells):
                d, = struct.unpack_from("<e", col_raw, i * (2 + QK4_0 // 2))
                b0 = col_raw[i * (2 + QK4_0 // 2) + 2]
                q0 = b0 & 0x0F
                grid[i][j] = float(d) * (q0 - 8)
        else:
            raise NotImplementedError(f"v_trans dequant type {v_type}")
    return grid


def _parse_kv_module(
    f,
    out_dir: Path,
    module_id: int,
    cell_ext: bool,
    max_rows: int | None,
) -> dict:
    """One llama_kv_cache::state_write blob (ISWA saves two in a row)."""
    n_stream = read_u32(f)
    mod: dict = {
        "type": "kv_cache",
        "module_id": module_id,
        "name": "iswa_base" if module_id == 0 else f"kv_module_{module_id}",
        "n_stream": n_stream,
        "cells": [],
        "layers": [],
    }
    prefix = f"mod{module_id}"

    for _s in range(n_stream):
        cell_count = read_u32(f)
        if cell_count == 0:
            continue

        cells = _read_cells_meta(f, cell_count, cell_ext)
        mod["cells"].extend(cells)
        n_rows = min(cell_count, max_rows) if max_rows else cell_count

        v_trans = read_u32(f)
        n_layer = read_u32(f)
        n_rot_k = read_u32(f)
        n_rot_v = read_u32(f)
        mod["v_trans"] = bool(v_trans)
        mod["n_layer"] = n_layer
        mod["n_rot_k"] = n_rot_k
        mod["n_rot_v"] = n_rot_v

        for il in range(n_layer):
            k_type = read_i32(f)
            k_row = read_u64(f)
            k_raw = f.read(cell_count * k_row)
            if k_type == GGML_TYPE_F16:
                n_embd_k = k_row // 2
            elif k_type == GGML_TYPE_Q8_0:
                n_embd_k = (k_row // (2 + QK8_0)) * QK8_0
            elif k_type == GGML_TYPE_Q4_0:
                n_embd_k = (k_row // (2 + QK4_0 // 2)) * QK4_0
            else:
                n_embd_k = k_row

            k_arr = dequant_rows(k_raw[: n_rows * k_row], k_type, n_embd_k, n_rows)
            k_path = out_dir / f"{prefix}_layer_{il:02d}_K.f32.bin"
            write_f32_grid(k_path, k_arr)

            layer_info = {
                "module_id": module_id,
                "layer": il,
                "k_type": k_type,
                "k_shape": [len(k_arr), n_embd_k],
                "k_stats": stats(k_arr),
                "k_file": str(k_path),
            }

            if not v_trans:
                v_type = read_i32(f)
                v_row = read_u64(f)
                v_raw = f.read(cell_count * v_row)
                if v_type == GGML_TYPE_F16:
                    n_embd_v = v_row // 2
                elif v_type == GGML_TYPE_Q8_0:
                    n_embd_v = (v_row // (2 + QK8_0)) * QK8_0
                elif v_type == GGML_TYPE_Q4_0:
                    n_embd_v = (v_row // (2 + QK4_0 // 2)) * QK4_0
                else:
                    n_embd_v = v_row
                v_arr = dequant_rows(v_raw[: n_rows * v_row], v_type, n_embd_v, n_rows)
                v_path = out_dir / f"{prefix}_layer_{il:02d}_V.f32.bin"
                write_f32_grid(v_path, v_arr)
                layer_info["v_type"] = v_type
                layer_info["v_shape"] = [len(v_arr), n_embd_v]
                layer_info["v_stats"] = stats(v_arr)
                layer_info["v_file"] = str(v_path)
            else:
                v_type = read_i32(f)
                v_el = read_u32(f)
                n_embd_v = read_u32(f)
                v_raw = f.read(cell_count * n_embd_v * v_el)
                v_arr = _dequant_v_trans_layer(v_raw, v_type, v_el, n_embd_v, n_rows)
                v_path = out_dir / f"{prefix}_layer_{il:02d}_V.f32.bin"
                write_f32_grid(v_path, v_arr)
                layer_info["v_trans"] = True
                layer_info["v_type"] = v_type
                layer_info["v_shape"] = [len(v_arr), n_embd_v]
                layer_info["v_stats"] = stats(v_arr)
                layer_info["v_file"] = str(v_path)

            mod["layers"].append(layer_info)

    return mod


def _looks_like_kv_module(f, file_size: int) -> bool:
    pos = f.tell()
    if pos + 8 > file_size:
        return False
    n_stream = read_u32(f)
    cell_count = read_u32(f)
    f.seek(pos)
    return 1 <= n_stream <= 8 and 1 <= cell_count <= 65536


def parse_ggsq(
    path: Path,
    out_dir: Path,
    max_rows: int | None,
    *,
    cell_ext: bool = False,
    full_session: bool = False,
) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    file_size = path.stat().st_size
    with path.open("rb") as f:
        magic = read_u32(f)
        version = read_u32(f)
        if magic != GGSQ_MAGIC or version != GGSQ_VERSION:
            raise ValueError(f"expected ggsq v{GGSQ_VERSION}, got magic={magic:#x} ver={version}")

        n_tok = read_u32(f)
        tokens = list(struct.unpack(f"<{n_tok}I", f.read(4 * n_tok)))

        arch = ""
        if full_session:
            arch = read_string(f)
        tail_start = f.tell()

        manifest = {
            "file": str(path),
            "arch": arch,
            "format": "session" if full_session else "state_seq",
            "cell_ext": cell_ext,
            "n_tokens": n_tok,
            "tokens": tokens,
            "modules": [],
            "layers": [],
            "cells": [],
        }

        module_id = 0
        while f.tell() < file_size and _looks_like_kv_module(f, file_size):
            mod = _parse_kv_module(f, out_dir, module_id, cell_ext, max_rows)
            if module_id == 1:
                mod["name"] = "iswa_swa"
            manifest["modules"].append(mod)
            manifest["cells"].extend(mod["cells"])
            manifest["layers"].extend(mod["layers"])
            module_id += 1

        if f.tell() < file_size:
            manifest["tail_bytes_unparsed"] = file_size - f.tell()
            manifest["note"] = (
                "Trailing data may be llama_memory_recurrent (PLE/RNN); "
                "not exported yet — open an issue if you need R/S tensors."
            )

        manifest["bytes_parsed"] = f.tell() - tail_start

    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    # token positions CSV for plotting
    csv_lines = ["pos,token_id"]
    for i, (cell, tok) in enumerate(zip(manifest["cells"], tokens)):
        csv_lines.append(f"{cell['pos']},{tok}")
    (out_dir / "tokens.csv").write_text("\n".join(csv_lines) + "\n", encoding="utf-8")

    stats_csv = ["module,layer,k_mean,k_std,v_mean,v_std"]
    for L in manifest["layers"]:
        ks = L["k_stats"]
        vs = L.get("v_stats", {})
        stats_csv.append(
            f"{L.get('module_id', 0)},{L['layer']},{ks['mean']:.6g},{ks['std']:.6g},{vs.get('mean', '')},{vs.get('std', '')}"
        )
    (out_dir / "layer_stats.csv").write_text("\n".join(stats_csv) + "\n", encoding="utf-8")

    return manifest


def main() -> None:
    ap = argparse.ArgumentParser(description="Parse llama .ggsq KV state to numpy + JSON")
    ap.add_argument("ggsq", type=Path)
    ap.add_argument("-o", "--out", type=Path, default=Path("kv_dump"))
    ap.add_argument("--max-rows", type=int, default=None, help="cap positions exported")
    ap.add_argument(
        "--cell-ext",
        action="store_true",
        help="per-cell llama_kv_cell_ext (+12 B); text Gemma ISWA usually omits it",
    )
    ap.add_argument(
        "--full-session",
        action="store_true",
        help="file from state_save_file (arch string after tokens)",
    )
    args = ap.parse_args()
    m = parse_ggsq(
        args.ggsq,
        args.out,
        args.max_rows,
        cell_ext=args.cell_ext,
        full_session=args.full_session,
    )
    print(json.dumps({"out": str(args.out), "n_layers": len(m["layers"]), "n_tokens": m["n_tokens"]}, indent=2))


if __name__ == "__main__":
    main()