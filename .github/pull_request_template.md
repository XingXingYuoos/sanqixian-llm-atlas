## Summary
<!-- Briefly describe what model data, formula, GPU preset, documentation, or engineering enhancement this PR introduces. -->

## Change Type
- [ ] Model KB addition / correction (`data/models_architecture.json`)
- [ ] Inference math / VRAM / KV-Cache CLI (`src/sqx_atlas/`)
- [ ] Papers roadmap / glossary & formulas (`data/`)
- [ ] Documentation / community governance (`docs/`, `.github/`)

## Primary Source(s)
<!-- Required for any model/dataset/formula change: link official HuggingFace config.json, arXiv technical report, or model card. -->
- 

## Local Validation Output
<!-- Confirm you ran both commands locally before opening this PR. -->
```bash
PYTHONPATH=src python -m sqx_atlas.validator
PYTHONPATH=src python -m unittest discover -s tests -v
```

## Verification Checklist
- [ ] Follows [`docs/verification_policy.md`](docs/verification_policy.md): all undisclosed attributes are explicitly `null` (no speculation or placeholder strings).
- [ ] If `data/models_architecture.json` changed, the 4 `metadata` counters (`total_models`, `models_with_params`, `models_with_kv_bytes`, `models_with_config_arch`) are updated.
- [ ] `PYTHONPATH=src python -m sqx_atlas.validator` passes locally with zero errors.
- [ ] `PYTHONPATH=src python -m unittest discover -s tests -v` passes locally with zero failures.
- [ ] Any code additions include corresponding unit tests under `tests/`.
