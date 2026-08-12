import os
import threading
import numpy as np
import torch
import torch.nn as nn
import torchvision.models as models
import faiss

from dotenv import load_dotenv
from transformers import BlipProcessor, BlipForConditionalGeneration

load_dotenv()


class ModelRegistry:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        self.resnet_model = None
        self.resnet_transform = None

        self.caption_processor = None
        self.caption_model = None

        self.features_db = None
        self.image_paths = None
        self.faiss_index = None

        self._lock = threading.Lock()

    def load_resnet(self):
        if self.resnet_model is not None and self.resnet_transform is not None:
            return

        weights = models.ResNet50_Weights.DEFAULT
        base_model = models.resnet50(weights=weights)

        self.resnet_model = nn.Sequential(*list(base_model.children())[:-1]).to(self.device)
        self.resnet_model.eval()
        self.resnet_transform = weights.transforms()

        print("✅ ResNet loaded")

    def load_blip(self):
        if self.caption_model is not None and self.caption_processor is not None:
            return

        local_blip_path = os.getenv("BLIP_MODEL_PATH", "Salesforce/blip-image-captioning-base")
        local_files_only = os.getenv("BLIP_LOCAL_ONLY", "false").lower() == "true"

        self.caption_processor = BlipProcessor.from_pretrained(
            local_blip_path,
            local_files_only=local_files_only
        )
        self.caption_model = BlipForConditionalGeneration.from_pretrained(
            local_blip_path,
            local_files_only=local_files_only
        ).to(self.device)

        self.caption_model.eval()
        print("✅ BLIP loaded")

    def clear_index(self):
        self.features_db = None
        self.image_paths = None
        self.faiss_index = None

    def load_embeddings_and_index(self):
        features_file = os.getenv("FEATURES_FILE", "./embeddings/features.npy")
        paths_file = os.getenv("PATHS_FILE", "./embeddings/paths.npy")

        if not os.path.exists(features_file) or not os.path.exists(paths_file):
            print("⚠️ Embeddings files not found. Index not loaded.")
            self.clear_index()
            return False

        try:
            features_db = np.load(features_file, allow_pickle=True)
            image_paths = np.load(paths_file, allow_pickle=True)
        except Exception as e:
            print(f"⚠️ Failed to load embeddings files: {e}")
            self.clear_index()
            return False

        print("Loaded features shape:", getattr(features_db, "shape", None))
        print("Loaded paths shape:", getattr(image_paths, "shape", None))

        if len(features_db) == 0 or len(image_paths) == 0:
            print("⚠️ Empty embeddings found. Index not loaded.")
            self.clear_index()
            return False

        if features_db.ndim != 2:
            print(f"⚠️ Invalid features.npy shape: {features_db.shape}. Expected 2D.")
            self.clear_index()
            return False

        try:
            features_db = features_db.astype(np.float32)
        except Exception as e:
            print(f"⚠️ Could not convert features to float32: {e}")
            self.clear_index()
            return False

        if len(features_db) != len(image_paths):
            print("⚠️ features.npy and paths.npy length mismatch. Index not loaded.")
            self.clear_index()
            return False

        try:
            norms = np.linalg.norm(features_db, axis=1, keepdims=True)
            norms[norms == 0] = 1.0
            features_db = features_db / norms

            dimension = features_db.shape[1]
            index = faiss.IndexFlatIP(dimension)
            index.add(features_db)
        except Exception as e:
            print(f"⚠️ Failed to build FAISS index: {e}")
            self.clear_index()
            return False

        self.features_db = features_db
        self.image_paths = image_paths
        self.faiss_index = index

        print(f"✅ FAISS index ready with {index.ntotal} vectors")
        return True

    def initialize_all(self):
        with self._lock:
            self.load_resnet()
            self.load_embeddings_and_index()


registry = ModelRegistry()