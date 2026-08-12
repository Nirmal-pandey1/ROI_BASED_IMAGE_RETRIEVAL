import os
import numpy as np
import requests
import torch

from PIL import Image
from dotenv import load_dotenv

from services.model_service import registry
from services.caption_service import generate_image_caption

load_dotenv()





def get_features(image_path: str):
    try:
        if registry.resnet_model is None or registry.resnet_transform is None:
            registry.load_resnet()

        img = Image.open(image_path).convert("RGB")
        img_tensor = registry.resnet_transform(img).unsqueeze(0).to(registry.device)

        with torch.no_grad():
            feat = registry.resnet_model(img_tensor)

        feat = feat.squeeze().cpu().numpy().astype(np.float32)

        norm = np.linalg.norm(feat)
        if norm > 0:
            feat = feat / norm

        return feat

    except Exception as e:
        print(f"❌ Error processing {image_path}: {e}")
        return None






def local_faiss_search(query_feat, top_k=20):
    if registry.faiss_index is None or registry.image_paths is None:
        registry.load_embeddings_and_index()

    if query_feat is None or registry.faiss_index is None or registry.image_paths is None:
        return []

    query_feat = query_feat.astype(np.float32).reshape(1, -1)
    scores, indices = registry.faiss_index.search(query_feat, top_k)

    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx == -1:
            continue

        results.append({
            "rank": len(results) + 1,
            "path": str(registry.image_paths[idx]),
            "score": float(score),
            "source": "local"
        })

    return results







def pexels_image_search(query, api_key, max_results=8):
    if not api_key:
        print("PEXELS_API_KEY missing")
        return []

    headers = {"Authorization": api_key}

    results = []
    page = 1
    per_page = min(8, max_results)

    while len(results) < max_results:
        params = {
            "query": query,
            "per_page": per_page,
            "page": page
        }

        response = requests.get(
            "https://api.pexels.com/v1/search",
            headers=headers,
            params=params,
            timeout=15
        )

        if response.status_code != 200:
            print("Pexels API error:", response.status_code)
            print(response.text[:300])
            return results

        data = response.json()
        photos = data.get("photos", [])

        if not photos:
            break

        for photo in photos:
            src = photo.get("src", {})
            results.append({
                "title": photo.get("alt") or f"Pexels {photo.get('id')}",
                "path": src.get("small") or src.get("tiny") or src.get("medium"),
                "score": None,
                "source": "pexels",
                "photographer": photo.get("photographer"),
                "photo_url": photo.get("url")
            })

            if len(results) >= max_results:
                break

        page += 1

    return results[:max_results]








def search_with_fallback(image_path: str, top_k: int = 20):
    high_threshold = float(os.getenv("HIGH_THRESHOLD", "0.80"))
    low_threshold = float(os.getenv("LOW_THRESHOLD", "0.65"))
    enable_web_fallback = os.getenv("ENABLE_WEB_FALLBACK", "true").lower() == "true"
    web_fallback_max = int(os.getenv("WEB_FALLBACK_MAX_RESULTS", "8"))
    pexels_api_key = os.getenv("PEXELS_API_KEY", "")

    query_feat = get_features(image_path)

    if query_feat is None:
        return {
            "match_type": "error",
            "confidence": 0.0,
            "caption": None,
            "local_results": [],
            "fallback_results": [],
            "message": "Could not extract query image features"
        }

    local_results = local_faiss_search(query_feat, top_k=top_k)
    best_score = local_results[0]["score"] if local_results else 0.0

    # strong local match
    if best_score >= high_threshold:
        return {
            "match_type": "local",
            "confidence": best_score,
            "caption": None,
            "local_results": local_results,
            "fallback_results": [],
            "message": "Strong local match found"
        }

    # low score => caption + fallback
    caption = generate_image_caption(image_path)

    fallback_results = []
    if enable_web_fallback and caption:
        fallback_results = pexels_image_search(
            query=caption,
            api_key=pexels_api_key,
            max_results=web_fallback_max
        )
    return {
        "match_type": "web_fallback" if fallback_results else "low_confidence_local",
        "confidence": best_score,
        "caption": caption,
        "local_results": [],
        "fallback_results": fallback_results,
        "message": "No confident local match; caption-based fallback triggered"
    }