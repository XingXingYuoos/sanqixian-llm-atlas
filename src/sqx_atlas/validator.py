"""Automated integrity, provenance, and physical-invariant validator for Sanqixian LLM Atlas."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

KEY_RE = re.compile(r"^[a-z0-9-]+$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
URL_RE = re.compile(r"^https?://")


def default_data_dir() -> Path:
    return Path(__file__).resolve().parents[2] / "data"


def validate_models_file(models_path: Path) -> Tuple[List[str], Dict[str, int]]:
    errors: List[str] = []
    doc = json.loads(models_path.read_text(encoding="utf-8"))
    meta = doc.get("metadata")
    models = doc.get("models")

    if not isinstance(meta, dict):
        errors.append("models_architecture.json: missing metadata object.")
        return errors, {}
    if not isinstance(models, list) or not models:
        errors.append("models_architecture.json: missing non-empty models list.")
        return errors, {}

    seen_keys = set()
    with_params = 0
    with_kv = 0
    with_arch = 0

    for idx, m in enumerate(models):
        key = m.get("key")
        if not isinstance(key, str) or not KEY_RE.match(key):
            errors.append(f"model[{idx}]: invalid key '{key}'.")
            continue
        if key in seen_keys:
            errors.append(f"model[{idx}]: duplicate key '{key}'.")
        seen_keys.add(key)

        for req in ("name", "company", "online_url"):
            if not isinstance(m.get(req), str) or not m[req].strip():
                errors.append(f"{key}: missing non-empty string field '{req}'.")

        if not str(m.get("online_url", "")).startswith("https://sanqixian.com/"):
            errors.append(f"{key}: online_url must point to https://sanqixian.com/.")

        rdate = m.get("release_date")
        if rdate is not None and not DATE_RE.match(str(rdate)):
            errors.append(f"{key}: invalid release_date '{rdate}'.")

        total_b = m.get("total_params_b")
        active_b = m.get("active_params_b")
        if total_b is not None:
            with_params += 1
            if total_b <= 0:
                errors.append(f"{key}: total_params_b must be > 0 (got {total_b}).")
        if active_b is not None:
            if active_b <= 0:
                errors.append(f"{key}: active_params_b must be > 0 (got {active_b}).")
            if total_b is not None and active_b > total_b + 1e-6:
                errors.append(f"{key}: physical invariant violated: active_params_b ({active_b}) > total_params_b ({total_b}).")

        kv_bytes = m.get("kv_cache_bf16_bytes")
        if kv_bytes is not None:
            with_kv += 1
            if not isinstance(kv_bytes, int) or kv_bytes < 0:
                errors.append(f"{key}: kv_cache_bf16_bytes must be a non-negative integer (got {kv_bytes}).")

        # Ensure undisclosed placeholders are normalized to null rather than leaking raw strings
        for nullable_field in ("pretraining_budget", "posttraining_methods", "scale_raw"):
            val = m.get(nullable_field)
            if isinstance(val, str) and val.strip().lower() in {"not disclosed", "undisclosed", "未公开"}:
                errors.append(f"{key}: field '{nullable_field}' should be null instead of '{val}'.")

        arch = m.get("architecture")
        if arch is not None:
            with_arch += 1
            q = arch.get("num_attention_heads")
            kv = arch.get("num_kv_heads")
            if isinstance(q, int) and isinstance(kv, int) and kv > q:
                errors.append(f"{key}: physical invariant violated: num_kv_heads ({kv}) > num_attention_heads ({q}).")
            routed = arch.get("routed_experts")
            active_e = arch.get("active_experts")
            if isinstance(routed, int) and isinstance(active_e, int) and active_e > routed:
                errors.append(f"{key}: physical invariant violated: active_experts ({active_e}) > routed_experts ({routed}).")

    # Verify metadata counters exactly match records
    if meta.get("total_models") != len(models):
        errors.append(f"metadata.total_models ({meta.get('total_models')}) != actual ({len(models)}).")
    if meta.get("models_with_params") != with_params:
        errors.append(f"metadata.models_with_params ({meta.get('models_with_params')}) != actual ({with_params}).")
    if meta.get("models_with_kv_bytes") != with_kv:
        errors.append(f"metadata.models_with_kv_bytes ({meta.get('models_with_kv_bytes')}) != actual ({with_kv}).")
    if meta.get("models_with_config_arch") != with_arch:
        errors.append(f"metadata.models_with_config_arch ({meta.get('models_with_config_arch')}) != actual ({with_arch}).")

    stats = {
        "total_models": len(models),
        "models_with_params": with_params,
        "models_with_kv_bytes": with_kv,
        "models_with_config_arch": with_arch,
    }
    return errors, stats


def validate_papers_file(papers_path: Path) -> Tuple[List[str], int]:
    errors: List[str] = []
    doc = json.loads(papers_path.read_text(encoding="utf-8"))
    papers = doc.get("papers", [])
    seen = set()
    for idx, p in enumerate(papers):
        pid = p.get("id")
        if not pid or pid in seen:
            errors.append(f"papers[{idx}]: missing or duplicate id '{pid}'.")
        seen.add(pid)
        if not isinstance(p.get("year"), int) or not (2015 <= p["year"] <= 2030):
            errors.append(f"paper {pid}: suspicious year '{p.get('year')}'.")
        if not URL_RE.match(str(p.get("paper_url", ""))):
            errors.append(f"paper {pid}: invalid paper_url '{p.get('paper_url')}'.")
    if doc.get("metadata", {}).get("count") != len(papers):
        errors.append("papers_roadmap.json: metadata.count mismatch.")
    return errors, len(papers)


def validate_glossary_file(glossary_path: Path) -> Tuple[List[str], Tuple[int, int]]:
    errors: List[str] = []
    doc = json.loads(glossary_path.read_text(encoding="utf-8"))
    formulas = doc.get("formulas", [])
    glossary = doc.get("glossary", [])
    for idx, f in enumerate(formulas):
        if not f.get("id") or not f.get("expression"):
            errors.append(f"formulas[{idx}]: missing id or expression.")
    for idx, g in enumerate(glossary):
        if not g.get("term_zh") or not g.get("term_en") or not g.get("definition_zh"):
            errors.append(f"glossary[{idx}]: missing required term fields.")
    meta = doc.get("metadata", {})
    if meta.get("formula_count") != len(formulas):
        errors.append("glossary_and_formulas.json: formula_count mismatch.")
    if meta.get("glossary_count") != len(glossary):
        errors.append("glossary_and_formulas.json: glossary_count mismatch.")
    return errors, (len(formulas), len(glossary))


def validate_all(data_dir: Optional[Path] = None) -> Tuple[List[str], Dict[str, Any]]:
    root = data_dir or default_data_dir()
    errors: List[str] = []

    schema_path = root / "schema" / "model_arch.schema.json"
    if not schema_path.exists():
        errors.append(f"Missing schema file: {schema_path}")
    else:
        json.loads(schema_path.read_text(encoding="utf-8"))

    m_errs, m_stats = validate_models_file(root / "models_architecture.json")
    p_errs, p_cnt = validate_papers_file(root / "papers_roadmap.json")
    g_errs, (f_cnt, g_cnt) = validate_glossary_file(root / "glossary_and_formulas.json")

    errors.extend(m_errs)
    errors.extend(p_errs)
    errors.extend(g_errs)

    summary = {
        **m_stats,
        "papers": p_cnt,
        "formulas": f_cnt,
        "glossary_terms": g_cnt,
    }
    return errors, summary


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Validate Sanqixian LLM Atlas datasets.")
    parser.add_argument("--data-dir", type=Path, default=None, help="Path to data/ directory")
    args = parser.parse_args(argv)

    errors, summary = validate_all(args.data_dir)
    if errors:
        print(f"VALIDATION FAILED ({len(errors)} error(s)):")
        for e in errors:
            print(f"  - {e}")
        return 1

    print("VALIDATION PASSED:")
    for k, v in summary.items():
        print(f"  {k:<26}: {v}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
