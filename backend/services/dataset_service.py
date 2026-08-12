import os
import numpy as np
import torch

from PIL import Image
from dotenv import load_dotenv

from services.model_service import registry

load_dotenv()

VALID_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp", ".bmp")


def get_all_image_paths(dataset_path: str):
    all_paths = []

    for root, dirs, files in os.walk(dataset_path):
        for file in files:
            if file.lower().endswith(VALID_EXTENSIONS):
                full_path = os.path.join(root, file)
                all_paths.append(full_path)

    return all_paths


def extract_feature_for_dataset_image(image_path: str):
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


def rebuild_embeddings_from_dataset():
    dataset_path = os.getenv("DATASET_PATH", "./dataset")
    embeddings_path = os.getenv("EMBEDDINGS_PATH", "./embeddings")
    features_file = os.getenv("FEATURES_FILE", "./embeddings/features.npy")
    paths_file = os.getenv("PATHS_FILE", "./embeddings/paths.npy")

    os.makedirs(dataset_path, exist_ok=True)
    os.makedirs(embeddings_path, exist_ok=True)

    print("Dataset path:", os.path.abspath(dataset_path))
    print("Dataset exists:", os.path.exists(dataset_path))

    all_images = get_all_image_paths(dataset_path)

    print("Total images found:", len(all_images))
    print("First 5 images:", all_images[:5])

    if not all_images:
        registry.clear_index()
        return {
            "message": "No valid images found in dataset folder",
            "dataset_path": os.path.abspath(dataset_path),
            "features_file": None,
            "paths_file": None,
            "total_images_found": 0,
            "total_embeddings_saved": 0,
            "features_shape": None
        }

    features_db = []
    image_paths = []

    for i, path in enumerate(all_images, start=1):
        feat = extract_feature_for_dataset_image(path)

        if feat is not None:
            features_db.append(feat)
            image_paths.append(path)

        if i % 50 == 0:
            print(f"Processed {i}/{len(all_images)} images")

    print("Total valid features:", len(features_db))

    if len(features_db) == 0:
        registry.clear_index()
        return {
            "message": "Images were found, but no embeddings could be generated",
            "dataset_path": os.path.abspath(dataset_path),
            "features_file": None,
            "paths_file": None,
            "total_images_found": len(all_images),
            "total_embeddings_saved": 0,
            "features_shape": None
        }

    try:
        features_db = np.vstack(features_db).astype(np.float32)
        image_paths = np.array(image_paths, dtype=object)
    except Exception as e:
        registry.clear_index()
        return {
            "message": f"Failed to build embedding arrays: {e}",
            "dataset_path": os.path.abspath(dataset_path),
            "features_file": None,
            "paths_file": None,
            "total_images_found": len(all_images),
            "total_embeddings_saved": 0,
            "features_shape": None
        }

    print("Final features shape:", features_db.shape)
    print("Final paths shape:", image_paths.shape)

    try:
        np.save(features_file, features_db)
        np.save(paths_file, image_paths)
    except Exception as e:
        registry.clear_index()
        return {
            "message": f"Failed to save embeddings: {e}",
            "dataset_path": os.path.abspath(dataset_path),
            "features_file": None,
            "paths_file": None,
            "total_images_found": len(all_images),
            "total_embeddings_saved": 0,
            "features_shape": list(features_db.shape)
        }

    index_loaded = registry.load_embeddings_and_index()

    return {
        "message": "Embeddings rebuilt successfully" if index_loaded else "Embeddings saved, but FAISS index could not be loaded",
        "dataset_path": os.path.abspath(dataset_path),
        "features_file": os.path.abspath(features_file),
        "paths_file": os.path.abspath(paths_file),
        "total_images_found": len(all_images),
        "total_embeddings_saved": len(image_paths),
        "features_shape": list(features_db.shape),
        "index_loaded": index_loaded
    }