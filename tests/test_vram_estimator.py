"""Unit and regression tests for KV-Cache math and VRAM/bandwidth roofline estimation."""

import unittest

from sqx_atlas.kv_cache import (
    compare_kv_mechanisms,
    gqa_kv_bytes_per_token,
    mla_kv_bytes_per_token,
)
from sqx_atlas.vram_estimator import estimate_vram, find_model, load_models


class TestKVCacheMath(unittest.TestCase):
    def test_deepseek_v3_mla_per_token_kv(self) -> None:
        # DeepSeek-V3: 61 layers, d_c=512, d_rope=64, BF16 (2 bytes) -> 70,272 bytes = 68.625 KiB
        bytes_per_tok = mla_kv_bytes_per_token(layers=61, d_c=512, d_rope=64, dtype_bytes=2.0)
        self.assertEqual(bytes_per_tok, 70272.0)
        self.assertAlmostEqual(bytes_per_tok / 1024.0, 68.625, places=3)

    def test_llama3_8b_gqa_per_token_kv(self) -> None:
        # Llama 3 8B: 32 layers, 8 KV heads, d_head=128, BF16 -> 131,072 bytes = 128 KiB
        bytes_per_tok = gqa_kv_bytes_per_token(layers=32, num_kv_heads=8, head_dim=128, dtype_bytes=2.0)
        self.assertEqual(bytes_per_tok, 131072.0)

    def test_mla_compression_ratio_vs_mha(self) -> None:
        cmp_res = compare_kv_mechanisms(
            layers=61,
            num_q_heads=128,
            num_gqa_kv_heads=8,
            head_dim=128,
            mla_dc=512,
            mla_drope=64,
            context_tokens=131072,
            dtype="bf16",
        )
        self.assertEqual(cmp_res.gqa_compression_vs_mha, 16.0)
        self.assertGreater(cmp_res.mla_compression_vs_mha, 50.0)
        self.assertGreater(cmp_res.mla_compression_vs_gqa, 3.0)


class TestVRAMEstimator(unittest.TestCase):
    def test_deepseek_v3_fp8_32k_batch8(self) -> None:
        m = find_model("deepseek-v3")
        est = estimate_vram(m, weight_prec="fp8", kv_prec="bf16", context_tokens=32768, batch_size=8)
        self.assertTrue(est.is_moe)
        self.assertEqual(est.total_params_b, 671.0)
        self.assertEqual(est.active_params_b, 37.0)
        # 671e9 / 1024^3 ≈ 624.92 GiB weights
        self.assertAlmostEqual(est.weights_gib, 624.92, delta=0.1)
        # 8 * 32768 * 70246 / 1024^3 ≈ 17.15 GiB KV
        self.assertGreater(est.kv_cache_gib, 15.0)
        self.assertLess(est.kv_cache_gib, 20.0)
        # Fits cleanly on 8x H200 (1128 GiB) or 10-12x H100 (80 GB)
        h200 = next(h for h in est.hardware if "H200" in h.gpu_name)
        self.assertEqual(h200.min_cards, 8)
        self.assertGreater(h200.free_headroom_gib, 0)

    def test_quantization_reduces_vram_monotonically(self) -> None:
        m = find_model("qwen3-32b")
        bf16 = estimate_vram(m, weight_prec="bf16", kv_prec="bf16", context_tokens=32768, batch_size=4)
        fp8 = estimate_vram(m, weight_prec="fp8", kv_prec="bf16", context_tokens=32768, batch_size=4)
        int4 = estimate_vram(m, weight_prec="int4", kv_prec="fp8", context_tokens=32768, batch_size=4)
        self.assertGreater(bf16.total_vram_gib, fp8.total_vram_gib)
        self.assertGreater(fp8.total_vram_gib, int4.total_vram_gib)

    def test_undisclosed_closed_model_refuses_fabrication(self) -> None:
        models = load_models()
        undisclosed = [m for m in models if m.get("total_params_b") is None]
        self.assertGreater(len(undisclosed), 0, "Expected closed models with null total_params_b")
        with self.assertRaises(ValueError):
            estimate_vram(undisclosed[0])

    def test_xlstm_zero_growing_kv_cache(self) -> None:
        # Pure recurrent architectures (xLSTM-7B) maintain constant-size recurrent state -> 0 B/token growing KV Cache
        m = find_model("xlstm-7b")
        self.assertEqual(m["kv_cache_bf16_bytes"], 0)
        est = estimate_vram(m, weight_prec="bf16", kv_prec="bf16", context_tokens=65536, batch_size=8)
        self.assertEqual(est.kv_cache_gib, 0.0)
        self.assertFalse(est.kv_used_fallback)

    def test_all_disclosed_models_estimate_cleanly(self) -> None:
        disclosed = [m for m in load_models() if m.get("total_params_b") is not None]
        self.assertGreaterEqual(len(disclosed), 130)
        for m in disclosed:
            est = estimate_vram(m, weight_prec="fp8", kv_prec="bf16", context_tokens=16384, batch_size=4)
            self.assertGreater(est.total_vram_gib, est.weights_gib)
            self.assertTrue(all(h.min_cards >= 1 for h in est.hardware))


if __name__ == "__main__":
    unittest.main()
